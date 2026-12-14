import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Heart,
  UserRound,
  ShoppingBag,
  Menu,
  X,
  ArrowUp,
  ArrowUpRight,
} from "lucide-react";
import { Context, go, useSaved } from "./store";
import { Home, Shop, Grid, Product, Editorial } from "./gallery";
import { Events, Member, useNotifications } from "./member";
import { Cart, Account, Consult } from "./account";
import { Compare, CompareBar } from "./collections";
import Board from "./board";
import "@fontsource-variable/manrope";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import "./style.css";
import "./studio.css";
import { Sets, Planner, Quiz, Help } from "./studio";
const links = {
  home: "Home",
  shop: "Shop",
  sets: "Room sets",
  rooms: "Rooms",
  board: "Design board",
  journal: "Journal",
  consult: "Consultation",
};
function Logo() {
  return (
    <a className="logo" href="#home">
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor">
        {[0, 30, 60, 90, 120, 150].map((a) => (
          <ellipse
            key={a}
            cx="20"
            cy="20"
            rx="7"
            ry="19"
            transform={"rotate(" + a + " 20 20)"}
          />
        ))}
      </svg>
      FORMA
    </a>
  );
}
function App() {
  const [route, navigate] = useState(location.hash),
    [list, set] = useState([]),
    [loaded, ready] = useState(false),
    [busy, lock] = useState(false),
    [menu, open] = useState(false);
  const [me, login] = useSaved("forma-user", null, sessionStorage),
    [compared, setCompare] = useSaved("forma-compared", []),
    [recent, remember] = useSaved("forma-recent", []),
    [likes, like] = useSaved("forma-likes", []),
    [bag, save] = useSaved("forma-bag", {});
  const [page = "home", id] = route.slice(1).split("/").filter(Boolean);
  useEffect(() => {
    window.onhashchange = () => {
      navigate(location.hash);
      open(false);
      window.scrollTo(0, 0);
    };
    refresh().catch((e) => notify(e.message, "error"));
  }, []);
  const events = useNotifications();
  const { notify } = events;
  function logout() {
    events.clear();
    login(null);
    notify("Signed out");
  }
  async function api(path, method = "GET", data) {
    const r = await fetch("/api/" + path, {
      method,
      headers: {
        Authorization: "Bearer " + me?.token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (r.status === 401 && me) {
      events.clear();
      login(null);
    }
    const responseText = await r.text();
    let result;
    try {
      result = responseText ? JSON.parse(responseText) : {};
    } catch {
      throw Error(`API returned an invalid response (${r.status}). Check that the FORMA backend is running on port 4000.`);
    }
    if (!r.ok) throw Error(result.error || result.message || `API request failed (${r.status})`);
    return result;
  }
  async function refresh() {
    set(await api("products"));
    ready(true);
  }
  async function run(fn) {
    if (busy) return;
    lock(true);
    try {
      await fn();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    if (page === "item" && list.some((p) => p._id === id))
      remember((old) => [id, ...old.filter((k) => k !== id)].slice(0, 8));
  }, [page, id, loaded]);
  const lines = list.filter((p) => bag[p._id]);
  function add(items) {
    let b = { ...bag };
    for (const p of items) {
      b[p._id] = (b[p._id] || 0) + 1;
      if (b[p._id] > Math.min(50, p.stock))
        return notify(p.name + " · insufficient stock", "error");
    }
    save(b);
    notify(
      items.length === 1
        ? items[0].name + " added to bag"
        : items.length + " items added to bag",
    );
    go("bag");
  }
  const ctx = {
    logout,
    compared: compared.filter((id) => list.some((p) => p._id === id)),
    setCompare,
    recent,
    list,
    me,
    login,
    api,
    refresh,
    run,
    busy,
    notify,
    likes,
    like,
    bag,
    save,
    add,
    lines,
    byImage: (n) => list.find((p) => p.image === n),
  };
  function content() {
    if (!loaded)
      return (
        <section>
          Loading collection…{" "}
          <button onClick={() => location.reload()}>Retry</button>
        </section>
      );
    if (
      !me &&
      ["account", "invoice", "consult", "board", "checkout"].includes(page)
    )
      return <Member dest={route.slice(1)} />;
    if (page === "login" || page === "register")
      return me ? (
        <Account />
      ) : (
        <Member
          dest={id === "plan" ? route.slice(7) : "account"}
          register={page === "register"}
        />
      );
    switch (page) {
      case "help":
        return <Help />;
      case "quiz":
        return <Quiz />;
      case "sets":
        return <Sets />;
      case "plan":
        return <Planner id={id} />;
      case "compare":
        return <Compare />;
      case "shop":
        return <Shop category={id ? decodeURIComponent(id) : ""} />;
      case "saved":
        return (
          <section>
            <label>Wishlist</label>
            <h2>Saved pieces</h2>
            <Grid items={list.filter((p) => likes.includes(p._id))} />
          </section>
        );
      case "item":
        return <Product p={list.find((p) => p._id === id)} />;
      case "board":
        return <Board id={id} />;
      case "account":
        return <Account tab={id} />;
      case "invoice":
        return <Account invoice={id} />;
      case "consult":
        return <Consult />;
      case "rooms":
      case "room":
      case "journal":
      case "article":
        return <Editorial page={page} id={id} />;
      case "bag":
      case "checkout":
        return <Cart checkout={page === "checkout"} />;
      default:
        return <Home />;
    }
  }
  return (
    <Context.Provider value={ctx}>
      <div className="announcement">
        Enjoy 10% off your order with code <strong>STUDIO10</strong>
      </div>
      <header>
        <button className="hamb" aria-label="Menu" onClick={() => open(!menu)}>
          {menu ? <X /> : <Menu />}
        </button>
        <Logo />
        <nav className={menu ? "open" : ""}>
          {Object.entries(links).map(([k, v]) => (
            <a
              key={k}
              onClick={() => open(false)}
              href={"#" + k}
              className={k === page ? "on" : ""}
            >
              {v}
            </a>
          ))}
        </nav>
        <div className="icons">
          <a
            aria-label="Search"
            href="#shop"
            onClick={() =>
              setTimeout(
                () => document.querySelector("input[type=search]")?.focus(),
                100,
              )
            }
          >
            <Search />
          </a>
          <a aria-label="Wishlist" href="#saved">
            <Heart fill={likes.length ? "currentColor" : "none"} />
          </a>
          <Events events={events} />
          <a
            className="authLink"
            aria-label={me ? "Account" : "Sign in"}
            href={me ? "#account" : "#login"}
          >
            <UserRound />
            <span>{me ? "Account" : "Sign in"}</span>
          </a>
          <a aria-label="Bag" href="#bag">
            <ShoppingBag />
            <b>{lines.reduce((a, p) => a + bag[p._id], 0)}</b>
          </a>
        </div>
      </header>
      <main key={route}>{content()}</main>
      {["saved", "item", "home", "shop", "room"].includes(page) && (
        <CompareBar />
      )}
      <footer>
        <div>
          <Logo />
          <p>
            Furniture and lighting
            <br />
            for everyday life.
          </p>
        </div>
        <div>
          <label>Collections</label>
          {["Chairs", "Sofas", "Dining", "Beds", "Lighting"].map((c) => (
            <a href={"#shop/" + c} key={c}>
              {c}
            </a>
          ))}
        </div>
        <div>
          <label>Studio</label>
          <a href="#quiz">Style finder</a>
          <a href="#sets">Room planner</a>
          <a href="#rooms">Room ideas</a>
          <a href="#board">Design board</a>
          <a href="#journal">Journal</a>
          <a href="#consult">Design consultation</a>
        </div>
        <div>
          <label>Customer care</label>
          <a href="#help">Help centre</a>
          <a href="#account/Support">Order support</a>
          <a href="#account">My account</a>
          <a href="#account/Orders">Track orders</a>
          <a href="#account/Messages">Messages</a>
          <a href="#saved">Wishlist</a>
          <a href="#compare">Compare pieces</a>
        </div>
        <div className="between">
          © 2026 Forma Studio · Pakistan / PKR
          <button onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>
            Back to top <ArrowUp />
          </button>
        </div>
      </footer>
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
