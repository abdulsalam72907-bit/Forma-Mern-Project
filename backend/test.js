import assert from "node:assert/strict";
const api = async (
  path,
  token,
  body,
  expected = 200,
  method = body ? "POST" : "GET",
) => {
  const r = await fetch("http://127.0.0.1:4000/api/" + path, {
    method,
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json();
  assert.equal(r.status, expected, JSON.stringify(data));
  return data;
};
const { token } = await api("auth/register", null, {
  name: "Test",
  email: Date.now() + "@example.com",
  password: "Test123456",
});
await api("inventory", token, null, 403);
await api("orders", null, null, 401);
const [p, q] = await api("products");
const payload = {
  city: "Lahore",
  phone: "03000000000",
  address: "Street 10",
  items: [
    { id: p._id, qty: 1, price: p.price },
    { id: q._id, qty: 1, price: 0 },
  ],
};
await api("orders", token, payload, 409);
assert.equal((await api("products"))[0].stock, p.stock);
payload.items.pop();
const o = await api("orders", token, payload, 201);
assert.equal(o.total, p.price + 1500);
assert.equal((await api("products"))[0].stock, p.stock - 1);
const admin = await api("auth/login", null, {
  email: "studio@example.com",
  password: "FormaDemo123",
});
await api(
  "orders/" + o._id,
  admin.token,
  { status: "Delivered" },
  400,
  "PATCH",
);
await api(
  "orders/" + o._id,
  admin.token,
  { status: "Confirmed" },
  200,
  "PATCH",
);
assert.equal((await api("orders", token))[0].status, "Confirmed");
console.log("All demo API checks passed");
const board = { title: "My home", pieces: [{ id: p._id, x: 45, y: 40 }] };
await api("board", token, board, 200, "PUT");
assert.deepEqual(await api("board", token), board);
assert.equal(await api("board", admin.token), null);
await api(
  "board",
  token,
  { ...board, pieces: [{ id: p._id, x: -3, y: 0 }] },
  400,
  "PUT",
);
const request = await api(
  "consultations",
  token,
  { room: "Living room", budget: 45000, note: "Find a chair" },
  201,
);
await api(
  "consultations/" + request._id,
  token,
  { reply: "test" },
  403,
  "PATCH",
);
await api(
  "consultations/" + request._id,
  admin.token,
  { reply: "Try Sole Lounge" },
  200,
  "PATCH",
);
assert.equal((await api("consultations", token))[0].reply, "Try Sole Lounge");
await api("orders", token, { ...payload, code: "FAKE" }, 400);
const promo = await api("orders", token, { ...payload, code: "studio10" }, 201);
assert.equal(promo.total, p.price - Math.floor(p.price / 10) + 1500);
console.log("Board privacy, studio replies and discounts passed");
const reviewPath = "reviews/" + p._id;
const review = { stars: 5, comment: "Good finish and colour." };
await api(reviewPath, token, review, 403, "PUT");
for (const status of ["Shipped", "Delivered"])
  await api("orders/" + o._id, admin.token, { status }, 200, "PATCH");
await api(reviewPath, token, review, 200, "PUT");
await api(reviewPath, token, { ...review, stars: 4 }, 200, "PUT");
const mine = (await api(reviewPath)).filter(
  (r) => r.comment === review.comment,
);
assert.equal(mine[0].stars, 4);
assert.equal(mine[0].owner, undefined);
await api(reviewPath, admin.token, review, 403, "PUT");
console.log("Verified buyer review checks passed");
const catalog = await api("products");
assert.ok(catalog.length >= 144);
console.log("Catalog count:", catalog.length);
const delivery = {
  phone: "03000000000",
  address: "Test lane 5",
  city: "Lahore",
};
await api("delivery", null, null, 401);
await api("delivery", token, delivery, 200, "PUT");
assert.deepEqual(await api("delivery", token), delivery);
assert.deepEqual(await api("delivery", admin.token), {});
console.log("Address privacy passed");
const plan = await api(
  "plans",
  token,
  {
    title: "Living room",
    theme: 0,
    budget: 140000,
    productIds: [p._id, q._id],
  },
  201,
);
assert.equal((await api("plans", token))[0].title, "Living room");
await api("plans/" + plan._id, admin.token, null, 404, "DELETE");
await api("plans/" + plan._id, token, null, 200, "DELETE");
const requestData = {
  order: o._id,
  subject: "Exchange",
  body: "Can I change the colour?",
};
await api("support", admin.token, requestData, 404);
await api("support", token, { ...requestData, order: promo._id }, 400);
const ticket = await api("support", token, requestData, 201);
const url = "support/" + ticket._id;
await api(url, token, { body: "Closing", status: "Resolved" }, 403, "PATCH");
await api(
  url,
  admin.token,
  { body: "Please confirm the shade.", status: "In progress" },
  200,
  "PATCH",
);
const again = await api(url, token, { body: "Warm grey" }, 200, "PATCH");
assert.equal(again.messages.length, 3);
assert.equal(again.status, "Open");
await api(
  url,
  admin.token,
  { status: "Resolved", body: "Request processed" },
  200,
  "PATCH",
);
assert.equal((await api("support", token))[0].status, "Resolved");
console.log("Plan ownership and support workflow passed");
