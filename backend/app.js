import {fileURLToPath} from "node:url";
import { registerServices } from "./services.js";
import dotenv from "dotenv";
// Load local backend settings from backend/.env; also support a project-root .env.
// Existing Vercel/system environment variables take precedence.
dotenv.config({ path: [fileURLToPath(new URL("./.env", import.meta.url)), fileURLToPath(new URL("../.env", import.meta.url))] });
import express from "express";
import mongoose from "mongoose";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { allowed, shipping, stages, discount } from "./catalog.js";
const {
  JWT_SECRET: key,
  MONGO_URI,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  PORT = 4000,
} = process.env;
if (!key || key.length < 32) throw Error("Set JWT_SECRET (32+ characters)");
const { User, Product, Order, transaction, Board, Request, feedback, desk } =
  await import(process.env.DEMO === "1" ? "./demo.js" : "./mongo.js");
const app = express();
app.get("/", (_req, res) => res.json({ name: "FORMA API", status: "ok", health: "/health", products: "/api/products" }));
app.get("/api", (_req, res) => res.json({ endpoints: ["/api/products", "/api/auth/login", "/api/auth/register", "/api/orders", "/api/consultations"] }));
if(process.env.VERCEL)app.set("trust proxy",1);
app.use(
  helmet({
    strictTransportSecurity: false,
    contentSecurityPolicy: {
      directives: { "upgrade-insecure-requests": null },
    },
  }),
  express.json({ limit: "25kb" }),
);
function check(ok, message = "Check your details", status = 400) {
  if (!ok) throw Object.assign(Error(message), { status });
}
function field(val, min = 1, max = 100) {
  check(
    typeof val === "string" && val.trim().length >= min && val.length <= max,
  );
  return val.trim();
}
app.use(
  "/api/auth",
  rateLimit({
    windowMs: 600000,
    limit: 40,
    message: { error: "Try again in ten minutes" },
  }),
);
app.post("/api/auth/:mode", async (req, res) => {
  let { name, email, password } = req.body;
  check(["login", "register"].includes(req.params.mode));
  email = field(email).toLowerCase();
  check(/^\S+@\S+\.\S+$/.test(email), "Enter a valid email");
  check(
    typeof password === "string" &&
      password.length >= 8 &&
      Buffer.byteLength(password) <= 72,
    "Use 8–72 bytes for your password",
  );
  let user = await User.findOne({ email });
  if (req.params.mode === "register") {
    check(!user, "Email already registered");
    user = await User.create({
      name: field(name),
      email,
      hash: await bcrypt.hash(password, 12),
      admin: false,
    });
  } else
    check(
      user && (await bcrypt.compare(password, user.hash)),
      "Invalid credentials",
      401,
    );
  res.json({
    name: user.name,
    admin: user.admin,
    token: jwt.sign({ sub: user.id }, key, { expiresIn: "8h" }),
  });
});
async function auth(req, res, next) {
  let id;
  try {
    id = jwt.verify(req.headers.authorization?.slice(7), key).sub;
  } catch {
    check(false, "Sign in again", 401);
  }
  req.user = await User.findById(id);
  check(req.user, "Sign in again", 401);
  next();
}
function admin(req, res, next) {
  check(req.user.admin, "Access denied", 403);
  next();
}
app.get("/api/delivery", auth, (req, res) => res.json(req.user.delivery || {}));
app.put("/api/delivery", auth, async (req, res) => {
  const phone = field(req.body.phone);
  check(/^\+?[0-9 -]{9,18}$/.test(phone), "Check phone number");
  const delivery = {
    phone,
    address: field(req.body.address, 5, 250),
    city: field(req.body.city),
  };
  await User.updateOne({ _id: req.user._id }, { delivery });
  res.json(delivery);
});
app.get("/api/products", async (req, res) =>
  res.json(await Product.find({ hidden: { $ne: true } })),
);
app.get("/api/inventory", auth, admin, async (req, res) =>
  res.json(await Product.find()),
);
app.put("/api/products/:id", auth, admin, async (req, res) => {
  let { image, name, category, price, detail, stock, hidden } = req.body;
  check(
    [price, stock, image].every(Number.isSafeInteger) &&
      price > 0 &&
      price <= 1e7 &&
      stock >= 0 &&
      stock <= 10000 &&
      image >= 1 &&
      allowed.includes(image),
  );
  let data = {
    image,
    name: field(name),
    detail: field(detail),
    category: field(category),
    price,
    stock,
    hidden: !!hidden,
  };
  let item =
    req.params.id === "new"
      ? await Product.create(data)
      : await Product.findByIdAndUpdate(req.params.id, data, { new: true });
  check(item, "Product unavailable");
  res.json(item);
});
app.get("/api/orders", auth, async (req, res) =>
  res.json(
    await Order.find(req.user.admin ? {} : { owner: req.user.id }).sort({
      createdAt: -1,
    }),
  ),
);
app.post("/api/orders", auth, async (req, res) => {
  const { items, address, city, phone } = req.body;
  check(Array.isArray(items) && items.length > 0 && items.length <= 50);
  check(/^\+?[0-9 -]{9,18}$/.test(field(phone)), "Check phone number");
  const code = field(req.body.code || "none").toUpperCase();
  check(["NONE", "STUDIO10"].includes(code), "Unknown promo code");
  const order = await transaction(async (session) => {
    let sum = 0,
      lines = [];
    for (let { id, qty, price } of items) {
      check(
        Number.isInteger(qty) &&
          qty > 0 &&
          qty <= 50 &&
          mongoose.isObjectIdOrHexString(id) &&
          Number.isSafeInteger(price),
      );
      const p = await Product.findOneAndUpdate(
        { _id: id, stock: { $gte: qty }, price, hidden: { $ne: true } },
        { $inc: { stock: -qty } },
        { session },
      );
      check(p, "Stock or price changed. Refresh your bag.", 409);
      lines.push({ product: id, qty, price: p.price, name: p.name });
      sum += qty * p.price;
    }
    return new Order({
      owner: req.user.id,
      name: req.user.name,
      address: field(address, 5, 250),
      city: field(city),
      phone,
      lines,
      fee: shipping(sum),
      saving: discount(sum, code),
      total: sum + shipping(sum) - discount(sum, code),
      status: stages[0],
    }).save({ session });
  });
  res.status(201).json(order);
});
app.patch("/api/orders/:id", auth, admin, async (req, res) => {
  let i = stages.indexOf(req.body.status);
  check(i > 0);
  let result = await Order.findOneAndUpdate(
    { _id: req.params.id, status: stages[i - 1] },
    { status: stages[i] },
    { new: true },
  );
  check(result, "Refresh orders");
  res.json(result);
});
app.get("/api/consultations", auth, async (req, res) =>
  res.json(
    await Request.find(req.user.admin ? {} : { owner: req.user.id }).sort({
      createdAt: -1,
    }),
  ),
);
app.post("/api/consultations", auth, async (req, res) => {
  let { room, budget, note } = req.body;
  check(Number.isSafeInteger(budget) && budget > 0 && budget <= 1e9);
  res.status(201).json(
    await Request.create({
      owner: req.user.id,
      name: req.user.name,
      room: field(room),
      budget,
      note: field(note, 5, 1200),
    }),
  );
});
app.patch("/api/consultations/:id", auth, admin, async (req, res) => {
  const r = await Request.findByIdAndUpdate(
    req.params.id,
    { reply: field(req.body.reply, 2, 1200) },
    { new: true },
  );
  check(r, "Request missing", 404);
  res.json(r);
});
app.get("/api/board", auth, async (req, res) =>
  res.json((await Board.findOne({ owner: req.user.id }))?.layout || null),
);
app.put("/api/board", auth, async (req, res) => {
  let { pieces, title } = req.body;
  check(
    Array.isArray(pieces) &&
      pieces.length <= 25 &&
      pieces.every(
        (p) =>
          typeof p.id === "string" &&
          mongoose.isObjectIdOrHexString(p.id) &&
          [p.x, p.y].every((n) => Number.isFinite(n) && n >= 0 && n <= 100),
      ),
  );
  const layout = {
    title: field(title),
    pieces: pieces.map(({ id, x, y }) => ({ id, x, y })),
  };
  await Board.updateOne({ owner: req.user.id }, { layout }, { upsert: true });
  res.json(layout);
});
app.get("/api/reviews/:id", async (req, res) =>
  res.json(await feedback.list(req.params.id)),
);
app.put("/api/reviews/:id", auth, async (req, res) => {
  const { stars, comment } = req.body;
  check(
    Number.isInteger(stars) && stars >= 1 && stars <= 5,
    "Choose 1 to 5 stars",
  );
  check(
    await feedback.eligible(req.user.id, req.params.id),
    "Only customers with a delivered order can review this piece.",
    403,
  );
  await feedback.save(req.user.id, req.params.id, {
    author: req.user.name.split(" ")[0],
    stars,
    comment: field(comment, 3, 500),
  });
  res.json(await feedback.list(req.params.id));
});
registerServices(app, { auth, admin, check, field, Order, Product, desk });
app.use("/api", (req, res) =>
  res.status(404).json({ error: "Unknown endpoint" }),
);
app.get("/health", (req,res)=>res.json({status:"ok",storage:process.env.DEMO==="1"?"demo":"mongodb"}));
if(!process.env.VERCEL)app.use(express.static(fileURLToPath(new URL("../frontend/dist/",import.meta.url))));
app.use((err, req, res, next) => {
  const status = err.status || 400 * (err.name === "CastError") || 500;
  if (status === 500) console.error(err);
  res
    .status(status)
    .json({ error: err.status ? err.message : "Request failed" });
});
export default app;
