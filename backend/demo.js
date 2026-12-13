// Single-process local demo. Commit the entire document after successful mutations.
import { readFileSync, writeFileSync, existsSync, renameSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { products } from "./catalog.js";
import bcrypt from "bcryptjs";
const file = "demo-data.json";
function record(data) {
  const id = randomBytes(12).toString("hex");
  return { ...data, id, _id: id, createdAt: new Date().toISOString() };
}
const db = existsSync(file)
  ? JSON.parse(readFileSync(file))
  : {
      users: [
        record({
          name: "Studio",
          email: process.env.ADMIN_EMAIL,
          hash: bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10),
          admin: true,
        }),
      ],
      products: products.map(record),
      orders: [],
    };
function commit(data) {
  writeFileSync(file + ".tmp", JSON.stringify(db));
  renameSync(file + ".tmp", file);
  return data;
}
const missing = products.filter(
  (p) => p.seedKey && !db.products.some((d) => d.seedKey === p.seedKey),
);
if (missing.length) {
  db.products.push(...missing.map(record));
  commit(true);
}
if (!existsSync(file)) commit(true);
const byId = (list, id) => list.find((p) => p.id === id);
export const User = {
  updateOne({ _id }, { delivery }) {
    const user = byId(db.users, _id);
    user.delivery = delivery;
    commit(true);
  },
  findOne: ({ email }) => db.users.find((u) => u.email === email),
  findById: (id) => byId(db.users, id),
  create(data) {
    if (User.findOne(data)) throw Error("Duplicate");
    const u = record(data);
    db.users.push(u);
    return commit(u);
  },
};
export const Product = {
  find: (q) => db.products.filter((p) => !q || !p.hidden),
  create(data) {
    const p = record(data);
    db.products.push(p);
    return commit(p);
  },
  findByIdAndUpdate(id, data) {
    let p = byId(db.products, id);
    if (p) return commit(Object.assign(p, data));
  },
  findOneAndUpdate(q, update, { session }) {
    const p = byId(session, q._id);
    if (!p || p.hidden || p.price !== q.price || p.stock < q.stock.$gte)
      return null;
    p.stock += update.$inc.stock;
    return p;
  },
};
export class Order {
  constructor(data) {
    Object.assign(this, record(data));
  }
  save({ session }) {
    db.products = session;
    db.orders.unshift(this);
    return commit(this);
  }
  static find({ owner }) {
    return { sort: () => db.orders.filter((o) => !owner || o.owner === owner) };
  }
  static findOneAndUpdate(q, data) {
    const o = byId(db.orders, q._id);
    if (o?.status === q.status) return commit(Object.assign(o, data));
  }
}
export const transaction = (fn) => fn(structuredClone(db.products));
db.requests ??= [];
db.boards ??= {};
export const Request = {
  create(data) {
    let r = record(data);
    db.requests.unshift(r);
    return commit(r);
  },
  find({ owner }) {
    return {
      sort: () => db.requests.filter((r) => !owner || r.owner === owner),
    };
  },
  findByIdAndUpdate(id, data) {
    let r = byId(db.requests, id);
    if (r) return commit(Object.assign(r, data));
  },
};
export const Board = {
  findOne({ owner }) {
    return db.boards[owner];
  },
  updateOne({ owner }, data) {
    db.boards[owner] = data;
    commit(data);
  },
};
db.reviews ??= [];
export const feedback = {
  list: (product) =>
    db.reviews
      .filter((r) => r.product === product)
      .map(({ author, stars, comment, updatedAt }) => ({
        author,
        stars,
        comment,
        updatedAt,
      })),
  eligible: (owner, product) =>
    db.orders.some(
      (o) =>
        o.owner === owner &&
        o.status === "Delivered" &&
        o.lines.some((l) => l.product === product),
    ),
  save(owner, product, data) {
    db.reviews = db.reviews.filter(
      (r) => r.owner !== owner || r.product !== product,
    );
    db.reviews.unshift({ ...data, owner, product, updatedAt: new Date() });
    commit(true);
  },
};
db.plans ??= [];
db.tickets ??= [];
export const desk = {
  list: (type, q) => db[type].filter((d) => !q.owner || q.owner === d.owner),
  create(type, data) {
    const doc = record(data);
    db[type].unshift(doc);
    return commit(doc);
  },
  remove(id, owner) {
    let i = db.plans.findIndex((p) => p.id === id && p.owner === owner);
    if (i < 0) return false;
    db.plans.splice(i, 1);
    return commit(true);
  },
  reply(id, owner, message, status) {
    const d = byId(db.tickets, id);
    if (!d || (owner && owner !== d.owner)) return null;
    d.messages.push(message);
    d.status = status;
    return commit(d);
  },
};
