import React, { useEffect, useState, useRef } from "react";
import { useStore, photo, money, go } from "./store";
import { Plus, X } from "lucide-react";
export default function Board({ id }) {
  const [query, search] = useState("");
  const { api, list, me, notify, add, run, busy } = useStore();
  const [pieces, set] = useState([]),
    [title, name] = useState("My first room"),
    [ready, load] = useState(false);
  const canvas = useRef(),
    drag = useRef();
  function append(arr, id) {
    if (arr.length >= 25) {
      notify("Limit of 25 pieces");
      return arr;
    }
    return [
      ...arr,
      {
        x: 15 + (arr.length % 3) * 34,
        y: 18 + (Math.floor(arr.length / 3) % 3) * 32,
        id,
      },
    ];
  }
  useEffect(() => {
    let active = true;
    api("board")
      .then((data) => {
        if (!active) return;
        let arr = data?.pieces || [];
        if (data) name(data.title);
        set(id ? append(arr, id) : arr);
        load(true);
      })
      .catch((e) => notify(e.message));
    return () => {
      active = false;
    };
  }, []);
  const picked = pieces.map((a) => list.find((p) => p._id === a.id));
  function move(e) {
    if (!drag.current) return;
    const { left, top, width, height } = canvas.current.getBoundingClientRect();
    let { i, dx, dy } = drag.current;
    set((arr) =>
      arr.map((a, k) =>
        k === i
          ? {
              ...a,
              x: Math.max(
                14,
                Math.min(86, ((e.clientX - left - dx) / width) * 100),
              ),
              y: Math.max(
                16,
                Math.min(84, ((e.clientY - top - dy) / height) * 100),
              ),
            }
          : a,
      ),
    );
  }
  return (
    <section>
      <label>Personal design studio</label>
      <h2>My design board</h2>
      <div className="columns">
        <div>
          <input
            aria-label="Board title"
            maxLength={100}
            value={title}
            onChange={(e) => name(e.target.value)}
          />
          <div
            className="canvas"
            ref={canvas}
            onPointerMove={move}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            {!pieces.length && (
              <p>
                {ready
                  ? "Pick pieces below, then drag to arrange."
                  : "Loading…"}
              </p>
            )}
            {pieces.map((a, i) => (
              <div
                key={i}
                className="piece"
                style={{ left: a.x + "%", top: a.y + "%" }}
                onPointerDown={(e) => {
                  let r = e.currentTarget.getBoundingClientRect();
                  drag.current = {
                    i,
                    dx: e.clientX - r.left - r.width / 2,
                    dy: e.clientY - r.top - r.height / 2,
                  };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
              >
                {picked[i] ? (
                  <img
                    draggable="false"
                    src={photo(picked[i].image)}
                    alt={picked[i].name}
                  />
                ) : (
                  <span>Unavailable</span>
                )}
                <button
                  aria-label="Remove piece"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => set(pieces.filter((_, k) => k !== i))}
                >
                  <X />
                </button>
              </div>
            ))}
          </div>
          <input
            placeholder="Find furniture for your board"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <div className="photos">
            {list
              .filter((p) =>
                (p.name + " " + p.category)
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              )
              .map((p) => (
                <button
                  key={p._id}
                  title={p.name}
                  disabled={!ready}
                  onClick={() => set(append(pieces, p._id))}
                >
                  <img loading="lazy" src={photo(p.image)} alt={p.name} />
                </button>
              ))}
          </div>
        </div>
        <div className="panel">
          <label>Estimated subtotal</label>
          <h3>{money(picked.reduce((sum, p) => sum + (p?.price || 0), 0))}</h3>
          {picked.map((p, i) => (
            <p className="between" key={i}>
              {p?.name || "Unavailable"}
              <button onClick={() => set(pieces.filter((_, k) => k !== i))}>
                <X />
              </button>
            </p>
          ))}
          <button
            className="btn"
            disabled={!ready || busy}
            onClick={() =>
              run(async () => {
                await api("board", "PUT", { title, pieces });
                notify("Design saved");
              })
            }
          >
            Save board
          </button>
          <p>Save before leaving to keep your changes.</p>
          <button
            className="underline"
            disabled={!pieces.length || picked.includes(undefined)}
            onClick={() => add(picked)}
          >
            Add all to bag <Plus />
          </button>
        </div>
      </div>
    </section>
  );
}
