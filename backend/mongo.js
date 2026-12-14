import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { products } from "./catalog.js";
const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
await mongoose.connect(MONGO_URI,{maxPoolSize:5,serverSelectionTimeoutMS:10000});
const User = mongoose.model("User", {
  name: String,
  email: { type: String, unique: true },
  hash: String,
  delivery: { phone: String, address: String, city: String },
  admin: Boolean,
});
const Product = mongoose.model("Product", {
  seedKey: { type: String, unique: true, sparse: true },
  image: Number,
  name: String,
  category: String,
  price: Number,
  detail: String,
  stock: Number,
  hidden: Boolean,
});
const Order = mongoose.model(
  "Order",
  new mongoose.Schema(
    {
      owner: { type: String, index: true },
      name: String,
      phone: String,
      address: String,
      city: String,
      lines: [{ product: String, name: String, qty: Number, price: Number }],
      fee: Number,
      saving: Number,
      total: Number,
      status: String,
    },
    { timestamps: true },
  ),
);
await Promise.all([User.init(), Order.init(), Product.init()]);
// Preserve prior catalog edits. Seed new installations with stable, unique keys.
const fresh=!(await Product.exists({seedKey:{$exists:false}}))
const seed=products.filter(p=>fresh||p.seedKey).map(p=>({...p,seedKey:p.seedKey||'original-'+p.image}))
const keys=await Product.distinct('seedKey')
const missing=seed.filter(p=>!keys.includes(p.seedKey))
if(missing.length)await Product.bulkWrite(missing.map(p=>({updateOne:{filter:{seedKey:p.seedKey},update:{$setOnInsert:p},upsert:true}})))
// Keep the single configured studio-admin account in sync with Vercel/local env.
// This intentionally updates the existing hash too, so changing ADMIN_PASSWORD
// resets the password for an account that was already created on an earlier deploy.
if (!ADMIN_EMAIL || !/^\S+@\S+\.\S+$/.test(ADMIN_EMAIL) || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10 || Buffer.byteLength(ADMIN_PASSWORD) > 72)
  throw new Error("Set a valid ADMIN_EMAIL and an ADMIN_PASSWORD of 10-72 bytes");
await User.updateOne(
  { email: ADMIN_EMAIL.trim().toLowerCase() },
  {
    $set: {
      name: "Studio",
      email: ADMIN_EMAIL.trim().toLowerCase(),
      admin: true,
      hash: await bcrypt.hash(ADMIN_PASSWORD, 12),
    },
  },
  { upsert: true },
);
export { User, Product, Order };
export const transaction = (fn) => mongoose.connection.transaction(fn);
export const Request = mongoose.model(
  "Request",
  new mongoose.Schema(
    {
      owner: String,
      name: String,
      room: String,
      budget: Number,
      note: String,
      reply: String,
    },
    { timestamps: true },
  ),
);
export const Board = mongoose.model("Board", {
  owner: { type: String, unique: true },
  layout: Object,
});
const reviewSchema = new mongoose.Schema(
  {
    owner: String,
    product: String,
    author: String,
    stars: Number,
    comment: String,
  },
  { timestamps: true },
);
reviewSchema.index({ owner: 1, product: 1 }, { unique: true });
const Review = mongoose.model("Review", reviewSchema);
await Review.init();
export const feedback = {
  list: (product) =>
    Review.find({ product })
      .select("author stars comment updatedAt -_id")
      .sort({ updatedAt: -1 })
      .lean(),
  eligible: async (owner, product) =>
    !!(await Order.exists({
      owner,
      status: "Delivered",
      "lines.product": product,
    })),
  save: (owner, product, data) =>
    Review.updateOne({ owner, product }, data, { upsert: true }),
};
const models = {
  plans: mongoose.model(
    "RoomPlan",
    new mongoose.Schema(
      {
        owner: { type: String, index: true },
        theme: Number,
        budget: Number,
        title: String,
        productIds: [String],
      },
      { timestamps: true },
    ),
  ),
  tickets: mongoose.model(
    "Ticket",
    new mongoose.Schema(
      {
        owner: { type: String, index: true },
        customer: String,
        order: String,
        status: String,
        subject: String,
        messages: [{ body: String, staff: Boolean, at: Date }],
      },
      { timestamps: true },
    ),
  ),
};
export const desk = {
  list: (type, q) => models[type].find(q).sort({ createdAt: -1 }),
  create: (type, data) => models[type].create(data),
  remove: (_id, owner) => models.plans.findOneAndDelete({ _id, owner }),
  reply: (_id, owner, message, status) =>
    models.tickets.findOneAndUpdate(
      owner ? { _id, owner } : { _id },
      { $push: { messages: message }, $set: { status } },
      { new: true },
    ),
};
