import React, { useState } from "react";
import {
  Heart,
  Plus,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  Armchair,
  Layers,
  Check,
  SlidersHorizontal,
} from "lucide-react";
import { useStore, money, photo, go, rooms, stories, unique } from "./store";
import { CompareToggle, Pages, Gallery, Reviews } from "./collections";
export function Save({ p }) {
  const { likes, like, notify } = useStore();
  const on = likes.includes(p._id);
  return (
    <button
      aria-label="Save favourite"
      className="circle"
      onClick={() => {
        like(on ? likes.filter((i) => i !== p._id) : [...likes, p._id]);
        notify(p.name + (on ? " removed from wishlist" : " saved to wishlist"));
      }}
    >
      <Heart fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export function Grid({ items }) {
  const { add } = useStore();
  return items.length ? (
    <div className="grid">
      {items.map((p) => (
        <article key={p._id}>
          <div className={p.image >= 100 ? "picture studioPhoto" : "picture"}>
            <a href={"#item/" + p._id}>
              <img loading="lazy" src={photo(p.image)} alt={p.name} />
            </a>
            <Save p={p} />
            <button
              className="circle"
              disabled={!p.stock}
              aria-label="Quick add"
              onClick={() => add([p])}
            >
              <Plus />
            </button>
          </div>
          <div className="between">
            <a href={"#item/" + p._id}>{p.name}</a>
            <span>{p.stock ? money(p.price) : "Sold out"}</span>
          </div>
          <small>{p.detail}</small>
          <CompareToggle p={p} />
        </article>
      ))}
    </div>
  ) : (
    <div className="panel">
      No pieces to display. <a href="#shop">Browse all furniture ↗</a>
    </div>
  );
}
function Rooms() {
  return (
    <div className="three">
      {rooms.map((r, i) => (
        <a className="tile" href={"#room/" + i} key={i}>
          <img src={photo(r.image)} />
          <h3>
            {r.title} <ArrowUpRight />
          </h3>
        </a>
      ))}
    </div>
  );
}
export function Journal() {
  return (
    <div className="three">
      {stories.map(([title, image, type], i) => (
        <a className="story" key={title} href={"#article/" + i}>
          <img loading="lazy" src={photo(image)} />
          <label>
            0{i + 1} &nbsp; / &nbsp; {type}
          </label>
          <h3>
            {title} <ArrowUpRight />
          </h3>
        </a>
      ))}
    </div>
  );
}
import { Sets, Help, StudioBanner } from "./studio";
export function Home() {
  const { list, byImage } = useStore();
  const [i, set] = useState(0),
    [spot, focus] = useState(0),
    [tab, choose] = useState(0);
  const slide = [
    [21, "The art of", "living well.", "Living collection"],
    [22, "Slow", "mornings.", "Bedroom collection"],
    [32, "Gather", "together.", "Dining collection"],
  ][i];
  const picks = [
    [27, 13, 7, 35],
    [22, 38, 4, 8],
    [54, 3, 37, 10],
  ];
  const current = byImage([8, 7, 12][spot]);
  return (
    <>
      <div
        className="hero"
        key={i}
        style={{
          backgroundImage:
            "linear-gradient(90deg,#150f08a8,transparent 80%),linear-gradient(0deg,#130e0966,transparent 42%),url(" +
            photo(slide[0]) +
            ")",
        }}
      >
        <div>
          <label>
            <span className="dash" /> {slide[3]} &nbsp; / &nbsp; VOL. 0{i + 1}
          </label>
          <h1>
            {slide[1]}
            <br />
            <i>{slide[2]}</i>
          </h1>
          <a className="btn white" href={"#room/" + i}>
            Explore collection <ArrowUpRight />
          </a>
          <a className="finderLink" href="#quiz">
            Find my style →
          </a>
        </div>
        <div className="between bottom">
          <div className="flex">
            <button
              className="ring"
              aria-label="Previous slide"
              onClick={() => set((i + 2) % 3)}
            >
              <ChevronLeft />
            </button>
            <button
              className="ring"
              aria-label="Next slide"
              onClick={() => set((i + 1) % 3)}
            >
              <ChevronRight />
            </button>{" "}
            0{i + 1}{" "}
            <div className="track">
              <div style={{ width: ((i + 1) * 100) / 3 + "%" }} />
            </div>
            03
          </div>
          <a href="#shop" className="underline">
            Shop all pieces <ArrowRight />
          </a>
        </div>
      </div>
      <section>
        <div className="between">
          <div>
            <label>
              01 &nbsp; / &nbsp; {list.length} pieces ·{" "}
              {unique(list.map((p) => p.category)).length} categories
            </label>
            <h2>Find your piece</h2>
          </div>
          <a className="underline" href="#shop">
            View all <ArrowRight />
          </a>
        </div>
        <div className="cats">
          {[
            "Sofas",
            "Chairs",
            "Lighting",
            "Dining",
            "Beds",
            "Stools",
            "Bookcases",
            "Rugs",
            "Mirrors",
            "Office",
            "Vases",
            "Outdoor",
          ].map((c, j) => (
            <a href={"#shop/" + c} key={c}>
              <img
                src={photo(
                  [8, 38, 7, 34, 22, 3][j] ||
                    list.find((p) => p.category === c)?.image ||
                    15,
                )}
              />
              <div className="between">
                {c}
                <ArrowUpRight />
              </div>
            </a>
          ))}
        </div>
      </section>
      <section className="new">
        <div className="between">
          <div>
            <label>Just added</label>
            <h2>New arrivals</h2>
          </div>
          <a className="underline" href="#shop/New">
            Shop the latest <ArrowRight />
          </a>
        </div>
        <Grid
          items={[
            "Chairs",
            "Vases",
            "Lighting",
            "Coffee tables",
            "Office",
            "Mirrors",
            "Bookcases",
            "Outdoor",
          ]
            .map((c) => list.find((p) => p.image >= 100 && p.category === c))
            .filter(Boolean)}
        />
      </section>
      <StudioBanner />
      <section className="tone">
        <div className="between">
          <div>
            <label>02 &nbsp; / &nbsp; The studio edit</label>
            <h2>Selected favourites</h2>
          </div>
          <div className="flex tabs">
            {["Signature", "New in", "Under Rs. 30k"].map((x, j) => (
              <button
                key={j}
                className={tab === j ? "on" : ""}
                onClick={() => choose(j)}
              >
                {x}
              </button>
            ))}
          </div>
        </div>
        <Grid
          items={picks[tab]
            .map(byImage)
            .filter((p) => p && (tab !== 2 || p.price < 30000))}
        />
      </section>
      <div className="split">
        <img src="/15.jpg" />
        <div>
          <label>03 &nbsp; / &nbsp; Design studio</label>
          <h2>
            Make it
            <br />
            <i>your own.</i>
          </h2>
          <p>
            Bring your ideas together on a personal design board. Move pieces
            around, check the total and save your favourite arrangement.
          </p>
          <a className="btn white" href="#board">
            Start designing <Layers />
          </a>
        </div>
      </div>
      <section>
        <label>04 &nbsp; / &nbsp; Interiors</label>
        <h2>Shop by room</h2>
        <Rooms />
      </section>
      <Sets home />
      <div className="split light">
        <div>
          <label>05 &nbsp; / &nbsp; In focus</label>
          {current && (
            <>
              <h2>{current.name}</h2>
              <p>{current.detail}</p>
              <h3>{money(current.price)}</h3>
              <a className="btn" href={"#item/" + current._id}>
                View details <ArrowUpRight />
              </a>
            </>
          )}
          <div className="flex thumbs">
            {[8, 7, 12].map((n, j) => (
              <button
                key={n}
                className={spot === j ? "chosen" : ""}
                onClick={() => focus(j)}
              >
                <img src={photo(n)} />
              </button>
            ))}
          </div>
        </div>
        <img src={photo([8, 7, 12][spot])} />
      </div>
      <section>
        <label>06 &nbsp; / &nbsp; Notes from Forma</label>
        <h2>The journal</h2>
        <Journal />
      </section>
      <div
        className="wide"
        style={{
          backgroundImage: "linear-gradient(#21170978,#21170978),url(/19.jpg)",
        }}
      >
        <label>Interior consultations</label>
        <h2>Let’s plan your space.</h2>
        <a href="#consult" className="btn white">
          Send a design brief <ArrowUpRight />
        </a>
      </div>
      <Help home />
      <div className="services">
        <span>
          <Truck />
          Free delivery from Rs. 50,000
        </span>
        <span>
          <ShieldCheck />
          Pay at your doorstep
        </span>
        <span>
          <Armchair />
          Personal design support
        </span>
      </div>
    </>
  );
}
export function Shop({ category }) {
  const isNew = category === "New";
  const { list } = useStore();
  const [q, search] = useState(""),
    [sort, set] = useState("Featured"),
    [price, limit] = useState(10000000),
    [only, toggle] = useState(false);
  const found = list
    .filter(
      (p) =>
        (!category || (isNew ? p.image >= 100 : category === p.category)) &&
        [p.name, p.detail, p.category]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()) &&
        p.price <= price &&
        (!only || p.stock),
    )
    .sort((a, b) =>
      sort === "Featured"
        ? 0
        : (a.price - b.price) * (sort === "Low to high" ? 1 : -1),
    );
  return (
    <section>
      <div className="catalogBanner">
        <div>
          <label>Forma / The complete collection</label>
          <h2>
            {isNew ? "New arrivals" : category || "All pieces"}{" "}
            <sup>{found.length}</sup>
          </h2>
          <p>
            Explore {unique(list.map((p) => p.category)).length} collections.
            Compare up to four pieces.
          </p>
        </div>
        <img src="/21.jpg" />
      </div>
      <div className="chips">
        {["", "New", ...unique(list.map((p) => p.category))].map((c) => (
          <a
            key={c}
            className={c === category ? "active" : ""}
            href={"#shop/" + encodeURIComponent(c)}
          >
            {c === "New" ? "New arrivals" : c || "All"}
          </a>
        ))}
      </div>

      <div className="tools">
        <input
          type="search"
          value={q}
          placeholder="Search by piece or finish"
          onChange={(e) => search(e.target.value)}
        />
        <select
          value={category || ""}
          onChange={(e) => go("shop/" + encodeURIComponent(e.target.value))}
        >
          <option value="">All categories</option>
          <option value="New">New arrivals</option>
          {unique(list.map((p) => p.category)).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={price} onChange={(e) => limit(+e.target.value)}>
          {[10000000, 25000, 50000, 100000, 150000].map((n, j) => (
            <option key={n} value={n}>
              {j ? "Up to " + money(n) : "All prices"}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => set(e.target.value)}>
          {["Featured", "Low to high", "High to low"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <span>
          <input
            type="checkbox"
            checked={only}
            onChange={() => toggle(!only)}
          />{" "}
          In stock
        </span>
      </div>
      <Pages
        key={JSON.stringify([q, sort, price, only, category])}
        items={found}
      >
        {(arr) => <Grid items={arr} />}
      </Pages>
      <Recent />
    </section>
  );
}
export function Product({ p }) {
  const { list, add } = useStore();
  const [qty, set] = useState(1);
  if (!p)
    return (
      <section>
        Piece unavailable. <a href="#shop">Shop collection</a>
      </section>
    );
  return (
    <section>
      <a href={"#shop/" + encodeURIComponent(p.category)}>← {p.category}</a>
      <div className="duo product">
        <Gallery p={p} />
        <div>
          <label>Forma / {p.category}</label>
          <h2>{p.name}</h2>
          <h3>{money(p.price)}</h3>
          <p>{p.detail}</p>
          <p>{p.stock} in stock</p>
          <CompareToggle p={p} />
          <div className="flex">
            <div className="counter">
              <button disabled={qty === 1} onClick={() => set(qty - 1)}>
                −
              </button>
              {qty}
              <button
                disabled={qty >= Math.min(50, p.stock)}
                onClick={() => set(qty + 1)}
              >
                +
              </button>
            </div>
            <Save p={p} />
          </div>
          <button
            disabled={!p.stock}
            className="btn"
            onClick={() => add(Array(qty).fill(p))}
          >
            Add to bag <Plus />
          </button>{" "}
          <a className="underline" href={"#board/" + p._id}>
            Add to board
          </a>
          <details>
            <summary>Care guide</summary>
            <p>
              Dust with a soft dry cloth. Keep away from direct heat and
              prolonged sunlight. Blot spills promptly.
            </p>
          </details>
          <details>
            <summary>Payment & delivery</summary>
            <p>
              Cash on delivery in Pakistan. Delivery costs Rs. 1,500 below Rs.
              50,000 and is free above this threshold.
            </p>
          </details>
        </div>
      </div>
      <Reviews p={p} />
      <h2>More to explore</h2>
      <Grid
        items={list
          .filter((x) => x._id !== p._id)
          .sort(
            (a, b) =>
              Number(b.category === p.category) -
              Number(a.category === p.category),
          )
          .slice(0, 4)}
      />
    </section>
  );
}
function Recent() {
  const { list, recent } = useStore();
  let items = recent
    .map((id) => list.find((p) => p._id === id))
    .filter(Boolean)
    .slice(0, 4);
  return items.length ? (
    <div className="recent">
      <h2>Recently viewed</h2>
      <Grid items={items} />
    </div>
  ) : null;
}
export function Editorial({ page, id }) {
  const { byImage, add } = useStore();
  if (page === "rooms")
    return (
      <section>
        <h2>Room collections</h2>
        <Rooms />
      </section>
    );
  if (page === "journal")
    return (
      <section>
        <h2>The journal</h2>
        <Journal />
      </section>
    );
  if (page === "article") {
    const [title, image, type, a, b, c, cat] = stories[id] || stories[0];
    return (
      <section className="reading">
        <label>{type} / Journal</label>
        <h2>{title}</h2>
        <img loading="lazy" src={photo(image)} />
        {[a, b, c].map((x) => (
          <p key={x}>{x}</p>
        ))}
        <a className="underline" href={"#shop/" + cat}>
          Explore {cat} →
        </a>
      </section>
    );
  }
  const room = rooms[id] || rooms[0],
    arr = room.items.map(byImage).filter(Boolean);
  return (
    <section>
      <div className="duo">
        <img src={photo(room.image)} />
        <div>
          <label>Room inspiration</label>
          <h2>{room.title}</h2>
          <p>{room.text}</p>
          <button
            className="btn"
            disabled={!arr.length}
            onClick={() => add(arr)}
          >
            Add the edit · {money(arr.reduce((s, p) => s + p.price, 0))}
          </button>
        </div>
      </div>
      <h2>Get the look</h2>
      <Grid items={arr} />
    </section>
  );
}
