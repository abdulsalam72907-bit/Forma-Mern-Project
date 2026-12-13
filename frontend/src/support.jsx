import React, { useEffect, useState } from "react";
import { useStore, values, money } from "./store";
export function Support({ orders }) {
  const { api, notify, busy, run, me } = useStore();
  const [threads, set] = useState([]),
    [filter, choose] = useState("All"),
    [active, open] = useState(""),
    [orderId, change] = useState(location.hash.split("/")[2] || "");
  const order = orders.find((o) => o._id === orderId) || orders[0];
  const statuses = ["Open", "In progress", "Resolved"];
  async function sync() {
    set(await api("support"));
  }
  useEffect(() => {
    sync().catch((e) => notify(e.message, "error"));
  }, []);
  function send(e, thread) {
    e.preventDefault();
    const form = e.currentTarget,
      data = values(e);
    run(async () => {
      const result = await api(
        thread ? "support/" + thread._id : "support",
        thread ? "PATCH" : "POST",
        data,
      );
      form.reset();
      open(result._id);
      choose("All");
      await sync();
      notify(thread ? "Reply saved" : "Request sent");
    });
  }
  const shown = threads.filter((t) => filter === "All" || filter === t.status);
  return (
    <>
      {!me.admin &&
        (order ? (
          <details className="panel" open={Boolean(orderId)}>
            <summary>New order request</summary>
            <form onSubmit={(e) => send(e)}>
              <select
                name="order"
                value={order._id}
                onChange={(e) => change(e.target.value)}
              >
                {orders.map((o) => (
                  <option key={o._id} value={o._id}>
                    #{o._id.slice(-8)} · {o.status} · {money(o.total)}
                  </option>
                ))}
              </select>
              <select name="subject" key={order._id}>
                <option>Delivery</option>
                <option>Product question</option>
                {order.status === "Delivered" && (
                  <>
                    <option>Return</option>
                    <option>Exchange</option>
                  </>
                )}
              </select>
              <textarea
                name="body"
                minLength={5}
                maxLength={900}
                required
                placeholder="What happened and how can we help?"
              />
              <button className="btn" disabled={busy}>
                Send request
              </button>
              <small>Returns and exchanges require staff review.</small>
            </form>
          </details>
        ) : (
          <p>Order support becomes available after your first purchase.</p>
        ))}
      <div className="between">
        <h3>{me.admin ? "Service inbox" : "My requests"}</h3>
        <button className="underline" onClick={() => run(sync)}>
          Refresh
        </button>
      </div>
      <div className="chips">
        {["All", ...statuses].map((s) => (
          <button
            key={s}
            className={s === filter ? "active" : ""}
            onClick={() => choose(s)}
          >
            {s} ({threads.filter((t) => s === "All" || t.status === s).length})
          </button>
        ))}
      </div>
      {!shown.length && <p>No requests in this view.</p>}
      {shown.map((t) => (
        <div className="panel" key={t._id}>
          <div className="between">
            <label>
              {t.status} / {t.customer}
            </label>
            <a href={"#invoice/" + t.order}>#{t.order.slice(-8)} ↗</a>
          </div>
          <h3>{t.subject}</h3>
          <p>{t.messages.at(-1).body}</p>
          <button
            className="underline"
            onClick={() => open(active === t._id ? "" : t._id)}
          >
            {active === t._id ? "Hide conversation" : "View conversation"} (
            {t.messages.length})
          </button>
          {active === t._id && (
            <div>
              {t.messages.map((m, i) => (
                <div key={i} className={"bubble " + (m.staff ? "staff" : "")}>
                  <strong>{m.staff ? "Forma studio" : t.customer}</strong>
                  <p>{m.body}</p>
                  <small>{new Date(m.at).toLocaleString()}</small>
                </div>
              ))}
              <form onSubmit={(e) => send(e, t)}>
                {me.admin && (
                  <select
                    name="status"
                    key={t.status}
                    defaultValue={
                      t.status === "Open" ? "In progress" : t.status
                    }
                  >
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                )}
                <textarea
                  name="body"
                  maxLength={900}
                  required
                  placeholder="Write a reply"
                />
                <button className="btn" disabled={busy}>
                  {!me.admin && t.status === "Resolved"
                    ? "Reopen and reply"
                    : "Send reply"}
                </button>
              </form>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
export function Sales({ orders }) {
  const [period, select] = useState(0);
  const scope = orders.filter(
    (o) =>
      !period ||
      Date.now() - new Date(o.createdAt).getTime() <= period * 86400000,
  );
  const delivered = scope.filter((o) => o.status === "Delivered");
  const sum = (rows, k) => rows.reduce((s, o) => s + (o[k] || 0), 0);
  const cities = new Map();
  for (const o of delivered) {
    let key = o.city.trim().toLowerCase();
    cities.set(key, (cities.get(key) || 0) + o.total);
  }
  const ranking = [...cities].sort((a, b) => b[1] - a[1]);
  return (
    <>
      <div className="chips">
        {[0, 7, 30, 90].map((n) => (
          <button
            className={n === period ? "active" : ""}
            key={n}
            onClick={() => select(n)}
          >
            {n ? "Last " + n + " days" : "All dates"}
          </button>
        ))}
      </div>
      <small>
        Filtered by order date. Delivered value includes shipping and discounts.
      </small>
      <div className="three stats">
        {[
          ["Orders placed", scope.length],
          ["Delivered", delivered.length],
          ["Pending", scope.length - delivered.length],
          ["Delivered value", money(sum(delivered, "total"))],
          [
            "Average delivered order",
            money(
              delivered.length
                ? Math.round(sum(delivered, "total") / delivered.length)
                : 0,
            ),
          ],
          ["Discounts granted", money(sum(delivered, "saving"))],
        ].map(([k, v]) => (
          <div className="panel" key={k}>
            {k}
            <h3>{v}</h3>
          </div>
        ))}
      </div>
      <h3>Delivered value by city</h3>
      {!ranking.length && <p>No completed deliveries for this period.</p>}
      {ranking.map(([c, v]) => (
        <div key={c} className="city">
          <div className="between">
            <strong>{c}</strong>
            {money(v)}
          </div>
          <progress max={ranking[0][1]} value={v} />
        </div>
      ))}
      <button className="underline" onClick={() => window.print()}>
        Print report
      </button>
    </>
  );
}
