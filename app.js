/* Workout — a tiny personal workout app. No framework, no backend. */
(() => {
  "use strict";

  const $app = document.getElementById("app");
  const PRESETS = [30, 45, 60, 75, 90];

  // ── Storage ────────────────────────────────────────────
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); }
      catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
    },
    del(key) { try { localStorage.removeItem(key); } catch {} },
  };
  const history = () => store.get("wk.history", []);
  const progressKey = (id) => `wk.progress.${id}`;

  // ── Helpers ────────────────────────────────────────────
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayISO = () => isoDate(new Date());
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const shortDate = (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    const label = `${MONTHS[m - 1].slice(0, 3)} ${d}`;
    if (iso === todayISO()) return "Today";
    const yest = new Date(); yest.setDate(yest.getDate() - 1);
    if (iso === isoDate(yest)) return "Yesterday";
    return y === new Date().getFullYear() ? label : `${label}, ${y}`;
  };
  const findWorkout = (id) => WORKOUTS.find((w) => w.id === id);

  const ICON = {
    back: '<svg viewBox="0 0 24 24"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2.5h4"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  };

  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 1800);
  }

  // ── Router ─────────────────────────────────────────────
  function route() {
    const h = location.hash.replace(/^#/, "");
    if (h.startsWith("w-") && findWorkout(h.slice(2))) return renderWorkout(findWorkout(h.slice(2)));
    if (h === "history") return renderHistory();
    timer.stop(false);
    renderHome();
  }
  window.addEventListener("hashchange", () => { window.scrollTo(0, 0); route(); });

  // ── Home ───────────────────────────────────────────────
  function renderHome() {
    const hist = history();
    const lastDone = (id) => {
      const e = hist.filter((x) => x.workoutId === id).sort((a, b) => b.date.localeCompare(a.date))[0];
      return e ? `Last done: ${shortDate(e.date)}` : "Not done yet";
    };
    $app.innerHTML = `
      <header class="home-title">
        <h1>Workout</h1>
        <button class="icon-btn" aria-label="History" data-go="#history">${ICON.cal}</button>
      </header>
      <div class="list">
        ${WORKOUTS.map((w, i) => `
          <button class="card" data-go="#w-${esc(w.id)}">
            <div class="tile">${i + 1}</div>
            <div class="body">
              <div class="sub">${w.circuits.length} ${w.circuits.length === 1 ? "block" : "blocks"} · ${w.circuits.reduce((n, c) => n + c.exercises.length, 0)} exercises</div>
              <div class="name">${esc(w.title)}</div>
              <div class="last">${lastDone(w.id)}</div>
            </div>
            <div class="chev">›</div>
          </button>`).join("")}
      </div>`;
  }

  // ── Workout ────────────────────────────────────────────
  function renderWorkout(w) {
    const prog = store.get(progressKey(w.id), {});
    const saveProg = () => store.set(progressKey(w.id), prog);

    const circuitHTML = (c, i) => {
      const p = prog[i] || { rounds: 0, done: false };
      const unit = c.type.toLowerCase() === "sets" ? "sets" : "rounds";
      return `
      <section class="circuit ${p.done ? "done" : ""}" data-i="${i}">
        <div class="num">${i + 1}</div>
        <div>
          <div class="c-head">
            <div>
              <div class="c-type">${esc(c.type)}</div>
              <div class="c-name">${esc(c.name || `${c.rounds} ${unit}`)}</div>
            </div>
            <button class="check ${p.done ? "on" : ""}" data-act="check" aria-label="Mark done">${ICON.check}</button>
          </div>
          ${c.exercises.map((e) => `
            <div class="ex"><span class="reps">${esc(e.reps)}</span><span class="exname">${esc(e.name)}</span></div>`).join("")}
          ${c.rest ? `<div class="meta"><span class="rest">${c.rest}s rest between ${unit}</span></div>` : ""}
          <div class="dots">
            ${Array.from({ length: c.rounds }, (_, r) => `
              <button class="dot ${r < p.rounds ? "on" : ""}" data-act="round" data-r="${r}" aria-label="Round ${r + 1}">${r + 1}</button>`).join("")}
          </div>
        </div>
      </section>`;
    };

    $app.innerHTML = `
      <div class="workout">
        <header class="topbar white">
          <button class="icon-btn" aria-label="Back" data-go="#home">${ICON.back}</button>
          <h1>${esc(w.title)}</h1>
          <span></span>
        </header>
        ${w.circuits.map(circuitHTML).join("")}
      </div>
      <div class="dock">
        <div class="timer" id="timer"></div>
        <div class="swipe" id="swipe">
          <div class="track-fill"></div>
          <span class="text">Swipe to complete</span>
          <div class="knob">${ICON.next}</div>
        </div>
      </div>`;

    $app.querySelector(".workout").addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-act]");
      if (!btn) return;
      const sec = btn.closest(".circuit");
      const i = Number(sec.dataset.i);
      const c = w.circuits[i];
      const p = prog[i] || (prog[i] = { rounds: 0, done: false });
      if (btn.dataset.act === "check") {
        p.done = !p.done;
        if (p.done) p.rounds = c.rounds;
      } else {
        const r = Number(btn.dataset.r);
        p.rounds = p.rounds === r + 1 ? r : r + 1; // tap the last filled dot to undo it
        p.done = p.rounds >= c.rounds;
      }
      saveProg();
      sec.outerHTML = circuitHTML(c, i);
    });

    const defaultRest = (w.circuits.find((c) => c.rest) || {}).rest || 60;
    timer.mount(document.getElementById("timer"), defaultRest);
    setupSwipe(document.getElementById("swipe"), () => completeWorkout(w));
  }

  function completeWorkout(w) {
    const hist = history();
    hist.push({ date: todayISO(), workoutId: w.id, title: w.title });
    store.set("wk.history", hist);
    store.del(progressKey(w.id));
    timer.stop(false);
    toast(`Logged · ${w.title}`);
    location.hash = "#home";
  }

  function setupSwipe(el, onDone) {
    const knob = el.querySelector(".knob");
    const fill = el.querySelector(".track-fill");
    let startX = null, dx = 0, max = 0;
    const set = (x) => { knob.style.transform = `translateX(${x}px)`; fill.style.width = `${x + 54}px`; };
    knob.addEventListener("pointerdown", (e) => {
      startX = e.clientX; max = el.clientWidth - 60; el.classList.remove("snap");
      knob.setPointerCapture(e.pointerId);
    });
    knob.addEventListener("pointermove", (e) => {
      if (startX == null) return;
      dx = Math.max(0, Math.min(max, e.clientX - startX));
      set(dx);
    });
    const end = () => {
      if (startX == null) return;
      startX = null;
      el.classList.add("snap");
      if (dx >= max * 0.85) { set(max); setTimeout(onDone, 150); }
      else { set(0); fill.style.width = "0"; }
      dx = 0;
    };
    knob.addEventListener("pointerup", end);
    knob.addEventListener("pointercancel", end);
  }

  // ── Rest timer ─────────────────────────────────────────
  const timer = (() => {
    let el = null, endAt = 0, duration = 0, remaining = 0, paused = false, running = false, tickId = null, lock = null;

    const fmt = (ms) => {
      const s = Math.max(0, Math.ceil(ms / 1000));
      return `${Math.floor(s / 60)}:${pad(s % 60)}`;
    };

    function mount(container, fallback) {
      el = container;
      if (!store.get("wk.timer.last", null)) store.set("wk.timer.last", fallback);
      render();
    }

    function render() {
      if (!el) return;
      if (!running) {
        const last = store.get("wk.timer.last", 60);
        el.innerHTML = `
          <div class="label">${ICON.clock}Rest</div>
          <div class="chips">
            ${PRESETS.map((s) => `<button class="chip ${s === last ? "last" : ""}" data-s="${s}">${s}</button>`).join("")}
          </div>`;
        el.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => start(Number(b.dataset.s))));
      } else {
        el.innerHTML = `
          <div class="running">
            <button class="clock ${paused ? "paused" : ""}" aria-label="Pause or resume">
              <div class="fill"></div>
              <span class="digits"></span>
              <span class="hint">${paused ? "PAUSED" : ""}</span>
            </button>
            <button class="x" aria-label="Cancel timer">×</button>
          </div>`;
        el.querySelector(".clock").addEventListener("click", togglePause);
        el.querySelector(".x").addEventListener("click", () => stop(false));
        paint();
      }
    }

    function paint() {
      if (!el || !running) return;
      const left = paused ? remaining : endAt - Date.now();
      const d = el.querySelector(".digits");
      const f = el.querySelector(".fill");
      if (d) d.textContent = fmt(left);
      if (f) f.style.width = `${100 * (1 - Math.max(0, left) / (duration * 1000))}%`;
      if (!paused && left <= 0) finish();
    }

    function start(sec) {
      sound.unlock();
      store.set("wk.timer.last", sec);
      duration = sec; endAt = Date.now() + sec * 1000; paused = false; running = true;
      clearInterval(tickId); tickId = setInterval(paint, 200);
      keepAwake(true);
      render();
    }

    function togglePause() {
      if (paused) { endAt = Date.now() + remaining; paused = false; keepAwake(true); }
      else { remaining = endAt - Date.now(); paused = true; }
      render();
    }

    function stop(rerender = true) {
      running = false; paused = false;
      clearInterval(tickId); tickId = null;
      keepAwake(false);
      if (rerender && el && document.body.contains(el)) render();
      else if (el && document.body.contains(el)) render();
    }

    function finish() {
      stop();
      sound.beep();
      const fl = document.getElementById("flash");
      fl.classList.remove("go"); void fl.offsetWidth; fl.classList.add("go");
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    }

    async function keepAwake(on) {
      try {
        if (on && "wakeLock" in navigator && !lock) {
          lock = await navigator.wakeLock.request("screen");
          lock.addEventListener("release", () => { lock = null; });
        } else if (!on && lock) { await lock.release(); lock = null; }
      } catch { lock = null; }
    }

    // Catch up when returning to the app (e.g. after switching to the music app)
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && running) { keepAwake(true); paint(); }
    });

    return { mount, stop };
  })();

  // ── Sound: one short double beep when rest ends ────────
  const sound = (() => {
    let ctx = null;
    function unlock() {
      try {
        // Ask iOS to play this as a short alert over music rather than stopping it.
        if (navigator.audioSession) navigator.audioSession.type = "transient";
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        // Play a silent blip inside the tap so iOS allows sound later.
        const o = ctx.createOscillator(), g = ctx.createGain();
        g.gain.value = 0; o.connect(g).connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + 0.01);
        ctx.resume().then(() => setTimeout(() => ctx && ctx.suspend(), 100));
      } catch {}
    }
    async function beep() {
      if (!ctx) return;
      try {
        await ctx.resume();
        const t0 = ctx.currentTime;
        [0, 0.22].forEach((off) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = "sine"; o.frequency.value = 880;
          g.gain.setValueAtTime(0.0001, t0 + off);
          g.gain.exponentialRampToValueAtTime(0.6, t0 + off + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + 0.18);
          o.connect(g).connect(ctx.destination);
          o.start(t0 + off); o.stop(t0 + off + 0.2);
        });
        setTimeout(() => ctx && ctx.suspend(), 700);
      } catch {}
    }
    return { unlock, beep };
  })();

  // ── History ────────────────────────────────────────────
  const cal = { y: new Date().getFullYear(), m: new Date().getMonth(), sel: null, pendingDelete: null };

  function renderHistory() {
    const hist = history();
    const byDate = {};
    hist.forEach((e, idx) => (byDate[e.date] = byDate[e.date] || []).push({ ...e, idx }));
    const first = new Date(cal.y, cal.m, 1);
    const days = new Date(cal.y, cal.m + 1, 0).getDate();
    const lead = first.getDay();
    const today = todayISO();
    const monthPrefix = `${cal.y}-${pad(cal.m + 1)}`;
    const monthTotal = hist.filter((e) => e.date.startsWith(monthPrefix)).length;

    let cells = "";
    for (let i = 0; i < lead; i++) cells += `<div class="day empty"></div>`;
    for (let d = 1; d <= days; d++) {
      const iso = `${monthPrefix}-${pad(d)}`;
      const entries = byDate[iso] || [];
      const tag = entries.length ? (entries.length > 1 ? `${entries.length} done` : entries[0].title) : "";
      cells += `
        <button class="day ${entries.length ? "has" : ""} ${iso === today ? "today" : ""} ${iso === cal.sel ? "sel" : ""}" data-date="${iso}">
          <span class="d">${d}</span>
          <span class="tag">${esc(tag)}</span>
        </button>`;
    }

    const selEntries = cal.sel ? byDate[cal.sel] || [] : [];
    const dayList = cal.sel ? `
      <div class="day-list">
        <h3>${shortDate(cal.sel)}</h3>
        ${selEntries.length ? selEntries.map((e) => `
          <div class="entry">
            <span>${esc(e.title)}</span>
            <button class="del ${cal.pendingDelete === e.idx ? "confirm" : ""}" data-idx="${e.idx}">${cal.pendingDelete === e.idx ? "Tap to delete" : "Delete"}</button>
          </div>`).join("") : `<p class="none">No workout logged.</p>`}
      </div>` : "";

    $app.innerHTML = `
      <header class="topbar">
        <button class="icon-btn" aria-label="Back" data-go="#home">${ICON.back}</button>
        <h1>History</h1>
        <span></span>
      </header>
      <div class="history">
        <div class="month-bar">
          <button class="icon-btn" data-month="-1" aria-label="Previous month">${ICON.left}</button>
          <h2>${MONTHS[cal.m]} ${cal.y}</h2>
          <button class="icon-btn" data-month="1" aria-label="Next month" style="transform:scaleX(-1)">${ICON.left}</button>
        </div>
        <div class="cal">
          <div class="cal-grid">
            ${["S", "M", "T", "W", "T", "F", "S"].map((d) => `<div class="dow">${d}</div>`).join("")}
            ${cells}
          </div>
        </div>
        <p class="month-count">${monthTotal} ${monthTotal === 1 ? "workout" : "workouts"} in ${MONTHS[cal.m]}</p>
        ${dayList}
      </div>`;

    $app.querySelector(".history").addEventListener("click", (ev) => {
      const mb = ev.target.closest("[data-month]");
      const day = ev.target.closest("[data-date]");
      const del = ev.target.closest(".del");
      if (mb) {
        cal.m += Number(mb.dataset.month);
        if (cal.m < 0) { cal.m = 11; cal.y--; }
        if (cal.m > 11) { cal.m = 0; cal.y++; }
        cal.sel = null; cal.pendingDelete = null;
      } else if (del) {
        const idx = Number(del.dataset.idx);
        if (cal.pendingDelete === idx) {
          const h = history(); h.splice(idx, 1); store.set("wk.history", h);
          cal.pendingDelete = null; toast("Deleted");
        } else cal.pendingDelete = idx;
      } else if (day) {
        cal.sel = cal.sel === day.dataset.date ? null : day.dataset.date;
        cal.pendingDelete = null;
      } else return;
      renderHistory();
    });
  }

  // ── Global nav clicks ──────────────────────────────────
  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) {
      if (go.dataset.go === "#history") { const n = new Date(); cal.y = n.getFullYear(); cal.m = n.getMonth(); cal.sel = todayISO(); cal.pendingDelete = null; }
      location.hash = go.dataset.go;
    }
  });

  // ── Offline support ────────────────────────────────────
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  route();
})();
