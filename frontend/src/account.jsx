import React, { useState, useEffect } from "react";
import { useStore, money, go, photo, values } from "./store";
import { stages, shipping, discount, allowed } from "../catalog";
import {
  Trash2,
  Printer,
  ArrowRight,
  Check,
  Package,
  ClipboardList,
  LayoutDashboard,
  MessageSquare,
  LogOut,
} from "lucide-react";
import { Delivery } from "./member";
export function Cart({ checkout }) {
  const { lines, bag, save, me, run, api, busy, refresh, notify } = useStore();
  const [code, set] = useState(sessionStorage.promo || "");
  const sum = lines.reduce((a, p) => a + p.price * bag[p._id], 0),
    saving = discount(sum, code);
  if (!lines.length)
    return (
      <section>
        <h2>Your bag is empty</h2>
        <a href="#shop" className="btn">
          Shop furniture →
        </a>
      </section>
    );
  function change(p, n) {
    save({ ...bag, [p._id]: n });
    if (!n)
      notify(p.name + " removed from bag", "success", () => {
        save((old) => ({ ...old, [p._id]: bag[p._id] }));
        notify("Item restored");
      });
  }
  function submit(e) {
    e.preventDefault();
    const data = values(e);
    run(async () => {
      const o = await api("orders", "POST", {
        ...data,
        code,
        items: lines.map((p) => ({
          id: p._id,
          price: p.price,
          qty: bag[p._id],
        })),
      });
      save({});
      delete sessionStorage.promo;
      notify("Order placed");
      go("invoice/" + o._id);
      await refresh();
    });
  }
  return (
    <section>
      <label>Shopping / {checkout ? "02" : "01"}</label>
      <h2>{checkout ? "Checkout" : "Shopping bag"}</h2>
      <div className="columns">
        <div>
          {checkout && (
            <form id="address" onSubmit={submit}>
              <h3>Delivery to {me.name}</h3>
              <Delivery />
              <p>Payment · Cash on delivery</p>
            </form>
          )}
          {lines.map((p) => (
            <div className="line" key={p._id}>
              <img loading="lazy" src={photo(p.image)} />
              <div>
                <strong>{p.name}</strong>
                <p>
                  {money(p.price)} × {bag[p._id]}
                </p>
              </div>
              {!checkout && (
                <div className="counter">
                  <button onClick={() => change(p, bag[p._id] - 1)}>−</button>
                  {bag[p._id]}
                  <button
                    disabled={bag[p._id] >= Math.min(50, p.stock)}
                    onClick={() => change(p, bag[p._id] + 1)}
                  >
                    +
                  </button>
                </div>
              )}
              {!checkout && (
                <button aria-label="Remove" onClick={() => change(p, 0)}>
                  <Trash2 />
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="panel">
          <h3>Order summary</h3>
          <form
            className="flex"
            onSubmit={(e) => {
              e.preventDefault();
              let c = values(e).code.trim().toUpperCase();
              if (c && c !== "STUDIO10") return notify("Invalid code", "error");
              sessionStorage.promo = c;
              set(c);
              notify(c ? "10% discount applied" : "Discount removed");
            }}
          >
            <input name="code" placeholder="Promo code" defaultValue={code} />
            <button>Apply</button>
          </form>
          {[
            ["Subtotal", sum],
            ["Discount", saving ? -saving : 0],
            ["Delivery", shipping(sum)],
            ["Total", sum + shipping(sum) - saving],
          ].map(([k, v]) => (
            <p className="between" key={k}>
              {k}
              <strong>{money(v)}</strong>
            </p>
          ))}
          {checkout ? (
            <button className="btn" form="address" disabled={busy}>
              Place order <ArrowRight />
            </button>
          ) : (
            <a className="btn" href="#checkout">
              Checkout <ArrowRight />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
export function Consult() {
  const { run, api, notify, busy } = useStore();
  return (
    <section className="duo">
      <img src="/14.jpg" />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          let d = values(e);
          run(async () => {
            await api("consultations", "POST", { ...d, budget: +d.budget });
            notify("Brief submitted");
            go("account/Messages");
          });
        }}
      >
        <label>Interior design</label>
        <h2>Tell us about your space.</h2>
        <select name="room">
          <option>Living room</option>
          <option>Bedroom</option>
          <option>Dining room</option>
          <option>Other</option>
        </select>
        <input
          required
          name="budget"
          type="number"
          min="1"
          placeholder="Budget in PKR"
        />
        <textarea
          name="note"
          required
          minLength={5}
          maxLength={1200}
          placeholder="Dimensions, preferences and questions"
        />
        <button className="btn" disabled={busy}>
          Send brief
        </button>
        <small>Read the studio’s reply under Account → Messages.</small>
      </form>
    </section>
  );
}
import { Reports } from "./collections";
import { Support, Sales } from "./support";
import { Plans } from "./studio";
export function Account({ tab = "Overview", invoice }) {
  const { me, logout, api, run, busy, notify, refresh, add, list } = useStore();
  const [orders, set] = useState([]),
    [requests, messages] = useState([]),
    [items, inventory] = useState([]),
    [q, search] = useState(""),
    [edit, select] = useState(null),
    [filter, status] = useState("All");
  async function sync() {
    const [o, r, p] = await Promise.all([
      api("orders"),
      api("consultations"),
      me.admin ? api("inventory") : [],
    ]);
    set(o);
    messages(r);
    inventory(p);
  }
  useEffect(() => {
    sync().catch((e) => notify(e.message));
  }, []);
  if (invoice) {
    const o = orders.find((x) => x._id === invoice);
    return o ? (
      <section className="reading">
        <label>Forma / Order receipt</label>
        <h2>#{o._id.slice(-8)}</h2>
        <p>
          {new Date(o.createdAt).toLocaleDateString()} · {o.status} · Cash on
          delivery
        </p>
        <p>
          {o.name} · {o.phone}
          <br />
          {o.address}, {o.city}
        </p>
        {o.lines.map((l, i) => (
          <div className="line" key={i}>
            {l.name} × {l.qty}
            <strong>{money(l.price * l.qty)}</strong>
          </div>
        ))}
        <p>
          Delivery {money(o.fee)} · Discount {money(o.saving || 0)}
        </p>
        <h3>Total {money(o.total)}</h3>
        <div className="flex">
          <button className="btn" onClick={() => window.print()}>
            <Printer />
            Print / PDF
          </button>
          <a href="#account/Orders">Track order →</a>
        </div>
      </section>
    ) : (
      <section>
        Looking up order… <a href="#account">Account</a>
      </section>
    );
  }
  let tabs = [
    ["Overview", LayoutDashboard],
    ["Orders", ClipboardList],
    ["Messages", MessageSquare],
  ];
  tabs.push(
    ["Delivery", Package],
    ["Plans", ClipboardList],
    ["Support", MessageSquare],
  );
  if (me.admin) tabs.push(["Sales", LayoutDashboard]);
  if (me.admin) tabs.push(["Inventory", Package], ["Reports", LayoutDashboard]);
  let delivered = orders.filter((o) => o.status === "Delivered"),
    low = items.filter((p) => p.stock <= 5);
  const matches = (x) => x.toLowerCase().includes(q.toLowerCase());
  return (
    <section className="dashboard">
      <aside>
        <label>{me.admin ? "Studio admin" : "My space"}</label>
        <h3>{me.name}</h3>
        {tabs.map(([x, I]) => (
          <a
            key={x}
            className={tab === x ? "active" : ""}
            href={"#account/" + x}
          >
            <I />
            {x}
          </a>
        ))}
        <button
          onClick={() => {
            logout();
            go("home");
          }}
        >
          <LogOut />
          Sign out
        </button>
      </aside>
      <div>
        <h2>{tab}</h2>
        {tab === "Plans" && <Plans />}
        {tab === "Support" && <Support orders={orders} />}
        {tab === "Sales" && me.admin && <Sales orders={orders} />}
        {tab === "Delivery" && <Delivery profile />}
        {tab === "Overview" && (
          <>
            <div className="three stats">
              {[
                ["Orders", orders.length],
                [
                  me.admin ? "Delivered sales" : "Delivered value",
                  money(delivered.reduce((s, o) => s + o.total, 0)),
                ],
                ["Open briefs", requests.filter((r) => !r.reply).length],
              ].map(([k, v]) => (
                <div className="panel" key={k}>
                  <small>{k}</small>
                  <h3>{v}</h3>
                </div>
              ))}
            </div>
            <div className="panel">
              <h3>Order pipeline</h3>
              {stages.map((s) => {
                const n = orders.filter((o) => o.status === s).length;
                return (
                  <div key={s} className="metric">
                    <span>{s}</span>
                    <progress value={n} max={orders.length || 1} />
                    {n}
                  </div>
                );
              })}
            </div>
            {me.admin && (
              <p>
                Inventory · {items.length} products · {low.length} low stock
              </p>
            )}
            <a href="#account/Orders" className="underline">
              Manage orders →
            </a>
          </>
        )}
        {tab === "Orders" && (
          <>
            <div className="flex">
              <input
                placeholder="Order ID or customer"
                onChange={(e) => search(e.target.value)}
              />
              <select onChange={(e) => status(e.target.value)}>
                {["All", ...stages].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            {!orders.length && <p>No orders yet.</p>}
            {orders
              .filter(
                (o) =>
                  matches(o._id + " " + o.name) &&
                  (filter === "All" || filter === o.status),
              )
              .map((o) => {
                const i = stages.indexOf(o.status);
                return (
                  <div className="panel" key={o._id}>
                    <div className="between">
                      <a className="underline" href={"#invoice/" + o._id}>
                        #{o._id.slice(-8)} ↗
                      </a>
                      <strong>{money(o.total)}</strong>
                    </div>
                    <p>
                      {o.name} · {o.city} ·{" "}
                      {new Date(o.createdAt).toLocaleDateString()}
                    </p>
                    <p>
                      {o.lines.map((l) => l.qty + " × " + l.name).join(", ")}
                    </p>
                    {!me.admin && (
                      <a
                        className="underline"
                        href={"#account/Support/" + o._id}
                      >
                        Get help ↗
                      </a>
                    )}
                    <div className="pipeline">
                      {stages.map((s, j) => (
                        <span key={s} className={j <= i ? "done" : ""}>
                          {s}
                        </span>
                      ))}
                    </div>
                    {!me.admin && (
                      <button
                        className="btn"
                        onClick={() => {
                          const pieces = o.lines.flatMap((l) =>
                            Array(l.qty).fill(
                              list.find((p) => p._id === l.product),
                            ),
                          );
                          if (pieces.some((p) => !p))
                            return notify(
                              "A product is no longer available",
                              "error",
                            );
                          add(pieces);
                        }}
                      >
                        Buy again at current prices
                      </button>
                    )}
                    {me.admin && i < 3 && (
                      <button
                        className="btn"
                        disabled={busy}
                        onClick={() =>
                          run(async () => {
                            await api("orders/" + o._id, "PATCH", {
                              status: stages[i + 1],
                            });
                            await sync();
                            notify("Order marked " + stages[i + 1]);
                          })
                        }
                      >
                        Mark {stages[i + 1]}
                      </button>
                    )}
                  </div>
                );
              })}
          </>
        )}
        {tab === "Messages" && (
          <>
            <a className="underline" href="#consult">
              New design brief ↗
            </a>
            {requests.map((r) => (
              <div className="panel" key={r._id}>
                <label>
                  {r.name} / {r.room}
                </label>
                <h3>{money(r.budget)}</h3>
                <p>{r.note}</p>
                <strong>{r.reply || "Awaiting response"}</strong>
                {me.admin && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      let d = values(e);
                      run(async () => {
                        await api("consultations/" + r._id, "PATCH", d);
                        await sync();
                        notify("Reply saved");
                      });
                    }}
                  >
                    <textarea
                      name="reply"
                      defaultValue={r.reply}
                      placeholder="Studio reply"
                      required
                      minLength={2}
                    />
                    <button className="btn" disabled={busy}>
                      Save reply
                    </button>
                  </form>
                )}
              </div>
            ))}
          </>
        )}
        {tab === "Reports" && me.admin && (
          <Reports items={items} orders={orders} />
        )}
        {tab === "Inventory" && me.admin && (
          <>
            {edit ? (
              <form
                className="panel"
                onSubmit={(e) => {
                  e.preventDefault();
                  let d = values(e);
                  run(async () => {
                    await api("products/" + (edit._id || "new"), "PUT", {
                      ...d,
                      stock: +d.stock,
                      price: +d.price,
                      image: +d.image,
                    });
                    await sync();
                    await refresh();
                    select(null);
                    notify("Product saved");
                  });
                }}
              >
                {["name", "category", "detail", "price", "stock"].map((k) => (
                  <div key={k}>
                    {k}
                    <input
                      name={k}
                      required
                      type={["price", "stock"].includes(k) ? "number" : "text"}
                      defaultValue={edit[k]}
                    />
                  </div>
                ))}
                <div className="photos">
                  {allowed.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => select({ ...edit, image: n })}
                      className={edit.image === n ? "chosen" : ""}
                    >
                      <img loading="lazy" src={photo(n)} />
                    </button>
                  ))}
                </div>
                <input type="hidden" name="image" value={edit.image} />
                <span>
                  <input
                    type="checkbox"
                    name="hidden"
                    defaultChecked={edit.hidden}
                  />{" "}
                  Hide from store
                </span>
                <button disabled={busy} className="btn">
                  Save product
                </button>
                <button type="button" onClick={() => select(null)}>
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <div className="flex">
                  <input
                    placeholder="Search stock"
                    onChange={(e) => search(e.target.value)}
                  />
                  <button className="btn" onClick={() => select({ image: 27 })}>
                    New product
                  </button>
                </div>
                {items
                  .filter((p) =>
                    matches(p.name + " " + p.category + " " + p.detail),
                  )
                  .map((p) => (
                    <div className="line" key={p._id}>
                      <img loading="lazy" src={photo(p.image)} />
                      <div>
                        {p.name} {p.hidden ? "(hidden)" : ""}
                        <p>
                          {p.stock} left · {money(p.price)}
                        </p>
                      </div>
                      <button className="underline" onClick={() => select(p)}>
                        Edit
                      </button>
                    </div>
                  ))}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
