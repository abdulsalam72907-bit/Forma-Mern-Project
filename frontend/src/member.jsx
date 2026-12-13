import React, { useEffect, useState, useRef } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Bell,
  CheckCircle2,
  AlertCircle,
  X,
  Mail,
  LockKeyhole,
  UserRound,
  MapPin,
} from "lucide-react";
import { useStore, values, go } from "./store";
export function Member({ dest = "account", register = false }) {
  const { login, api, run, notify, busy } = useStore();
  const [signup, switchMode] = useState(register),
    [show, showPassword] = useState(false);
  function submit(e) {
    e.preventDefault();
    const { name, email, password, confirm } = values(e);
    if (signup && password !== confirm)
      return notify("Passwords do not match", "error");
    run(async () => {
      const user = await api(
        "auth/" + (signup ? "register" : "login"),
        "POST",
        { email, password, name },
      );
      login(user);
      notify(signup ? "Your account is ready" : "Welcome back, " + user.name);
      go(dest);
    });
  }
  return (
    <div className="member">
      <div className="roomArt">
        <label>FORMA &nbsp; / &nbsp; MEMBERS</label>
        <h1>
          A space
          <br />
          <i>of your own.</i>
        </h1>
        <p>
          Save your designs, follow your orders and stay in touch with the
          studio.
        </p>
      </div>
      <div className="memberForm">
        <form onSubmit={submit}>
          <div className="mode">
            <button
              type="button"
              aria-pressed={!signup}
              onClick={() => switchMode(false)}
            >
              Sign in
            </button>
            <button
              type="button"
              aria-pressed={signup}
              onClick={() => switchMode(true)}
            >
              Create account
            </button>
          </div>
          <div>
            <h2>{signup ? "Join Forma" : "Welcome back"}</h2>
            <p>
              {dest === "checkout"
                ? "Sign in or register to finish your order."
                : signup
                  ? "Create a personal space for your favourite pieces."
                  : "Sign in to your Forma account."}
            </p>
          </div>
          {signup && (
            <label>
              Full name
              <div>
                <UserRound />
                <input
                  required
                  name="name"
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Your full name"
                />
              </div>
            </label>
          )}
          <label>
            Email address
            <div>
              <Mail />
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>
          </label>
          <label>
            Password
            <div>
              <LockKeyhole />
              <input
                required
                type={show ? "text" : "password"}
                minLength={8}
                name="password"
                autoComplete={signup ? "new-password" : "current-password"}
                placeholder="At least 8 characters"
              />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => showPassword(!show)}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
          {signup && (
            <label>
              Confirm password
              <div>
                <LockKeyhole />
                <input
                  required
                  type={show ? "text" : "password"}
                  minLength={8}
                  name="confirm"
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                />
              </div>
            </label>
          )}
          <button className="btn" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create my account" : "Sign in"}
            <ArrowRight />
          </button>
          <a href="#shop">← Continue browsing</a>
        </form>
      </div>
    </div>
  );
}
export function useNotifications() {
  const [history, update] = useState(() =>
    JSON.parse(sessionStorage.getItem("forma-events") || "[]"),
  );
  const [toast, set] = useState(null),
    [opened, open] = useState(false);
  useEffect(() => {
    sessionStorage.setItem("forma-events", JSON.stringify(history));
  }, [history]);
  useEffect(() => {
    if (!toast) return;
    let timer = setTimeout(() => set(null), toast.undo ? 7500 : 4200);
    return () => clearTimeout(timer);
  }, [toast]);
  function notify(text, type = "success", undo) {
    const entry = { text, type, time: Date.now(), read: false };
    set({ ...entry, undo });
    update((old) => [entry, ...old].slice(0, 25));
  }
  function clear() {
    update([]);
    set(null);
    open(false);
  }
  return { history, toast, set, opened, open, notify, clear, update };
}
export function Events({ events }) {
  const { history, toast, set, opened, open, clear, update } = events;
  const count = history.filter((x) => !x.read).length;
  const ref = useRef(null);
  useEffect(() => {
    if (opened) ref.current.showModal();
  }, [opened]);
  return (
    <>
      <button
        aria-label="Notifications"
        className="bell"
        onClick={() => {
          set(null);
          open(true);
          update((h) => h.map((x) => ({ ...x, read: true })));
        }}
      >
        <Bell />
        {count > 0 && <b>{count}</b>}
      </button>
      {opened && (
        <dialog
          className="events"
          ref={ref}
          onClose={() => open(false)}
          onClick={(e) => {
            if (e.target === ref.current) open(false);
          }}
        >
          <div>
            <div className="between">
              <h3>Notifications</h3>
              <button
                aria-label="Close notifications"
                onClick={() => open(false)}
              >
                <X />
              </button>
            </div>
            {!history.length ? (
              <p>You’re all caught up.</p>
            ) : (
              <>
                <button className="underline" onClick={clear}>
                  Clear all
                </button>
                {history.map((n, i) => (
                  <div key={i} className="entry">
                    {n.type === "error" ? <AlertCircle /> : <CheckCircle2 />}
                    <div>
                      {n.text}
                      <br />
                      <small>{new Date(n.time).toLocaleString()}</small>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </dialog>
      )}
      {toast && (
        <div className={"popup " + toast.type} role="status" key={toast.time}>
          {toast.type === "error" ? <AlertCircle /> : <CheckCircle2 />}
          <div>
            {toast.text}
            {toast.undo && (
              <button
                className="underline"
                onClick={() => {
                  set(null);
                  toast.undo();
                }}
              >
                Undo
              </button>
            )}
          </div>
          <button aria-label="Dismiss notification" onClick={() => set(null)}>
            <X />
          </button>
        </div>
      )}
    </>
  );
}
export function Delivery({ profile = false }) {
  const { api, notify, run, busy } = useStore();
  const [data, fill] = useState(null);
  useEffect(() => {
    let active = true;
    api("delivery")
      .then((d) => {
        if (active) fill(d);
      })
      .catch((e) => {
        if (active) {
          fill({});
          notify(e.message, "error");
        }
      });
    return () => {
      active = false;
    };
  }, []);
  if (!data) return <p>Loading address…</p>;
  const fields = (
    <>
      {[
        ["phone", "Phone number"],
        ["address", "House number and street"],
        ["city", "City"],
      ].map(([k, s]) => (
        <input
          key={k}
          name={k}
          aria-label={s}
          required
          placeholder={s}
          defaultValue={data[k] || ""}
          minLength={k === "address" ? 5 : 1}
          maxLength={k === "address" ? 250 : 100}
        />
      ))}
    </>
  );
  return profile ? (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault();
        let d = values(e);
        run(async () => {
          await api("delivery", "PUT", d);
          notify("Delivery address saved");
        });
      }}
    >
      <MapPin />
      <h3>Default delivery address</h3>
      {fields}
      <button className="btn" disabled={busy}>
        Save address
      </button>
      <small>
        Your next checkout will use these details. You can edit them before
        ordering.
      </small>
    </form>
  ) : (
    fields
  );
}
