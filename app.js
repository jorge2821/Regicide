/* =========================================================
   REGICIDE BOSS TRACKER — Lógica de la aplicación
   Sin dependencias · Sin red · Guardado local automático
   ========================================================= */
(() => {
  "use strict";

  // ---------- Datos del juego ----------
  const TIERS = [
    { rank: "J", cat: "JACK",  name: "Jota",  plural: "Jotas",  hp: 20, atk: 10, defeat: "¡Jota abatida!" },
    { rank: "Q", cat: "QUEEN", name: "Reina", plural: "Reinas", hp: 30, atk: 15, defeat: "¡Reina destronada!" },
    { rank: "K", cat: "KING",  name: "Rey",   plural: "Reyes",  hp: 40, atk: 20, defeat: "¡Rey derrocado!" },
  ];
  const SUITS = {
    hearts:   { sym: "♥", name: "Corazones", red: true },
    diamonds: { sym: "♦", name: "Diamantes", red: true },
    clubs:    { sym: "♣", name: "Tréboles",  red: false },
    spades:   { sym: "♠", name: "Picas",     red: false },
  };
  const SUIT_ORDER = ["hearts", "diamonds", "clubs", "spades"];
  const TOTAL = 12;
  const STORAGE_KEY = "regicide-boss-tracker:v1";
  const HISTORY_LIMIT = 60;
  const MAX_ENTRY_DIGITS = 3;

  const EMBLEMS = {
    J: '<svg viewBox="0 0 48 36"><path d="M9 33 37 5"/><path d="M39 33 11 5"/><path d="M10 25l7 7"/><path d="M38 25l-7 7"/><path d="M37 5l2-2M11 5 9 3"/><circle cx="24" cy="19" r="2.2"/></svg>',
    Q: '<svg viewBox="0 0 48 36"><path d="M7 28c3-8 7-11 9-6 2-9 6-14 8-16 2 2 6 7 8 16 2-5 6-2 9 6z"/><path d="M7 32h34"/><circle cx="24" cy="4" r="2"/><circle cx="24" cy="21" r="2.4"/></svg>',
    K: '<svg viewBox="0 0 48 36"><path d="M7 28 5 9l10 8 9-12 9 12 10-8-2 19z"/><path d="M7 32h34"/><circle cx="5" cy="8" r="1.8"/><circle cx="24" cy="4" r="1.8"/><circle cx="43" cy="8" r="1.8"/><path d="M24 17v6M21 20h6"/></svg>',
  };

  const tierOf = (i) => TIERS[Math.floor(i / 4)];

  // ---------- Estado ----------
  function freshEnemies() {
    return Array.from({ length: TOTAL }, (_, i) => ({
      hp: tierOf(i).hp,
      suit: SUIT_ORDER[i % 4],
      red: 0,       // reducción de ataque (picas)
      exact: false, // derrotado con daño exacto
    }));
  }
  function freshState(settings) {
    return {
      v: 1,
      current: 0,
      enemies: freshEnemies(),
      settings: settings || { overheal: false, wake: true },
      history: [],
    };
  }

  let state = load();
  let mode = "damage";   // damage | heal | shield
  let entry = "";

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return freshState();
      const s = JSON.parse(raw);
      if (!s || !Array.isArray(s.enemies) || s.enemies.length !== TOTAL) return freshState();
      s.current = Math.min(TOTAL - 1, Math.max(0, s.current | 0));
      s.settings = Object.assign({ overheal: false, wake: true }, s.settings || {});
      s.history = Array.isArray(s.history) ? s.history.slice(-HISTORY_LIMIT) : [];
      s.enemies.forEach((e, i) => {
        if (typeof e.hp !== "number" || isNaN(e.hp)) e.hp = tierOf(i).hp;
        if (!SUITS[e.suit]) e.suit = SUIT_ORDER[i % 4];
        e.red = Math.max(0, e.red | 0);
        e.exact = !!e.exact;
      });
      return s;
    } catch (_) {
      return freshState();
    }
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { /* almacenamiento lleno o bloqueado */ }
  }

  // Instantánea para deshacer (no incluye ajustes ni el propio historial)
  function snapshot() {
    return JSON.stringify({ current: state.current, enemies: state.enemies });
  }
  function pushHistory() {
    state.history.push(snapshot());
    if (state.history.length > HISTORY_LIMIT) state.history.shift();
  }

  const cur = () => state.enemies[state.current];
  const maxHp = (i = state.current) => tierOf(i).hp;
  const baseAtk = (i = state.current) => tierOf(i).atk;
  const effAtk = (i = state.current) => Math.max(0, baseAtk(i) - state.enemies[i].red);
  const isDefeated = (i = state.current) => state.enemies[i].hp <= 0;

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const app = $("app");
  const el = {
    boss: $("boss"), card: $("bossCard"), emblem: $("cardEmblem"),
    cardMax: $("cardMax"), cardAtk: $("cardAtk"),
    cat: $("bossCat"), name: $("bossName"),
    hpBlock: $("hpBlock"), hpNow: $("hpNow"), hpMax: $("hpMax"), floaters: $("floaters"),
    hpbar: $("hpbar"), hpFill: $("hpFill"), hpGhost: $("hpGhost"),
    prev: $("btnPrev"), next: $("btnNext"),
    enemyIndex: $("enemyIndex"), pips: $("pips"),
    atkBase: $("atkBase"), atkRed: $("atkRed"), atkEff: $("atkEff"),
    entry: document.querySelector(".entry"), entryLabel: $("entryLabel"),
    entryValue: $("entryValue"), entryPreview: $("entryPreview"),
    chips: $("chips"), keypad: $("keypad"),
    apply: $("btnApply"), applyIcon: $("applyIcon"), applyText: $("applyText"),
    undo: $("btnUndo"),
    defeatPanel: $("defeatPanel"), defeatKicker: $("defeatKicker"),
    defeatTitle: $("defeatTitle"), defeatNote: $("defeatNote"),
    nextEnemy: $("btnNextEnemy"), nextEnemyText: $("btnNextEnemyText"), defeatUndo: $("btnDefeatUndo"),
    suitPicker: $("suitPicker"),
    backdrop: $("sheetBackdrop"), progressSheet: $("progressSheet"), settingsSheet: $("settingsSheet"),
    court: $("court"), progressSummary: $("progressSummary"),
    optOverheal: $("optOverheal"), optWake: $("optWake"),
    dialog: $("dialog"), dialogTitle: $("dialogTitle"), dialogText: $("dialogText"),
    dialogOk: $("dialogOk"), dialogCancel: $("dialogCancel"),
    toast: $("toast"),
  };

  // ---------- Utilidades de UI ----------
  function haptic(ms = 8) {
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {}
  }

  function restartAnim(node, cls) {
    node.classList.remove(cls);
    void node.offsetWidth; // fuerza reflow para reiniciar la animación
    node.classList.add(cls);
  }

  function floatText(text, kind) {
    const f = document.createElement("span");
    f.className = "floater" + (kind ? " " + kind : "");
    f.textContent = text;
    el.floaters.appendChild(f);
    setTimeout(() => f.remove(), 1000);
  }

  let toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    restartAnim(el.toast, "show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 1800);
  }

  let dialogResolve = null;
  function confirmDialog(title, text, okLabel = "Aceptar") {
    el.dialogTitle.textContent = title;
    el.dialogText.textContent = text;
    el.dialogOk.textContent = okLabel;
    el.dialog.hidden = false;
    return new Promise((res) => { dialogResolve = res; });
  }
  function closeDialog(result) {
    el.dialog.hidden = true;
    if (dialogResolve) { dialogResolve(result); dialogResolve = null; }
  }

  let openSheetEl = null;
  function openSheet(sheet) {
    closeSuitPicker();
    if (openSheetEl) openSheetEl.hidden = true;
    openSheetEl = sheet;
    el.backdrop.hidden = false;
    sheet.hidden = false;
  }
  function closeSheet() {
    if (openSheetEl) openSheetEl.hidden = true;
    openSheetEl = null;
    el.backdrop.hidden = true;
  }

  // ---------- Renderizado ----------
  let lastBarPct = null;

  function setBar(hp, max, healing) {
    const pct = Math.max(0, Math.min(100, (hp / max) * 100));
    el.hpbar.classList.toggle("over", hp > max);
    el.hpbar.classList.toggle("low", hp > 0 && hp <= max * 0.25);
    if (healing || lastBarPct === null || pct >= lastBarPct) {
      // Recuperación: el "fantasma" salta sin retardo
      el.hpbar.classList.add("healing");
      el.hpGhost.style.width = pct + "%";
      void el.hpGhost.offsetWidth;
      el.hpbar.classList.remove("healing");
    } else {
      // Daño: el fantasma se queda atrás un instante y luego cae
      el.hpGhost.style.width = pct + "%";
    }
    el.hpFill.style.width = pct + "%";
    lastBarPct = pct;
  }

  function renderBoss() {
    const i = state.current;
    const t = tierOf(i);
    const e = cur();
    const suit = SUITS[e.suit];
    const num = (i % 4) + 1;

    el.card.classList.toggle("red", suit.red);
    el.card.querySelectorAll(".c-rank").forEach((n) => (n.textContent = t.rank));
    el.card.querySelectorAll(".c-suit").forEach((n) => (n.textContent = suit.sym));
    el.emblem.innerHTML = EMBLEMS[t.rank];
    el.cardMax.textContent = t.hp;
    el.cardAtk.textContent = t.atk;
    el.card.setAttribute("aria-label", `${t.name} de ${suit.name}. Pulsa para cambiar el palo`);

    el.cat.textContent = `${t.cat} ${num}`;
    el.name.textContent = `${t.name} de ${suit.name}`;

    el.hpNow.textContent = Math.max(0, e.hp);
    el.hpMax.textContent = t.hp;
    el.hpBlock.classList.toggle("low", e.hp > 0 && e.hp <= t.hp * 0.25);
    el.hpBlock.classList.toggle("zero", e.hp <= 0);
    el.boss.classList.toggle("defeated", e.hp <= 0);

    el.prev.disabled = i === 0;
    el.next.disabled = i === TOTAL - 1;

    // Ataque
    el.atkBase.textContent = t.atk;
    el.atkRed.textContent = e.red;
    el.atkEff.textContent = effAtk();
    el.atkEff.parentElement.classList.toggle("nullified", effAtk() === 0);

    // Picker de palo
    el.suitPicker.querySelectorAll("button").forEach((b) => b.classList.toggle("sel", b.dataset.suit === e.suit));
  }

  function renderPips() {
    el.enemyIndex.textContent = state.current + 1;
    let html = "";
    for (let i = 0; i < TOTAL; i++) {
      const cls = ["pip"];
      if (i > 0 && i % 4 === 0) cls.push("gap");
      if (i === state.current) cls.push("cur");
      else if (isDefeated(i)) cls.push("done");
      html += `<span class="${cls.join(" ")}"></span>`;
    }
    el.pips.innerHTML = html;
  }

  function renderCourt() {
    const defeatedCount = state.enemies.filter((e) => e.hp <= 0).length;
    el.progressSummary.textContent = `${defeatedCount} de 12 derrotados · Enemigo actual: ${state.current + 1}`;
    let html = "";
    TIERS.forEach((t, ti) => {
      html += `<div class="court-row"><span class="court-label">${t.plural}</span>`;
      for (let k = 0; k < 4; k++) {
        const i = ti * 4 + k;
        const e = state.enemies[i];
        const s = SUITS[e.suit];
        const cls = ["mini"];
        if (s.red) cls.push("red");
        if (i === state.current) cls.push("cur");
        else if (e.hp <= 0) cls.push("done");
        else if (e.hp < t.hp) cls.push("hurt");
        const status = e.hp <= 0 ? "✕" : `${e.hp}`;
        html += `<button class="${cls.join(" ")}" data-goto="${i}" aria-label="${t.name} ${k + 1} de ${s.name}">
          <b>${t.rank}</b><i>${s.sym}</i><small>${status}</small></button>`;
      }
      html += `</div>`;
    });
    el.court.innerHTML = html;
  }

  const MODE_CFG = {
    damage: { label: "Daño",      icon: "⚔", text: "Aplicar<br>daño",  chips: [1, 3, 5, 10], sign: "−", float: "" },
    heal:   { label: "Curar",     icon: "✚", text: "Curar<br>vida",    chips: [1, 5, 10],    sign: "+", float: "heal" },
    shield: { label: "Reducir",   icon: "♠", text: "Reducir<br>ataque", chips: [1, 5, 10],   sign: "−", float: "shield" },
  };
  let renderedChipsMode = null;

  function renderControls() {
    const cfg = MODE_CFG[mode];
    app.dataset.mode = mode;
    document.querySelectorAll(".mode").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));

    if (renderedChipsMode !== mode) {
      el.chips.className = "chips" + (cfg.chips.length === 3 ? " three" : "");
      el.chips.innerHTML = cfg.chips
        .map((v) => `<button class="chip" data-chip="${v}">${cfg.sign}${v}</button>`)
        .join("");
      el.applyIcon.textContent = cfg.icon;
      el.applyText.innerHTML = cfg.text;
      el.entryLabel.textContent = cfg.label;
      renderedChipsMode = mode;
    }

    const n = parseInt(entry || "0", 10);
    el.entryValue.textContent = n;
    el.entry.classList.toggle("has", n > 0);
    el.apply.classList.toggle("idle", n === 0);

    const e = cur();
    if (n > 0) {
      if (mode === "damage") {
        el.entryPreview.innerHTML = `→ <b>${Math.max(0, e.hp - n)}</b> HP`;
      } else if (mode === "heal") {
        const target = state.settings.overheal ? e.hp + n : Math.min(maxHp(), e.hp + n);
        el.entryPreview.innerHTML = `→ <b>${Math.max(0, target)}</b> HP`;
      } else {
        const r = Math.min(baseAtk(), e.red + n);
        el.entryPreview.innerHTML = `ATQ → <b>${baseAtk() - r}</b>`;
      }
    } else {
      el.entryPreview.textContent = "";
    }

    el.undo.disabled = state.history.length === 0;
    el.defeatUndo.disabled = state.history.length === 0;

    // Panel de derrota (solo en modo daño; en Curar se puede corregir)
    const showDefeat = isDefeated() && mode === "damage";
    el.defeatPanel.hidden = !showDefeat;
    if (showDefeat) {
      const t = tierOf(state.current);
      const last = state.current === TOTAL - 1;
      const allDown = state.enemies.every((x) => x.hp <= 0);
      el.defeatPanel.classList.toggle("victory", last);
      if (last) {
        el.defeatKicker.textContent = allDown ? "Victoria" : "Último enemigo derrotado";
        el.defeatTitle.textContent = "¡El reino es vuestro!";
        el.defeatNote.textContent = allDown
          ? "Habéis derrotado a los 12 enemigos."
          : "Quedan enemigos sin derrotar en la corte.";
        el.nextEnemyText.textContent = "Nueva partida";
      } else {
        el.defeatKicker.textContent = "Enemigo derrotado";
        el.defeatTitle.textContent = t.defeat;
        el.defeatNote.textContent = cur().exact
          ? "Daño exacto: la carta va bocabajo a la cima del mazo de Taberna."
          : "La carta va a la pila de descartes.";
        const nt = tierOf(state.current + 1);
        el.nextEnemyText.textContent = `Siguiente: ${nt.name} ${(state.current + 1) % 4 + 1}`;
      }
    }
  }

  function render() {
    renderBoss();
    renderPips();
    setBar(cur().hp, maxHp(), false);
    renderControls();
    if (openSheetEl === el.progressSheet) renderCourt();
  }

  // ---------- Acciones ----------
  function commit() {
    save();
    render();
  }

  function applyDamage(n) {
    const e = cur();
    if (n <= 0) return;
    if (e.hp <= 0) { toast("Este enemigo ya está derrotado"); return; }
    pushHistory();
    const before = e.hp;
    e.hp = Math.max(0, before - n);
    e.exact = before - n === 0;
    haptic(12);
    floatText("−" + n, "");
    restartAnim(el.hpBlock, "hit");
    commit();
    if (e.hp === 0) onDefeat();
  }

  function applyHeal(n) {
    const e = cur();
    if (n <= 0) return;
    const max = maxHp();
    let target = e.hp + n;
    if (!state.settings.overheal) target = Math.min(max, target);
    if (target <= e.hp) { toast("La vida ya está al máximo"); return; }
    pushHistory();
    const gained = target - e.hp;
    e.hp = target;
    if (e.hp > 0) e.exact = false;
    haptic(8);
    floatText("+" + gained, "heal");
    restartAnim(el.hpBlock, "healed");
    renderBoss(); renderPips();
    setBar(e.hp, max, true);
    save();
    renderControls();
  }

  function applyShield(n) {
    const e = cur();
    if (n <= 0) return;
    const base = baseAtk();
    if (e.red >= base) { toast("El ataque ya es 0"); return; }
    pushHistory();
    const before = e.red;
    e.red = Math.min(base, e.red + n);
    haptic(8);
    floatText("−" + (e.red - before) + " ATQ", "shield");
    restartAnim(el.atkEff.parentElement, "bump");
    commit();
  }

  function onDefeat() {
    haptic(40);
    restartAnim(el.boss, "just-defeated");
    const burst = el.defeatPanel.querySelector(".defeat-burst");
    if (burst) restartAnim(burst, "go");
  }

  function goTo(i, opts = {}) {
    if (i < 0 || i >= TOTAL || i === state.current) return;
    if (opts.history !== false) pushHistory();
    const dir = i > state.current ? "arrive" : "arrive-back";
    state.current = i;
    entry = "";
    mode = "damage";
    lastBarPct = null;
    closeSuitPicker();
    commit();
    el.boss.classList.remove("arrive", "arrive-back", "just-defeated");
    restartAnim(el.boss, dir);
  }

  async function goNext() {
    if (state.current >= TOTAL - 1) return;
    if (!isDefeated()) {
      const ok = await confirmDialog(
        "¿Avanzar sin derrotarlo?",
        `${tierOf(state.current).name} ${(state.current % 4) + 1} todavía tiene ${cur().hp} HP. Su estado se conservará.`,
        "Avanzar"
      );
      if (!ok) return;
    }
    goTo(state.current + 1);
  }

  function goPrev() {
    if (state.current > 0) goTo(state.current - 1);
  }

  function undo() {
    const prev = state.history.pop();
    if (!prev) return;
    const before = { current: state.current, hp: cur().hp };
    try {
      const s = JSON.parse(prev);
      state.current = s.current;
      state.enemies = s.enemies;
    } catch (_) { return; }
    haptic(6);
    const changedEnemy = state.current !== before.current;
    if (changedEnemy) { lastBarPct = null; mode = "damage"; entry = ""; }
    save();
    renderBoss(); renderPips();
    const healing = !changedEnemy && cur().hp > before.hp;
    setBar(cur().hp, maxHp(), healing);
    renderControls();
    if (openSheetEl === el.progressSheet) renderCourt();
    if (changedEnemy) restartAnim(el.boss, state.current > before.current ? "arrive" : "arrive-back");
    else if (cur().hp > before.hp) restartAnim(el.hpBlock, "healed");
    toast("Acción deshecha");
  }

  function newGame() {
    pushHistory();
    const history = state.history;
    state = freshState(state.settings);
    state.history = history; // se puede deshacer una nueva partida por error
    entry = ""; mode = "damage"; lastBarPct = null;
    closeSheet();
    commit();
    restartAnim(el.boss, "arrive");
    toast("Nueva partida · ¡A por la corte!");
  }

  function resetEnemy() {
    pushHistory();
    const e = cur();
    e.hp = maxHp();
    e.red = 0;
    e.exact = false;
    closeSheet();
    lastBarPct = null;
    commit();
    toast("Enemigo reiniciado");
  }

  function setSuit(suit) {
    if (!SUITS[suit] || cur().suit === suit) { closeSuitPicker(); return; }
    pushHistory();
    cur().suit = suit;
    closeSuitPicker();
    commit();
  }

  // ---------- Entrada numérica ----------
  function pressKey(k) {
    if (k === "apply") return applyEntry();
    if (k === "clear") entry = "";
    else if (k === "back") entry = entry.slice(0, -1);
    else if (/^\d$/.test(k)) {
      if (entry === "" && k === "0") { /* sin ceros a la izquierda */ }
      else if (entry.length < MAX_ENTRY_DIGITS) entry += k;
    }
    haptic(4);
    renderControls();
  }

  function applyEntry() {
    const n = parseInt(entry || "0", 10);
    if (n <= 0) { restartAnim(el.entry, "pulse"); return; }
    entry = "";
    runModeAction(n);
  }

  function runModeAction(n) {
    if (mode === "damage") applyDamage(n);
    else if (mode === "heal") { mode = "damage"; applyHeal(n); renderControls(); }
    else { mode = "damage"; applyShield(n); renderControls(); }
  }

  function setMode(m) {
    if (!MODE_CFG[m]) return;
    mode = mode === m && m !== "damage" ? "damage" : m; // volver a pulsar Curar/Ataque regresa a Daño
    renderControls();
  }

  // ---------- Selector de palo ----------
  function toggleSuitPicker() {
    el.suitPicker.hidden = !el.suitPicker.hidden;
  }
  function closeSuitPicker() { el.suitPicker.hidden = true; }

  // ---------- Mantener pantalla encendida ----------
  let wakeLock = null;
  async function updateWakeLock() {
    try {
      if (state.settings.wake && document.visibilityState === "visible" && "wakeLock" in navigator) {
        if (!wakeLock) {
          wakeLock = await navigator.wakeLock.request("screen");
          wakeLock.addEventListener("release", () => { wakeLock = null; });
        }
      } else if (wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch (_) { wakeLock = null; }
  }

  // ---------- Eventos ----------
  el.keypad.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-key]");
    if (b) pressKey(b.dataset.key);
  });

  el.chips.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-chip]");
    if (!b) return;
    entry = "";
    runModeAction(parseInt(b.dataset.chip, 10));
  });

  document.querySelectorAll(".mode").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  $("attackStrip").addEventListener("click", () => setMode("shield"));

  el.undo.addEventListener("click", undo);
  el.defeatUndo.addEventListener("click", undo);
  el.prev.addEventListener("click", goPrev);
  el.next.addEventListener("click", goNext);

  el.nextEnemy.addEventListener("click", async () => {
    if (state.current === TOTAL - 1) {
      const ok = await confirmDialog("¿Nueva partida?", "Se reiniciarán los 12 enemigos.", "Empezar");
      if (ok) newGame();
    } else {
      goTo(state.current + 1);
    }
  });

  el.card.addEventListener("click", (ev) => { ev.stopPropagation(); toggleSuitPicker(); });
  el.suitPicker.addEventListener("click", (ev) => {
    ev.stopPropagation();
    const b = ev.target.closest("[data-suit]");
    if (b) setSuit(b.dataset.suit);
  });
  document.addEventListener("click", (ev) => {
    if (!el.suitPicker.hidden && !ev.target.closest(".card-wrap")) closeSuitPicker();
  });

  $("btnProgress").addEventListener("click", () => { renderCourt(); openSheet(el.progressSheet); });
  $("btnSettings").addEventListener("click", () => {
    el.optOverheal.checked = !!state.settings.overheal;
    el.optWake.checked = !!state.settings.wake;
    openSheet(el.settingsSheet);
  });
  el.backdrop.addEventListener("click", closeSheet);

  el.court.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-goto]");
    if (!b) return;
    const i = parseInt(b.dataset.goto, 10);
    if (i === state.current) { closeSheet(); return; }
    const t = tierOf(i);
    const ok = await confirmDialog(
      "¿Cambiar de enemigo?",
      `Irás a ${t.name} ${(i % 4) + 1}. El estado de todos los enemigos se conserva y puedes deshacerlo.`,
      "Cambiar"
    );
    if (ok) { closeSheet(); goTo(i); }
  });

  el.optOverheal.addEventListener("change", () => {
    state.settings.overheal = el.optOverheal.checked;
    save(); renderControls();
  });
  el.optWake.addEventListener("change", () => {
    state.settings.wake = el.optWake.checked;
    save(); updateWakeLock();
  });

  $("btnNewGame").addEventListener("click", async () => {
    const ok = await confirmDialog("¿Nueva partida?", "Se reiniciarán los 12 enemigos. Podrás deshacerlo si te equivocas.", "Empezar");
    if (ok) newGame();
  });
  $("btnResetEnemy").addEventListener("click", async () => {
    const ok = await confirmDialog("¿Reiniciar enemigo?", "Recupera toda su vida y elimina la reducción de ataque.", "Reiniciar");
    if (ok) resetEnemy();
  });

  el.dialogOk.addEventListener("click", () => closeDialog(true));
  el.dialogCancel.addEventListener("click", () => closeDialog(false));
  el.dialog.addEventListener("click", (ev) => { if (ev.target === el.dialog) closeDialog(false); });

  // Teclado físico (útil en ordenador)
  document.addEventListener("keydown", (ev) => {
    if (!el.dialog.hidden) {
      if (ev.key === "Enter") closeDialog(true);
      if (ev.key === "Escape") closeDialog(false);
      return;
    }
    if (ev.key === "Escape") { closeSheet(); closeSuitPicker(); return; }
    if (openSheetEl) return;
    if (/^\d$/.test(ev.key)) pressKey(ev.key);
    else if (ev.key === "Backspace") pressKey("back");
    else if (ev.key === "Enter") pressKey("apply");
    else if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });

  // Evita el zoom por pellizco en iOS (el doble toque ya lo impide
  // "touch-action: manipulation", así dos toques rápidos cuentan como dos pulsaciones)
  document.addEventListener("gesturestart", (ev) => ev.preventDefault());
  document.addEventListener("dblclick", (ev) => ev.preventDefault());

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") save();
    updateWakeLock();
  });
  window.addEventListener("pagehide", save);
  document.addEventListener("pointerdown", () => { if (state.settings.wake && !wakeLock) updateWakeLock(); }, { passive: true });

  // ---------- Inicio ----------
  render();
  updateWakeLock();

  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("service-worker.js").catch(() => {});
    });
  }

  // Exposición mínima para pruebas automáticas
  window.__RBT__ = { get state() { return state; } };
})();
