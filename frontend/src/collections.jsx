import React, { useState, useEffect } from "react";
import { useStore, money, photo, values } from "./store";
import {
  X,
  ArrowUpRight,
  Columns2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { alternate } from "../catalog";
export function CompareToggle({ p }) {
  const { compared, setCompare, notify } = useStore();
  const on = compared.includes(p._id);
  return (
    <button
      className="compChoice"
      aria-pressed={on}
      onClick={() => {
        if (!on && compared.length === 4)
          return notify("Select up to four items. Remove a piece to swap.");
        setCompare(
          on ? compared.filter((x) => x !== p._id) : [...compared, p._id],
        );
      }}
    >
      <Columns2 />
      {on ? "Selected" : "Compare"}
    </button>
  );
}
export function CompareBar() {
  const { compared, list, setCompare } = useStore();
  const arr = list.filter((p) => compared.includes(p._id));
  return !arr.length ? null : (
    <div className="compareBar">
      <div className="flex">
        {arr.map((p) => (
          <img key={p._id} src={photo(p.image)} alt={p.name} />
        ))}
      </div>
      <a href="#compare">
        Compare ({arr.length}) <ArrowUpRight />
      </a>
      <button aria-label="Clear comparison" onClick={() => setCompare([])}>
        <X />
      </button>
    </div>
  );
}
export function Compare() {
  const { compared, list, setCompare, add } = useStore(),
    items = compared
      .map((id) => list.find((p) => p._id === id))
      .filter(Boolean);
  return (
    <section>
      <label>Buying guide</label>
      <h2>Side by side</h2>
      <a href="#shop" className="underline">
        Choose more pieces ↗
      </a>
      {!items.length ? (
        <p>
          Select Compare on two or more product cards to see the details here.
        </p>
      ) : (
        <div className="compareTable">
          {items.map((p) => (
            <div key={p._id}>
              <img src={photo(p.image)} />
              <div className="between">
                <a href={"#item/" + p._id}>{p.name}</a>
                <button
                  aria-label="Remove comparison"
                  onClick={() =>
                    setCompare(compared.filter((id) => id !== p._id))
                  }
                >
                  <X />
                </button>
              </div>
              {[
                ["Price", money(p.price)],
                ["Collection", p.category],
                ["Design", p.detail],
                ["Available", p.stock + " in stock"],
                ["Delivery", p.price >= 50000 ? "Free" : "Rs. 1,500 alone"],
              ].map(([k, v]) => (
                <div key={k}>
                  <label>{k}</label>
                  {v}
                </div>
              ))}
              <button
                className="btn"
                disabled={!p.stock}
                onClick={() => add([p])}
              >
                Add to bag
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
export function Pages({ items, children, size = 16 }) {
  const [index, set] = useState(0),
    count = Math.ceil(items.length / size);
  const page = Math.min(index, Math.max(count - 1, 0));
  function change(i) {
    set(i);
    document.querySelector(".tools")?.scrollIntoView({ block: "start" });
  }
  return (
    <>
      {children(items.slice(page * size, (page + 1) * size))}
      {count > 1 && (
        <div className="pagination">
          <button
            aria-label="Previous page"
            disabled={!page}
            onClick={() => change(page - 1)}
          >
            <ChevronLeft />
          </button>
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              className={i === page ? "active" : ""}
              onClick={() => change(i)}
            >
              {i + 1}
            </button>
          ))}
          <button
            aria-label="Next page"
            disabled={page === count - 1}
            onClick={() => change(page + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </>
  );
}
export function Gallery({ p }) {
  const [image, set] = useState(p.image);
  return (
    <div className="viewer">
      <img src={photo(image)} alt={p.name} />
      {alternate.includes(p.image) && (
        <div className="flex">
          {[p.image, p.image + "b"].map((n, i) => (
            <button
              key={n}
              aria-label={i ? "Second view" : "Product view"}
              className={image === n ? "chosen" : ""}
              onClick={() => set(n)}
            >
              <img src={photo(n)} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function Reviews({ p }) {
  const { api, me, notify, run, busy } = useStore();
  const [reviews, set] = useState([]);
  const path = "reviews/" + p._id;
  useEffect(() => {
    api(path)
      .then(set)
      .catch((e) => notify(e.message));
  }, [path]);
  return (
    <div className="reviewBlock">
      <div>
        <label>Verified purchases</label>
        <h3>Customer reviews ({reviews.length})</h3>
        {reviews.length ? (
          <>
            <strong>
              {(
                reviews.reduce((s, r) => s + r.stars, 0) / reviews.length
              ).toFixed(1)}{" "}
              out of 5
            </strong>
            {reviews.map((r, i) => (
              <div className="review" key={i}>
                {"★".repeat(r.stars)} · {r.author}
                <p>{r.comment}</p>
              </div>
            ))}
          </>
        ) : (
          <p>Be the first to review this piece after delivery.</p>
        )}
      </div>
      {me ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            let data = values(e);
            run(async () => {
              set(
                await api(path, "PUT", { ...data, stars: Number(data.stars) }),
              );
              notify("Review saved");
            });
          }}
        >
          <select aria-label="Rating" name="stars">
            {[5, 4, 3, 2, 1].map((n) => (
              <option value={n} key={n}>
                {n} / 5
              </option>
            ))}
          </select>
          <textarea
            name="comment"
            minLength={3}
            maxLength={500}
            required
            placeholder="How did this piece work in your space?"
          />
          <button disabled={busy} className="btn">
            Save review
          </button>
        </form>
      ) : (
        <a className="underline" href="#account">
          Sign in to review ↗
        </a>
      )}
    </div>
  );
}
export function Reports({ items, orders }) {
  const [filter, choose] = useState("All");
  const groups = [...new Set(items.map((p) => p.category))];
  const sold = new Map();
  for (const o of orders)
    if (o.status === "Delivered")
      for (const l of o.lines)
        sold.set(l.product, (sold.get(l.product) || 0) + l.qty);
  const shown = items.filter((p) => filter === "All" || p.category === filter);
  const popular = shown
    .filter((p) => sold.has(p._id))
    .sort((a, b) => sold.get(b._id) - sold.get(a._id));
  function download() {
    const rows = [
      ["Name", "Category", "Price PKR", "Stock", "Delivered units", "Visible"],
      ...shown.map((p) => [
        p.name,
        p.category,
        p.price,
        p.stock,
        sold.get(p._id) || 0,
        !p.hidden,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              String(v)
                .replace(/^([\s]*[=+@-])/, "'$1")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n");
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    a.download = "forma-inventory.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  return (
    <>
      <div className="flex">
        <select onChange={(e) => choose(e.target.value)}>
          {["All", ...groups].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <button className="btn" onClick={download}>
          Export CSV
        </button>
      </div>
      <div className="three stats">
        {[
          ["Units on hand", shown.reduce((s, p) => s + p.stock, 0)],
          [
            "Retail value",
            money(shown.reduce((s, p) => s + p.price * p.stock, 0)),
          ],
          ["Low stock", shown.filter((p) => p.stock <= 5).length],
        ].map(([k, v]) => (
          <div className="panel" key={k}>
            {k}
            <h3>{v}</h3>
          </div>
        ))}
      </div>
      <h3>Most delivered</h3>
      {!popular.length && <p>No deliveries in this selection yet.</p>}
      {popular.slice(0, 5).map((p) => (
        <div className="line" key={p._id}>
          <img src={photo(p.image)} />
          {p.name}
          <strong>{sold.get(p._id)} units</strong>
        </div>
      ))}
      <h3>Reorder list</h3>
      {shown
        .filter((p) => p.stock <= 5)
        .map((p) => (
          <div key={p._id} className="line">
            {p.name}
            <strong>{p.stock} left</strong>
          </div>
        ))}
    </>
  );
}
