// Account-scoped project quotes and order aftercare.
export function registerServices(
  app,
  { auth, admin, check, field, Order, Product, desk },
) {
  app.get("/api/plans", auth, async (req, res) =>
    res.json(await desk.list("plans", { owner: req.user.id })),
  );
  app.post("/api/plans", auth, async (req, res) => {
    const { title, budget, productIds, theme } = req.body;
    check(
      Number.isSafeInteger(budget) && budget > 0 && budget <= 100000000,
      "Enter a valid budget",
    );
    check(
      Number.isInteger(theme) && theme >= 0 && theme < 12,
      "Unknown collection",
    );
    check(
      Array.isArray(productIds) &&
        productIds.length >= 1 &&
        productIds.length <= 6 &&
        productIds.every(
          (x) => typeof x === "string" && /^[a-f0-9]{24}$/.test(x),
        ),
      "Choose your pieces",
    );
    const valid = new Set(
      (await Product.find({ hidden: { $ne: true } })).map((p) => String(p._id)),
    );
    check(
      new Set(productIds).size === productIds.length &&
        productIds.every((id) => valid.has(id)),
      "Choose available products",
    );
    res
      .status(201)
      .json(
        await desk.create("plans", {
          title: field(title, 1, 70),
          owner: req.user.id,
          theme,
          productIds,
          budget,
        }),
      );
  });
  app.delete("/api/plans/:id", auth, async (req, res) => {
    check(await desk.remove(req.params.id, req.user.id), "Plan not found", 404);
    res.json({ ok: true });
  });
  app.get("/api/support", auth, async (req, res) =>
    res.json(
      await desk.list("tickets", req.user.admin ? {} : { owner: req.user.id }),
    ),
  );
  app.post("/api/support", auth, async (req, res) => {
    const { order, subject, body } = req.body;
    check(
      ["Delivery", "Return", "Exchange", "Product question"].includes(subject),
      "Choose an issue",
    );
    const orders = await Order.find({ owner: req.user.id }).sort({
      createdAt: -1,
    });
    const o = orders.find((x) => String(x._id) === order);
    check(o, "Order unavailable", 404);
    if (["Return", "Exchange"].includes(subject))
      check(
        o.status === "Delivered",
        "This request requires a delivered order",
      );
    const ticket = {
      owner: req.user.id,
      customer: req.user.name,
      order,
      subject,
      status: "Open",
      messages: [{ staff: false, body: field(body, 5, 900), at: new Date() }],
    };
    res.status(201).json(await desk.create("tickets", ticket));
  });
  app.patch("/api/support/:id", auth, async (req, res) => {
    const { status, body } = req.body;
    const staff = !!req.user.admin;
    if (status !== undefined)
      check(
        staff && ["Open", "In progress", "Resolved"].includes(status),
        "Staff action required",
        403,
      );
    const message = { staff, body: field(body, 1, 900), at: new Date() };
    const doc = await desk.reply(
      req.params.id,
      staff ? null : req.user.id,
      message,
      status || (staff ? "In progress" : "Open"),
    );
    check(doc, "Request not found", 404);
    res.json(doc);
  });
}
