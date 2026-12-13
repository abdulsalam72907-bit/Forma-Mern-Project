import React, { useState, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Plus,
  Minus,
  Printer,
  Trash2,
} from "lucide-react";
import { useStore, useSaved, money, photo, go, values } from "./store";
import { shipping } from "../catalog";
export const sets = [
  [
    "Sunlit lounge",
    16,
    "Living",
    [27, 121, 150, 202],
    "A warm sofa, a low table and a natural rug to anchor the room.",
  ],
  [
    "Evening retreat",
    29,
    "Bedroom",
    [29, 171, 232, 163],
    "Balance a tall headboard with a small lamp and a dark bedside chest.",
  ],
  [
    "Dinner for four",
    42,
    "Dining",
    [141, 130, 7, 250],
    "An acacia table, four black chairs and a statement pendant.",
  ],
  [
    "Quiet study",
    "182b",
    "Office",
    [182, 110, 154, 260],
    "A supportive chair, task lighting and space for a growing library.",
  ],
  [
    "Small beginnings",
    31,
    "Living",
    [105, 120, 221, 235],
    "Compact seating and versatile pieces for a first apartment.",
  ],
  [
    "The reading corner",
    "291b",
    "Living",
    [291, 151, 115, 202],
    "One wing chair, a reading lamp and shelves close at hand.",
  ],
  [
    "An open terrace",
    23,
    "Outdoor",
    [190, 192, 194],
    "Mix outdoor tables of different heights for an open terrace.",
  ],
  [
    "Soft and simple",
    22,
    "Bedroom",
    [270, 172, 230, 203],
    "Pine and off-white finishes for a calm bedroom.",
  ],
  [
    "Gallery wall",
    49,
    "Entryway",
    [263, 260, 250, 252],
    "A picture ledge, a wall shelf and a pair of sculptural vases.",
  ],
  [
    "Weekend breakfast",
    34,
    "Dining",
    [34, 135, 4, 254],
    "A light table and four ash chairs with a white pendant overhead.",
  ],
  [
    "An orderly entrance",
    "211b",
    "Entryway",
    [211, 164, 223, 251],
    "A shoe cabinet, mirror and storage stool for the daily routine.",
  ],
  [
    "Film night",
    18,
    "Living",
    [100, 241, 205, 233],
    "A deep sofa and a dark TV unit softened with a rug and warm lamp.",
  ],
];
const qty = (p) => (p.category === "Dining chairs" ? 4 : 1);
export function Sets({ home = false }) {
  const [filter, change] = useState("All");
  return (
    <section className="setArea">
      <div className="between">
        <div>
          <label>Forma studio / 12 room sets</label>
          <h2>Start with a room</h2>
        </div>
        {home ? (
          <a className="underline" href="#sets">
            Explore all sets <ArrowRight />
          </a>
        ) : (
          <a className="underline" href="#quiz">
            Find my style ↗
          </a>
        )}
      </div>
      {!home && (
        <div className="chips">
          {["All", ...new Set(sets.map((s) => s[2]))].map((c) => (
            <button
              key={c}
              className={filter === c ? "active" : ""}
              onClick={() => change(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      <div className="three">
        {sets
          .slice(0, home ? 3 : 12)
          .map(([title, image, room, ids, desc], i) =>
            filter === "All" || filter === room ? (
              <a className="story set" key={title} href={"#plan/" + i}>
                <img src={photo(image)} loading="lazy" />
                <label>
                  {room} / {ids.length} designs
                </label>
                <h3>
                  {title} <ArrowUpRight />
                </h3>
                <p>{desc}</p>
              </a>
            ) : null,
          )}
      </div>
    </section>
  );
}
export function Planner({ id }) {
  const { list, byImage, api, run, me, notify, busy, add } = useStore();
  const theme = Number.isInteger(+id) && sets[+id] ? +id : 0;
  const [title, image, room, ids, desc] = sets[theme];
  const initial = ids.map(byImage).filter(Boolean);
  const [draft, save] = useSaved(
    "set-draft-" + theme,
    { title, budget: 200000, productIds: initial.map((p) => p._id) },
    sessionStorage,
  );
  const update = (data) => save({ ...draft, ...data });
  const selected = draft.productIds
    .map((key) => list.find((x) => x._id === key))
    .filter(Boolean);
  const all = selected.flatMap((p) => Array(qty(p)).fill(p));
  const cost = all.reduce((n, p) => n + p.price, 0),
    total = cost + shipping(cost);
  const budget = Number(draft.budget);
  function pick(p, n) {
    const arr = draft.productIds.filter((v) => v !== p._id);
    if (n) arr.splice(draft.productIds.indexOf(p._id), 0, n);
    update({ productIds: arr });
  }
  function reset() {
    update({ title, budget: 200000, productIds: initial.map((p) => p._id) });
  }
  return (
    <section className="planner">
      <a href="#sets">← Room sets</a>
      <div className="duo">
        <img src={photo(image)} />
        <div>
          <label>{room} / Custom set</label>
          <h2>{title}</h2>
          <p>{desc}</p>
          <p>
            Swap pieces or remove them to fit your budget. Totals include
            standard delivery before promo codes.
          </p>
          <button className="underline" onClick={reset}>
            Reset selection
          </button>
        </div>
      </div>
      <div className="columns">
        <div>
          <h3>Choose the pieces</h3>
          {selected.map((p) => (
            <div className="choice" key={p._id}>
              <img src={photo(p.image)} />
              <div>
                <a href={"#item/" + p._id}>{p.name} ↗</a>
                <p>
                  {qty(p)} × {money(p.price)}
                </p>
                <select
                  aria-label={"Swap " + p.name}
                  value={p._id}
                  onChange={(e) => pick(p, e.target.value)}
                >
                  {list
                    .filter(
                      (v) =>
                        v.category === p.category &&
                        (v._id === p._id || !draft.productIds.includes(v._id)),
                    )
                    .map((v) => (
                      <option key={v._id} value={v._id}>
                        {v.name} · {money(v.price)}
                      </option>
                    ))}
                </select>
              </div>
              <button
                aria-label="Remove from plan"
                onClick={() => pick(p, null)}
              >
                <Trash2 />
              </button>
            </div>
          ))}
          {selected.length < initial.length && (
            <button className="underline" onClick={reset}>
              Restore original set
            </button>
          )}
        </div>
        <div className="panel estimate">
          <label>Room name</label>
          <input
            aria-label="Room name"
            maxLength={70}
            value={draft.title}
            onChange={(e) => update({ title: e.target.value })}
          />
          <label>Budget in PKR</label>
          <input
            aria-label="Budget"
            type="number"
            min={1}
            max={100000000}
            value={draft.budget}
            onChange={(e) => update({ budget: e.target.value })}
          />
          <h3>{money(total)}</h3>
          <progress value={total} max={Math.max(budget, 1)} />
          <p>
            {money(Math.abs(budget - total))}{" "}
            {budget >= total ? "remaining" : "over budget"} · {all.length} items
          </p>
          <button
            className="btn"
            disabled={!all.length}
            onClick={() => add(all)}
          >
            Add set to bag
          </button>
          <button
            className="btn outline"
            disabled={busy || !all.length}
            onClick={() => {
              if (!me) return go("login/plan/" + theme);
              run(async () => {
                await api("plans", "POST", {
                  ...draft,
                  budget,
                  theme,
                  productIds: selected.map((p) => p._id),
                });
                notify("Room plan saved");
                go("account/Plans");
              });
            }}
          >
            {me ? "Save a copy" : "Sign in to save"}
          </button>
          <button className="underline" onClick={() => window.print()}>
            Print estimate <Printer />
          </button>
        </div>
      </div>
    </section>
  );
}
export function Plans() {
  const { api, run, notify, list } = useStore();
  const [data, set] = useState([]);
  useEffect(() => {
    api("plans")
      .then(set)
      .catch((e) => notify(e.message, "error"));
  }, []);
  return (
    <>
      <a className="underline" href="#sets">
        Create a room plan ↗
      </a>
      {!data.length && <p>Your saved rooms will appear here.</p>}
      {data.map((d) => {
        const pieces = d.productIds
            .map((key) => list.find((x) => x._id === key))
            .filter(Boolean),
          cost = pieces.reduce((s, p) => s + p.price * qty(p), 0);
        return (
          <div className="panel" key={d._id}>
            <h3>{d.title}</h3>
            <div className="samples">
              {pieces.map((p) => (
                <img key={p._id} src={photo(p.image)} />
              ))}
            </div>
            <p>
              Current estimate {money(cost + shipping(cost))} · Budget{" "}
              {money(d.budget)}
            </p>
            {pieces.length !== d.productIds.length && (
              <p>Some products are unavailable and excluded.</p>
            )}
            <div className="between">
              <button
                className="underline"
                onClick={() => {
                  sessionStorage.setItem(
                    "set-draft-" + d.theme,
                    JSON.stringify(d),
                  );
                  go("plan/" + d.theme);
                }}
              >
                Open plan ↗
              </button>
              <button
                onClick={() => {
                  if (confirm("Delete this saved copy?"))
                    run(async () => {
                      await api("plans/" + d._id, "DELETE");
                      set(data.filter((x) => x !== d));
                      notify("Copy removed");
                    });
                }}
              >
                Delete
              </button>
            </div>
          </div>
        );
      })}
    </>
  );
}
export function Quiz() {
  const { byImage } = useStore();
  const [answers, set] = useState([]);
  const questions = [
    [
      "Which space comes first?",
      "Living",
      "Bedroom",
      "Dining",
      "Office",
      "Entryway",
      "Outdoor",
    ],
    ["What feels like home?", "Light timber", "Deep tones", "Soft neutrals"],
    [
      "Your target budget?",
      "Under Rs. 75,000",
      "Up to Rs. 150,000",
      "Up to Rs. 250,000",
      "Flexible",
    ],
  ];
  const q = questions[answers.length];
  const max = [74999, 150000, 250000, Infinity][answers[2]];
  const ranked = sets
    .map(([title, image, room, ids, desc], i) => {
      const pieces = ids.map(byImage).filter(Boolean);
      const cost = pieces.reduce((s, p) => s + p.price * qty(p), 0);
      const style = pieces.filter((p) =>
        [
          /oak|ash|pine|wood|birch/i,
          /dark|black|grey|walnut/i,
          /beige|white|natural|cream/i,
        ][answers[1]]?.test(p.detail),
      ).length;
      return {
        title,
        image,
        desc,
        i,
        room,
        style,
        total: cost + shipping(cost),
        available: pieces.length === ids.length,
      };
    })
    .filter((x) => x.available && x.room === questions[0][answers[0] + 1])
    .sort(
      (a, b) =>
        Number(a.total > max) - Number(b.total > max) ||
        b.style - a.style ||
        a.total - b.total,
    );
  return (
    <section className="duo quiz">
      <img
        src={photo(q ? [25, 28, 36][answers.length] : ranked[0]?.image || 16)}
      />
      <div>
        <label>
          Style finder /{" "}
          {q ? "0" + (answers.length + 1) + " of 03" : "Your match"}
        </label>
        {q ? (
          <>
            <h2>{q[0]}</h2>
            {q.slice(1).map((x, i) => (
              <button
                className="answer"
                key={x}
                onClick={() => set([...answers, i])}
              >
                {x}
                <ArrowUpRight />
              </button>
            ))}
          </>
        ) : ranked.length ? (
          <>
            <h2>{ranked[0].title}</h2>
            <p>{ranked[0].desc}</p>
            <h3>{money(ranked[0].total)}</h3>
            {ranked[0].total > max && (
              <p>
                This set is above budget. Remove or swap items in the planner.
              </p>
            )}
            <a className="btn" href={"#plan/" + ranked[0].i}>
              Customise this set →
            </a>
          </>
        ) : (
          <a href="#sets">Browse available sets</a>
        )}
        <p>
          {!!answers.length && (
            <button onClick={() => set(q ? answers.slice(0, -1) : [])}>
              {q ? "← Back" : "Start again"}
            </button>
          )}
        </p>
      </div>
    </section>
  );
}
export function StudioBanner() {
  return (
    <div className="split studioBanner">
      <img loading="lazy" src="/28.jpg" />
      <div>
        <label>Personal shopping / 3 questions</label>
        <h2>
          What feels
          <br />
          <i>like home?</i>
        </h2>
        <p>
          Choose your room, favourite finishes and budget. We’ll suggest a set
          you can adapt, piece by piece.
        </p>
        <a className="btn white" href="#quiz">
          Find my style <ArrowRight />
        </a>
      </div>
    </div>
  );
}
export function Help({ home = false }) {
  const [search, set] = useState("");
  const topics = [
    [
      "What does delivery cost?",
      "Delivery costs Rs. 1,500. Orders with a subtotal of Rs. 50,000 or more qualify for free delivery before discounts.",
    ],
    [
      "How do I pay?",
      "Pay cash on delivery. The order receipt shows the total including the discount and delivery fee.",
    ],
    [
      "Where can I track my order?",
      "Sign in and open Account → Orders. Select the order number to print your receipt.",
    ],
    [
      "Can I request a return or exchange?",
      "Open a delivered order and select Get help. Choose Return or Exchange. A request goes to the studio for review. No refund is issued automatically.",
    ],
    [
      "Can I keep several room designs?",
      "Open Room sets and customise a set. Sign in and choose Save a copy. You can reopen each saved selection under Plans.",
    ],
    [
      "How do I use my discount?",
      "Enter STUDIO10 in the bag and select Apply. Check the discount before placing your order.",
    ],
    [
      "Can I compare products?",
      "Select Compare on up to four product cards and use the comparison bar to view them side by side.",
    ],
    [
      "How can I contact the studio?",
      "Use Consultation for a design brief. For a purchase, use Support in your account to send a message linked to your order.",
    ],
  ];
  const shown = topics
    .slice(0, home ? 4 : topics.length)
    .filter((t) => t.join(" ").toLowerCase().includes(search.toLowerCase()));
  return (
    <section className="help">
      <div>
        <label>Customer care</label>
        <h2>Good to know</h2>
        <a href={home ? "#help" : "#account/Support"} className="underline">
          {home ? "All questions" : "Order support"} ↗
        </a>
      </div>
      <div>
        {!home && (
          <input
            placeholder="Search the help centre"
            onChange={(e) => set(e.target.value)}
          />
        )}
        {shown.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        {!shown.length && <p>No matching questions.</p>}
      </div>
    </section>
  );
}
