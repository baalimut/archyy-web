// circles/pro/app.js — Archyy Pro: what somebody who teaches sees and does (docs/specs/circles-2026-12-25/START_HERE.md §3–§6). Opportunities, Messages and
// Schedule, their own words about themselves, and one page for every Circle. The rules in the database decide everything; a page shows what they answered.
import { html, render, useState, useEffect, useRef } from "./vendor/preact.js";
import * as door from "./door.js";
import * as w from "./words.js";
import { questions } from "./prompts.js";
const { t, own, said, dots, money } = w;

// ------------------------------------------------------------------------------------------------------------------ what every page shares
const state = { path: location.hash, changes: 0, home: null, signed: null, wrong: null }; let draw = () => {};
const set = (x) => { Object.assign(state, x); draw(); };
export const go = (path, instead) => { if (instead) history.replaceState(null, "", "#" + path); else location.hash = path; if (instead) { state.path = "#" + path; draw(); } };
addEventListener("hashchange", () => { closeSheet(); set({ path: location.hash }); });
const keep = { get: (k) => { try { return sessionStorage.getItem("archyy.pro." + k); } catch { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem("archyy.pro." + k) : sessionStorage.setItem("archyy.pro." + k, v); } catch { /* a private window */ } } };

const lostWords = () => t("The connection was lost. Nothing was sent twice: try again.", "החיבור נקטע. שום דבר לא נשלח פעמיים: אפשר לנסות שוב.");
const refusal = (e) => (e instanceof door.Refusal || e?.words ? (w.hebrew() && e.words_he) || e.words : null) || (e?.lost ? lostWords() : t("That didn't work. Try again in a moment.", "זה לא עבד. אפשר לנסות שוב עוד רגע."));
/** Something the instructor does, once: sent again after a lost connection it carries the same number. */
async function act(name, args = {}) {
  const once = { ...args, command: crypto.randomUUID() }; let r;
  try { r = await door.call(name, once); } catch (e) { if (!e.lost) throw e; r = await door.call(name, once); }
  await refresh(); return r;
}
async function refresh() {
  try { state.home = await door.call("pro_home"); state.wrong = null; } catch (e) { if (e.code === "signed_out") { state.signed = false; state.home = null; } state.wrong = e; }
  state.changes++; draw();
}
let soon; const news = () => { clearTimeout(soon); soon = setTimeout(refresh, 300); };
/** What a page reads, and again whenever something has changed. The old answer stays in front until the new one is there. */
function useAsk(name, args, more) {
  const key = JSON.stringify([name, args]), [x, setX] = useState({ key: null });
  useEffect(() => { let on = true; door.call(name, args).then((r) => on && setX({ key, r }), (e) => on && setX((old) => old.key === key && old.r ? old : { key, e })); return () => { on = false; }; }, [key, state.changes, more]);
  return x.key === key ? x : {};
}

// ------------------------------------------------------------------------------------------------------------------ pieces
const I = { home: "M3 10L12 3L21 10V21H15V14H9V21H3Z", chat: "M4 4H20V18H10L4 22Z", week: "M3 6H21V21H3ZM3 11H21M8 3V8M16 3V8", bell: "M5 17H19L17 14V9A5 5 0 0 0 7 9V14ZM10 20Q12 22 14 20", back: "M15 5L8 12L15 19", up: "M12 19V5M6 11L12 5L18 11", gear: "M4 7H20M4 12H20M4 17H20M8 5V9M16 10V14M11 15V19" };
const Icon = ({ d }) => html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${I[d]} /></svg>`;
/** The page's own pictures; one that was drawn later stands in Archyy's store under its key and version. */
const picture = (key) => { const later = state.home?.pictures?.[key]; return later && door.art ? door.art(key, later) : `art/${/^[a-z0-9-]+$/.test(key ?? "") ? key : "activity-pending"}.svg`; };
const Art = ({ k, cls = "hero" }) => html`<img class=${cls} src=${picture(k)} alt="" onError=${(e) => { if (!e.target.src.endsWith("activity-pending.svg")) e.target.src = picture(); }} />`;
const Face = ({ name, photo, big, onClick, label }) => { const inside = photo ? html`<img src=${door.see?.(photo) ?? photo} alt="" />` : (name ?? "?").trim().charAt(0); return onClick ? html`<button class="face ${big ? "big" : ""}" onClick=${onClick} aria-label=${label}>${inside}</button>` : html`<span class="face ${big ? "big" : ""}" aria-hidden="true">${inside}</span>`; };
const Wrong = ({ e }) => e && html`<div class="wrong" role="alert">${refusal(e)}</div>`;
/** A button for something that is sent: busy meanwhile, and with the rules' words when it was refused. */
function Do({ cls = "btn", off, children, go: run, sure }) {
  const [busy, setBusy] = useState(false), [e, setE] = useState(null), alive = useRef(true); useEffect(() => () => { alive.current = false; }, []);
  const tap = async () => { if (busy) return; if (sure && !(await askSure(sure))) return; setBusy(true); setE(null); try { await run(); } catch (x) { if (alive.current) setE(x); } if (alive.current) setBusy(false); };
  return html`<button type="button" class=${cls} disabled=${off || busy} aria-busy=${busy} onClick=${tap}>${children}</button><${Wrong} e=${e} />`;
}
const Field = ({ label, small, children }) => html`<label class="field">${label}${children}${small && html`<small>${small}</small>`}</label>`;
const Check = ({ on, set: s, children }) => html`<label class="check"><input type="checkbox" checked=${on} onChange=${(e) => s(e.target.checked)} /><span>${children}</span></label>`;
/** A sum in whole shekels, kept in agorot. */
const Shekels = ({ value, set: s, hint }) => html`<input inputmode="numeric" pattern="[0-9]*" placeholder=${hint ?? ""} value=${value == null ? "" : value / 100} onInput=${(e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 6); s(d === "" ? null : Number(d) * 100); }} />`;
const Line = ({ a, b, cls = "" }) => html`<div class="line ${cls}"><span>${a}</span><span>${b}</span></div>`;
const Bar = ({ x }) => html`<div class="bar" role="img" aria-label=${progress(x)}>${Array.from({ length: x.size }, (_, i) => html`<i class=${i < x.in ? "in" : i < x.in + (x.kept ?? 0) ? "kept" : ""} />`)}</div>`;
const Wait = () => html`<div class="loading" role="status" aria-label=${t("Loading", "טוען")}><div class="spin" /></div>`;
const Test = () => html`<span class="tag test">${t("Test", "בדיקה")}</span>`;

let sheetOpen = null; const dialog = document.createElement("dialog"); document.body.append(dialog); dialog.addEventListener("close", () => { render(null, dialog); sheetOpen?.(false); sheetOpen = null; }); dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
function closeSheet() { if (dialog.open) dialog.close(); }
function sheet(title, body) { render(html`<div class="row"><h2>${title}</h2><button class="link" onClick=${closeSheet}>${t("Close", "סגירה")}</button></div>${body}`, dialog); if (!dialog.open) dialog.showModal(); }
const askSure = ({ q, yes, small }) => new Promise((done) => { sheet(q, html`${small && html`<p class="gap">${small}</p>`}<button class="btn" onClick=${() => { sheetOpen = null; done(true); closeSheet(); }}>${yes}</button><button class="btn quiet" onClick=${closeSheet}>${t("Not now", "לא עכשיו")}</button>`); sheetOpen = () => done(false); });

const activity = (x) => said(x, "activity"), town = (x) => own(said(x, "town")), who = (x) => own(x.organizer?.name ?? ""), whoFrom = (o) => own(said(o, "area") || said(o, "town"));
/** Hebrew speaks of a mother and of a father differently; where the account doesn't say, both. */
const as = (o, mother, father, either) => o?.parent === "mother" ? mother : o?.parent === "father" ? father : either;
const parent = (o) => t(as(o, "a mother", "a father", "a parent"), as(o, "אמא", "אבא", "הורה"));
const progress = (x) => t(`${x.in} of ${x.size} children are in`, `${x.in} מתוך ${x.size} ילדים בפנים`);
const stages = { new: null, sent: ["Offer sent", "ההצעה נשלחה", ""], over: ["Offer over", "תוקף ההצעה הסתיים", "wait"], papers: ["Chosen · papers", "נבחרת · חסרים מסמכים", "wait"], filling: ["Chosen · filling up", "נבחרת · מתמלא", ""], confirm: ["Ready to confirm", "מחכה לאישורך", "wait"], active: ["Active", "פעיל", ""], passed: ["Passed", "ויתרת", "off"], closed: ["Closed", "נסגר", "off"] };
const Tag = ({ s }) => stages[s] && html`<span class="tag ${stages[s][2]}">${t(stages[s][0], stages[s][1])}</span>`;
const Due = ({ x }) => x.stage === "over" ? html`<div class="due late">${t("The offer is over. Send it again if it still suits you.", "תוקף ההצעה הסתיים. אפשר לשלוח אותה שוב.")}</div>` : x.valid_until && ["sent", "filling", "papers", "confirm"].includes(x.stage) ? html`<div class="due">${t("Offer valid until ", "ההצעה בתוקף עד ")}${w.moment(x.valid_until)}</div>` : null;
const nextStep = (x) => ({ new: t("Look and answer", "לצפייה ולתשובה"), sent: t(`Waiting for ${who(x)}`, `מחכים לתשובה מ${who(x)}`), over: t("Send it again, or let it go", "לשלוח שוב, או לוותר"), papers: t("Complete your papers", "להשלים את המסמכים"), filling: t(`${x.group.min - x.tally.in} more to begin`, x.group.min - x.tally.in === 1 ? "חסר עוד ילד אחד כדי להתחיל" : `חסרים עוד ${x.group.min - x.tally.in} ילדים כדי להתחיל`), confirm: t("Confirm the place and the first day", "לאשר מקום ותאריך ראשון") })[x.stage];

const Top = ({ back }) => html`<header class="top">${back != null ? html`<button class="back" onClick=${() => (history.length > 1 && !back ? history.back() : go(back || "/"))}><${Icon} d="back" />${t("Back", "חזרה")}</button>` : html`<div class="brand"><b>Archyy.</b> <span>Pro</span></div>`}
  ${state.home ? html`<${Face} name=${said(state.home.me, "name")} photo=${state.home.me.photo} onClick=${() => go("/me")} label=${t("My profile", "הפרופיל שלי")} />` : html`<button class="link" onClick=${() => { w.speak(!w.hebrew()); draw(); }}>${t("עברית", "English")}</button>`}</header>`;
const Tabs = ({ on }) => { const n = state.home?.unread ?? 0; return html`<nav class="tabs">${[["/", "home", t("Opportunities", "הזדמנויות")], ["/messages", "chat", t("Messages", "הודעות"), n], ["/schedule", "week", t("Schedule", "לוח שיעורים")]].map(([p, i, words, k]) => html`<button class=${on === p ? "on" : ""} aria-current=${on === p ? "page" : null} onClick=${() => go(p)}><${Icon} d=${i} />${words}${k > 0 && html`<span class="dot">${k}</span>`}</button>`)}</nav>`; };
const Page = ({ back, tab, children, foot }) => { const box = useRef(); useEffect(() => { if (box.current) box.current.scrollTop = 0; }, [state.path]); return html`<${Top} back=${back} /><section class="page" ref=${box}>${children}</section>${foot}${tab && html`<${Tabs} on=${tab} />`}`; };

// ------------------------------------------------------------------------------------------------------------------ the first visit: a personal link, and signing in
/** The invitation in the words the family was shown, bound to the facts of this Circle. Nothing in it names a child. */
function Invitation({ name, x }) {
  const o = x.organizer, a = x.tally, mine = x.own_children ?? 0, others = a.in - mine, kind = x.private;
  if (w.hebrew()) {
    const own_ = mine === 1 ? as(o, "הילד/ה שלה כבר בפנים", "הילד/ה שלו כבר בפנים", "ילד/ה מהמשפחה כבר בפנים") : `${["", "", "שני", "שלושת", "ארבעת"][mine] ?? mine} ${as(o, "ילדיה", "ילדיו", "ילדי המשפחה")} כבר אישרו השתתפות`;
    return html`<p>היי ${own(name)}!</p>
      <p>${own(o.name)}, ${parent(o)} מ${whoFrom(o)}, ${as(o, "פתחה", "פתח", "פתח/ה")} ב${town(x)} קבוצת ${activity(x)} ${kind ? html`<strong>פרטית</strong>` : "פתוחה"} ל${w.children(x.group.max)}. ${own_}${others > 0 ? `, ועוד ${w.children(others)}` : ""}. ${kind ? (a.invited > 0 ? `${w.families(a.invited)} ${a.invited === 1 ? "הוזמנה ועדיין לא אישרה" : "הוזמנו ועדיין לא אישרו"}.` : "") : a.left > 0 ? `עוד ${w.places(a.left)} ${a.left === 1 ? "פתוח" : "פתוחים"} למשפחות מהאזור.` : ""}</p>
      <p>${x.considered ? `${own(o.name)} ${as(o, "שוקלת", "שוקל", "שוקל/ת")} לבחור בך להדרכת הקבוצה. זה יכול להתאים לך?` : "הקבוצה מחפשת מי שידריך אותה. זה יכול להתאים לך?"}</p>
      <p><b>${w.everyDay(x.schedule.weekday)}, ${w.hours(x.schedule.start, x.schedule.minutes)}</b></p>
      <p>${money(x.teaching)} לחודש לילד. כש${w.allChildren(x.group.max)} יירשמו, דמי ההדרכה יסתכמו ב־${money(x.at_full)} לחודש.</p>`;
  }
  const their = as(o, "Her", "His", "The family's");
  return html`<p>Hi ${name}!</p>
    <p>${o.name}, ${parent(o)} from ${whoFrom(o)}, has started a ${kind ? html`<strong>private</strong>` : "public"} ${activity(x).toLowerCase()} Circle in ${town(x)} for ${w.children(x.group.max)}. ${their} ${mine === 1 ? "child is" : `${["", "", "two", "three", "four"][mine] ?? mine} children are`} confirmed${others > 0 ? `, and ${w.children(others)} more` : ""}. ${kind ? (a.invited > 0 ? `${w.Capital(w.families(a.invited))} more ${a.invited === 1 ? "has" : "have"} been invited.` : "") : a.left > 0 ? `${w.Capital(w.places(a.left))} more ${a.left === 1 ? "is" : "are"} open to families nearby.` : ""}</p>
    <p>${x.considered ? `${o.name} is considering you to lead the Circle. Would you be interested?` : "The Circle is looking for somebody to lead it. Would you be interested?"}</p>
    <p><b>${w.everyDay(x.schedule.weekday)} ${w.hours(x.schedule.start, x.schedule.minutes)}</b></p>
    <p>${money(x.teaching)} per child per month. ${money(x.at_full)} a month in teaching fees once ${w.allChildren(x.group.max)} enroll.</p>`;
}
function Landing({ k }) {
  const [x, setX] = useState(null), [e, setE] = useState(null); useEffect(() => { door.look(k).then(setX, setE); }, [k]);
  const open = async () => { keep.set("key", k); if (!state.signed) return go("/enter"); await claim(); };
  if (e) return html`<${Page}><${Wrong} e=${e} /><//>`; if (!x) return html`<${Page}><${Wait} /><//>`;
  if (x.state === "unknown" || x.state === "over") return html`<${Page}><div class="card"><h2>${t("This invitation isn't open any more", "ההזמנה הזאת כבר לא פעילה")}</h2><p>${t("If you have been here before, sign in: whatever waits for you is there.", "אם כבר הייתם כאן, אפשר להיכנס: מה שמחכה לכם נמצא שם.")}</p><button class="btn" onClick=${() => go("/")}>${t("Sign in", "כניסה")}</button></div><//>`;
  return html`<${Page}><div class="card">${x.made_up && html`<${Test} />`}<${Art} k=${x.circle?.key} />
    ${x.circle ? html`<${Invitation} name=${said(x, "name")} x=${x.circle} />` : html`<p>${t(`Hi ${said(x, "name")}! Small groups of children near you are looking for somebody to teach them.`, `היי ${own(said(x, "name"))}! קבוצות קטנות של ילדים באזור מחפשות מי שידריך אותן.`)}</p>`}
    <${Do} go=${open}>${x.circle ? t("View Circle", "לצפייה בקבוצה") : t("Continue", "להמשיך")}<//></div>
    <small class="center">${t("Archyy connects families with instructors for small groups that parents start.", "ארצ׳י מחבר בין משפחות למדריכים, לקבוצות קטנות שהורים פותחים.")}</small><//>`;
}
/** The link's record becomes this account's, and the page it was about opens. */
async function claim() {
  const k = keep.get("key"); if (!k) return go("/"); let to = "/";
  try { const r = await door.call("claim", { key: k }); to = r.invitation ? "/c/" + r.invitation : "/"; keep.set("key", null); } catch (e) { if (e.code === "link_over") { keep.set("key", null); } else { keep.set("key", null); set({ wrong: e, refused: e }); return go("/refused"); } }
  await refresh(); go(to, true);
}
function Enter() {
  const [phone, setPhone] = useState(""), [code, setCode] = useState(null), after = keep.get("key") || keep.get("to");
  const send = async () => { try { await door.sendCode(phone, w.hebrew()); setCode(""); } catch { throw { words: "That number didn't work. Check it and try again.", words_he: "המספר הזה לא עבד. כדאי לבדוק ולנסות שוב." }; } };
  const enter = async () => { try { await door.enterCode(phone, code); } catch { throw { words: "That isn't the code, or it is too old.", words_he: "זה לא הקוד, או שעבר זמנו." }; } set({ signed: true }); start(); if (keep.get("key")) return claim(); await refresh(); const to = keep.get("to"); keep.set("to", null); go(to ?? "/", true); };
  return html`<${Page} back=${after ? "" : null}><h1>${t("Sign in", "כניסה")}</h1><p class="gap">${t("With the number your invitation was sent to. It is the same account as in the Archyy app.", "עם המספר שאליו נשלחה ההזמנה. זה אותו חשבון כמו באפליקציה של ארצ׳י.")}</p>
    <${Field} label=${t("Mobile number", "מספר נייד")}><input type="tel" autocomplete="tel" dir="ltr" value=${phone} onInput=${(e) => { setPhone(e.target.value); setCode(null); }} placeholder="050-000-0000" /><//>
    ${code == null ? html`<${Do} off=${phone.replace(/\D/g, "").length < 9} go=${send}>${t("Send me a code", "לשלוח לי קוד")}<//>` : html`<${Field} label=${t("The code from the message", "הקוד מההודעה")}><input inputmode="numeric" autocomplete="one-time-code" dir="ltr" maxlength="8" value=${code} onInput=${(e) => setCode(e.target.value)} /><//><${Do} off=${code.replace(/\D/g, "").length < 6} go=${enter}>${t("Sign in", "כניסה")}<//><${Do} cls="link" go=${send}>${t("Send another code", "לשלוח קוד חדש")}<//>`}
    <small class="gap">${t("Archyy Pro is open by personal invitation for now.", "הכניסה לארצ׳י פרו היא כרגע בהזמנה אישית.")}</small><//>`;
}
const Refused = () => html`<${Page}><div class="card"><h2>${t("This invitation is for somebody else", "ההזמנה הזאת לא מיועדת לחשבון הזה")}</h2><p>${refusal(state.refused ?? state.wrong)}</p><${Do} cls="btn quiet" go=${leave}>${t("Use another account", "להיכנס עם חשבון אחר")}<//></div><//>`;
const leave = async () => { door.hush(); await door.signOut(); set({ signed: false, home: null, wrong: null }); go("/enter", true); };

// ------------------------------------------------------------------------------------------------------------------ opportunities
function Home({ active }) {
  const h = state.home, all = active ? h.active : h.requests;
  return html`<${Page} tab="/"><div class="cover"><${Art} k=${h.me.key} cls="" /><div><span>${dots(said(h.me, "name"), t("Instructor", "מדריך/ה"), h.me.made_up && t("Test", "בדיקה"))}</span><h1>${named(h.me.key) ?? t("Your Circles", "הקבוצות שלך")}</h1></div></div>
    <h2 class="title">${t("Opportunities", "הזדמנויות")}</h2>
    <div class="modes" role="tablist">${[[false, t("Requests", "פניות"), h.requests.length], [true, t("Active", "פעילות"), h.active.length]].map(([on, words, n]) => html`<button role="tab" aria-selected=${on === active} class=${on === active ? "on" : ""} onClick=${() => go(on ? "/active" : "/", true)}>${words}${n > 0 ? ` · ${n}` : ""}</button>`)}</div>
    ${!h.me.ready && !active && h.requests.length > 0 && html`<button class="card pink" onClick=${() => go("/me")}><b>${t("Tell families about yourself", "כמה מילים עליך למשפחות")}</b><small>${t("Three short answers. They go with every offer you send.", "שלוש תשובות קצרות. הן מצורפות לכל הצעה שתישלח.")}</small></button>`}
    ${all.map((x) => active ? html`<${ActiveCard} x=${x} />` : html`<${RequestCard} x=${x} />`)}
    ${!all.length && html`<div class="card center"><p>${active ? t("Groups that have begun appear here.", "קבוצות שהתחילו יופיעו כאן.") : t("No open requests now. A new one appears here by itself.", "אין פניות פתוחות כרגע. פנייה חדשה תופיע כאן מעצמה.")}</p></div>`}<//>`;
}
/** The name of the instructor's own activity, as some Circle of theirs calls it. */
const named = (key) => { const x = [...(state.home?.requests ?? []), ...(state.home?.active ?? [])].find((c) => c.key === key); return x ? activity(x) : null; };
const RequestCard = ({ x }) => html`<button class="card" onClick=${() => go("/c/" + x.invitation)}>
  <div class="row"><h2>${town(x)} · ${who(x)}</h2>${x.stage === "new" ? x.unread > 0 && html`<span class="dot">${x.unread}</span>` : html`<${Tag} s=${x.stage} />`}</div>
  <div><b>${activity(x)}</b> · ${w.slot(x.schedule)}</div><small>${dots(w.grades(x.grades), x.private ? t("Private", "פרטית") : t("Open to the area", "פתוחה לאזור"), x.organizer.made_up && t("Test", "בדיקה"))}</small>
  <${Bar} x=${x.tally} /><div class="row"><small>${progress(x.tally)}</small><b class="sure">${money(x.at_full)} ${t("a month", "לחודש")}</b></div>
  <small>${t(`${money(x.teaching)} per child for teaching. Starts with ${x.group.min}, that is the sum with ${x.group.max}.`, `${money(x.teaching)} הדרכה לילד. מתחילים עם ${x.group.min}, והסכום הוא כש־${x.group.max} נרשמו.`)}</small><${Due} x=${x} /><div class="next">${nextStep(x)}</div></button>`;
const ActiveCard = ({ x }) => html`<div class="card"><button onClick=${() => go("/c/" + x.invitation)} style="width:100%"><h2>${town(x)} · ${who(x)}</h2><div><b>${activity(x)}</b> · ${w.slot(x.schedule)}</div><small>${dots(w.nChildren(x.tally.in), w.grades(x.grades), x.organizer.made_up && t("Test", "בדיקה"))}</small>${x.next && html`<div class="due">${t("Next lesson: ", "השיעור הבא: ")}${w.moment(x.next)}</div>`}</button>
  <div class="row"><button class="link" onClick=${() => go("/talk/" + x.talk)}>${t(`Message ${who(x)}`, `הודעה ל${who(x)}`)}${x.unread > 0 && html` <span class="dot">${x.unread}</span>`}</button><button class="aside" onClick=${() => go("/room/" + x.circle)}>${t("Circle chat", "הצ׳אט של הקבוצה")}</button></div></div>`;

// ------------------------------------------------------------------------------------------------------------------ one opportunity
function Circle({ id }) {
  const { r: x, e } = useAsk("pro_circle", { invitation: id }); if (e) return html`<${Page} back="/"><${Wrong} e=${e} /><//>`; if (!x) return html`<${Page} back="/"><${Wait} /><//>`;
  if (x.stage === "active") return html`<${Running} x=${x} />`;
  const o = x.organizer, open = !["passed", "closed"].includes(x.stage), first = x.stage === "new", terms = (x.offer ?? x.opening).terms, chat = html`<button class="btn quiet" onClick=${() => go("/talk/" + x.talk)}>${t(`Chat with ${who(x)}`, `שיחה עם ${who(x)}`)}</button>`;
  const pass = (words) => html`<${Do} cls="link soft" sure=${{ q: first ? t("Pass on this Circle?", "לוותר על הקבוצה הזאת?") : t("Take your offer back?", "לבטל את ההצעה?"), small: t(`${who(x)} is told once, politely. You get no reminders about it.`, `${who(x)} ${as(x.organizer, "תקבל", "יקבל", "יקבל/תקבל")} הודעה אחת, בנימוס. לא יישלחו אליך תזכורות.`), yes: first ? t("Pass", "לוותר") : t("Take it back", "לבטל את ההצעה") }} go=${async () => { await act("pro_pass", { invitation: id }); go("/", true); }}>${words}<//>`;
  return html`<${Page} back="/"><${Art} k=${x.key} />
    <div class="row gap"><${Tag} s=${x.stage} />${first && html`<span class="tag ${x.private ? "wait" : ""}">${x.private ? t("Private · by invitation", "פרטית · בהזמנה בלבד") : t("Open to families nearby", "פתוחה למשפחות באזור")}</span>`}<small>${o.made_up && t("Test", "בדיקה")}</small></div>
    <h1 class="gap">${activity(x)}</h1><p>${t(`${who(x)}, ${parent(o)} from ${whoFrom(o)}`, `${who(x)}, ${parent(o)} מ${whoFrom(o)}`)}${x.considered ? t(", is considering you.", `, ${as(o, "שוקלת", "שוקל", "שוקל/ת")} לבחור בך.`) : ""}</p>
    <div class="card"><${Line} a=${t("Where", "איפה")} b=${own(said(x, "area") === said(x, "town") ? said(x, "town") : `${said(x, "area")}, ${said(x, "town")}`)} /><${Line} a=${t("When", "מתי")} b=${w.slot(terms.schedule)} /><${Line} a=${t("Children", "ילדים")} b=${dots(w.grades(x.grades), t(`${terms.group.min} to ${terms.group.max}`, `${terms.group.min} עד ${terms.group.max}`))} />
      <${Bar} x=${x.tally} /><small>${progress(x.tally)}${x.tally.invited > 0 ? " · " + t(`${w.families(x.tally.invited)} invited`, `${w.families(x.tally.invited)} ${x.tally.invited === 1 ? "הוזמנה" : "הוזמנו"}`) : ""}${x.enroll_by ? t(` · open until ${w.date(x.enroll_by)}`, ` · ההרשמה עד ${w.date(x.enroll_by)}`) : ""}</small></div>
    <${Money} terms=${terms} mine=${!!x.offer} />
    <${Due} x=${x} />${["new", "sent", "over", "papers", "filling"].includes(x.stage) && html`<${Heard} x=${x} id=${id} />`}
    ${x.stage === "papers" && html`<${Papers} papers=${x.papers} about=${{ invitation: x.invitation }} />`}
    ${x.stage === "filling" && html`<div class="card"><b>${nextStep(x)}</b><p>${t("You are told once when enough are in. Then you confirm the place and the first day, and it goes into everybody's calendar.", "תישלח אליך הודעה אחת כשיהיו מספיק. אז מאשרים מקום ותאריך ראשון, והשיעור נכנס ליומן של כולם.")}</p></div>`}
    ${x.stage === "confirm" && html`<button class="btn" onClick=${() => go(`/c/${id}/final`)}>${t("Confirm the place and the first day", "לאשר מקום ותאריך ראשון")}</button>`}
    ${first && html`<button class="btn" onClick=${() => go(`/c/${id}/offer`)}>${t("Accept terms", "התנאים מתאימים לי")}</button><button class="btn quiet" onClick=${() => go(`/c/${id}/adjust`)}>${t("Adjust terms", "להציע תנאים אחרים")}</button>`}
    ${["sent", "over", "papers", "filling"].includes(x.stage) && html`<button class="btn ${x.stage === "over" ? "" : "quiet"}" onClick=${() => go(`/c/${id}/adjust`)}>${x.stage === "over" ? t("Send the offer again", "לשלוח את ההצעה שוב") : t("Change the offer", "לשנות את ההצעה")}</button>`}
    ${open && chat}
    <div class="row gap">${["sent", "filling", "papers", "confirm"].includes(x.stage) ? html`<${Do} cls="link" go=${() => act("pro_extend", { invitation: id, base: x.base, days: 7 })}>${t("Seven days longer", "להאריך בשבעה ימים")}<//>` : html`<span />`}${open && pass(first ? t("Pass", "לא מתאים לי") : t("Take the offer back", "לבטל את ההצעה"))}</div>
    ${!open && html`<div class="card"><p>${x.stage === "passed" ? t("You passed on this one.", "ויתרת על הקבוצה הזאת.") : t("This Circle has found somebody, or didn't come together. Thank you for looking at it.", "הקבוצה מצאה מי שידריך אותה, או שלא יצאה לדרך. תודה שהקדשת לה זמן.")}</p></div>${x.talk && chat}`}<//>`;
}
/** What the instructor has just written about another day, hour or price, as Archyy understood it: a form to look at, and nothing by itself. */
const heardWords = (h) => dots(h.weekday && w.day(h.weekday), h.start && own(h.start), h.minutes && t(`${h.minutes} minutes`, `${h.minutes} דקות`), h.teaching && t(`${money(h.teaching)} per child`, `${money(h.teaching)} לילד`));
const Heard = ({ x, id }) => x.heard ? html`<div class="card pink"><b>${t("Put this into your offer?", "להכניס את זה להצעה?")}</b><p>${t("From your message: ", "מההודעה שלך: ")}${heardWords(x.heard)}</p><small>${t(`${who(x)} can only say yes to an offer, not to a message.`, `${who(x)} ${as(x.organizer, "יכולה", "יכול", "יכול/ה")} לאשר רק הצעה, לא הודעה.`)}</small><button class="btn quiet" onClick=${() => go(`/c/${id}/adjust`)}>${t("Look at the changed offer", "לראות את ההצעה המעודכנת")}</button></div>` : null;
/** What a month brings and what a family pays, at the smallest group and at the full one. */
function Money({ terms, mine }) {
  const p = terms.price, g = terms.group, shared = (p.rent ?? 0) + (p.supplies ?? 0), child = (n) => p.teaching + (p.each ?? 0) + Math.ceil(shared / n);
  return html`<div class="card"><${Line} a=${t("Teaching, per child a month", "הדרכה, לילד לחודש")} b=${money(p.teaching)} />${mine ? html`<${Line} a=${t("Place and materials, together", "מקום וחומרים, ביחד")} b=${money(shared)} />${p.each > 0 && html`<${Line} a=${t("Materials for each child", "חומרים לכל ילד")} b=${money(p.each)} />`}<${Line} a=${t(`A family pays, with ${g.max} children`, `משפחה משלמת, עם ${g.max} ילדים`)} b=${money(child(g.max))} />${g.min < g.max && html`<${Line} a=${t(`and at most, with ${g.min}`, `ולכל היותר, עם ${g.min}`)} b=${money(child(g.min))} />`}` : html`<${Line} a=${t("Place and materials", "מקום וחומרים")} b=${t("as you offer it", "לפי ההצעה שלך")} />`}
    <${Line} a=${t(`Your teaching fees, with ${g.max}`, `דמי ההדרכה שלך, עם ${g.max}`)} b=${html`<span class="sum">${money(p.teaching * g.max)}</span>`} />${g.min < g.max && html`<${Line} a=${t(`with ${g.min}`, `עם ${g.min}`)} b=${money(p.teaching * g.min)} />`}
    <small>${t("Families pay you directly, each month before its first lesson. Archyy takes nothing.", "המשפחות משלמות לך ישירות, בכל חודש לפני השיעור הראשון. ארצ׳י לא לוקח כלום.")} ${terms.trial?.free === false ? "" : t("The first lesson is free for the children.", "השיעור הראשון בחינם לילדים.")}</small></div>`;
}

/** The offer: the parent's terms, or changed ones, with what only the instructor can say. Nothing is filled in for them. */
function Offer({ id, adjust }) {
  const { r: x, e } = useAsk("pro_circle", { invitation: id }), [f, setF] = useState(null);
  const h = adjust && x?.heard;
  useEffect(() => { if (x && !f) { const s = (x.offer ?? x.opening).terms, mine = !!x.offer; setF({ weekday: h?.weekday ?? s.schedule.weekday, start: h?.start ?? (h?.weekday ? "" : s.schedule.start), minutes: h?.minutes ?? s.schedule.minutes, min: s.group.min, max: s.group.max, teaching: h?.teaching ?? s.price.teaching, rent: mine ? s.price.rent ?? 0 : null, supplies: mine ? s.price.supplies ?? 0 : null, each: s.price.each ?? 0, arranges: mine, free: s.trial?.free !== false, cover: mine, trial: s.trial?.agorot ?? null, days: x.offer?.days ?? 7, note: "" }); } }, [x]);
  if (e) return html`<${Page} back=${"/c/" + id}><${Wrong} e=${e} /><//>`; if (!x || !f) return html`<${Page} back=${"/c/" + id}><${Wait} /><//>`;
  if (x.me.agree) return html`<${Agree} next=${t("Continue to the offer", "להמשיך להצעה")} />`;
  if (!x.me.ready) return html`<${Me} first=${() => draw()} name=${who(x)} />`;
  const put = (k) => (v) => setF((old) => ({ ...old, [k]: v })), shared = (f.rent ?? 0) + (f.supplies ?? 0), child = (n) => f.teaching + (f.each ?? 0) + Math.ceil(shared / n), num = (k, from, to) => html`<select value=${f[k]} onChange=${(ev) => put(k)(Number(ev.target.value))}>${Array.from({ length: to - from + 1 }, (_, i) => html`<option value=${i + from}>${i + from}</option>`)}</select>`;
  const terms = () => ({ weekday: f.weekday, start: f.start, minutes: f.minutes, min: f.min, max: f.max, teaching: f.teaching, rent: f.rent ?? 0, supplies: f.supplies ?? 0, ...(f.each ? { each: f.each } : {}), trial: f.free ? { free: true } : { free: false, agorot: f.trial ?? 0 }, arranges: true });
  const missing = [!f.start && t("the hour it begins", "שעת ההתחלה"), !(f.teaching > 0) && t("the teaching fee", "דמי ההדרכה"), f.rent == null && t("what the place costs", "עלות המקום"), f.supplies == null && t("what the materials cost", "עלות החומרים"), !f.arranges && t("that you arrange the place", "האישור על המקום והציוד"), f.free ? !f.cover && t("that the first lesson is free", "האישור על השיעור הראשון") : !(f.trial > 0) && t("the price of the first lesson", "מחיר השיעור הראשון"), f.min > f.max && t("a group that fits", "גודל קבוצה מתאים")].filter(Boolean);
  return html`<${Page} back=${"/c/" + id}><h1>${adjust ? t("Your terms", "התנאים שלך") : t("Place and price", "מקום ומחיר")}</h1><small>${dots(activity(x), said(x, "town"), x.organizer.name)}</small>
    ${h && html`<div class="card pink"><b>${t("Filled in from your message: ", "מילאנו לפי ההודעה שלך: ")}${heardWords(h)}</b><small>${h.weekday && !h.start ? t("Which hour suits you on that day? ", "איזו שעה מתאימה לך באותו יום? ") : ""}${t("Nothing is sent until you send it.", "שום דבר לא נשלח עד ששולחים.")}</small></div>`}
    ${adjust ? html`<div class="card"><div class="two"><${Field} label=${t("Day", "יום")}><select value=${f.weekday} onChange=${(ev) => put("weekday")(Number(ev.target.value))}>${w.week.filter((d) => d !== 6).map((d) => html`<option value=${d}>${w.day(d)}</option>`)}</select><//><${Field} label=${t("Starts", "מתחיל ב־")}><input type="time" value=${f.start} onInput=${(ev) => put("start")(ev.target.value)} /><//></div>
        <div class="two"><${Field} label=${t("Minutes", "דקות")}><select value=${f.minutes} onChange=${(ev) => put("minutes")(Number(ev.target.value))}>${[45, 60, 75, 90, 120].map((m) => html`<option value=${m}>${m}</option>`)}</select><//><${Field} label=${t("Starts with", "מתחילים עם")}>${num("min", 2, f.max)}<//><${Field} label=${t("At most", "לכל היותר")}>${num("max", 2, 12)}<//></div>
        <${Field} label=${t("Teaching, per child a month (₪)", "הדרכה, לילד לחודש (₪)")}><${Shekels} value=${f.teaching} set=${put("teaching")} /><//></div>` : html`<div class="card"><${Line} a=${t("When", "מתי")} b=${w.slot(f)} /><${Line} a=${t("Children", "ילדים")} b=${t(`${f.min} to ${f.max}`, `${f.min} עד ${f.max}`)} /><${Line} a=${t("Teaching, per child a month", "הדרכה, לילד לחודש")} b=${money(f.teaching)} /></div>`}
    <h2 class="title">${t("What comes on top", "מה מתווסף")}</h2><small>${t("For the whole group, each month. The families share it. Write 0 if it costs nothing.", "לכל הקבוצה, בכל חודש. המשפחות מתחלקות בזה. אם אין עלות, כותבים 0.")}</small>
    <div class="two"><${Field} label=${t("The place (₪ a month)", "המקום (₪ לחודש)")}><${Shekels} value=${f.rent} set=${put("rent")} hint=${t("e.g. 300", "למשל 300")} /><//><${Field} label=${t("Materials (₪ a month)", "חומרים (₪ לחודש)")}><${Shekels} value=${f.supplies} set=${put("supplies")} hint=${t("e.g. 120", "למשל 120")} /><//></div>
    <${Check} on=${f.arranges} set=${put("arranges")}>${t("I arrange a suitable place, and the equipment and materials.", "אני דואג/ת למקום מתאים, לציוד ולחומרים.")}<//>
    <h2 class="title">${t("The first lesson", "השיעור הראשון")}</h2>
    <div class="chips"><button class="chip ${f.free ? "on" : ""}" onClick=${() => put("free")(true)}>${t("Free for the children", "בחינם לילדים")}</button><button class="chip ${f.free ? "" : "on"}" onClick=${() => put("free")(false)}>${t("It costs something", "בתשלום")}</button></div>
    ${f.free ? html`<${Check} on=${f.cover} set=${put("cover")}>${t("I agree: no family pays for it, and I cover the place that day.", "מוסכם עליי: אף משפחה לא משלמת עליו, ועלות המקום באותו יום עליי.")}<//>` : html`<${Field} label=${t("For each child, once (₪)", "לכל ילד, פעם אחת (₪)")}><${Shekels} value=${f.trial} set=${put("trial")} /><//>`}
    <div class="card"><${Line} a=${t(`A family pays a month, with ${f.max}`, `משפחה משלמת לחודש, עם ${f.max}`)} b=${money(child(f.max))} />${f.min < f.max && html`<${Line} a=${t(`at most, with ${f.min}`, `לכל היותר, עם ${f.min}`)} b=${money(child(f.min))} />`}<${Line} a=${t(`Your teaching fees, with ${f.max}`, `דמי ההדרכה שלך, עם ${f.max}`)} b=${html`<span class="sum">${money(f.teaching * f.max)}</span>`} /></div>
    <${Field} label=${t("The offer holds for", "ההצעה בתוקף למשך")}><select value=${f.days} onChange=${(ev) => put("days")(Number(ev.target.value))}>${[...new Set([1, 3, 5, 7, 10, 14, 21, 30, f.days])].sort((a, b) => a - b).map((d) => html`<option value=${d}>${w.daysLong(d)}</option>`)}</select><//>
    <${Field} label=${t(`A few words to ${who(x)}`, `כמה מילים ל${who(x)}`)}><textarea dir="auto" maxlength="300" placeholder=${t("Optional", "לא חובה")} value=${f.note} onInput=${(ev) => put("note")(ev.target.value)} /><//>
    <${Do} off=${missing.length > 0} go=${async () => { await act("pro_offer", { invitation: id, base: x.base, terms: terms(), valid_days: f.days, ...(f.note.trim() ? { note: f.note.trim() } : {}) }); go("/c/" + id, true); }}>${t(`Send it to ${who(x)}`, `לשלוח ל${who(x)}`)}<//>
    ${missing.length > 0 && html`<small class="gap">${t("Still missing: ", "עוד חסר: ")}${w.list(missing)}.</small>`}
    <small class="gap">${t(`It counts once at least ${f.min} children are in. Any change of terms needs everybody's new yes.`, `ההצעה מחייבת אחרי שלפחות ${f.min} ילדים בפנים. כל שינוי בתנאים דורש אישור חדש מכולם.`)}</small><//>`;
}

/** The last word before a group begins: where, and on which day. */
function Final({ id }) {
  const { r: x, e } = useAsk("pro_circle", { invitation: id }), [f, setF] = useState({ venue: null, name: "", address: "", access: "", on: null, free: false, fits: false });
  if (e) return html`<${Page} back=${"/c/" + id}><${Wrong} e=${e} /><//>`; if (!x) return html`<${Page} back=${"/c/" + id}><${Wait} /><//>`; if (x.stage === "active") { go("/c/" + id, true); return null; }
  const s = x.offer.terms.schedule, today = w.dayOf(x.now), days = []; for (let d = w.shift(today, 1); days.length < 4; d = w.shift(d, 1)) if (w.isoDay(d) === s.weekday) days.push(d);
  const put = (k) => (v) => setF((old) => ({ ...old, [k]: v })), old = x.places ?? [], fresh = f.venue == null, on = f.on ?? null;
  return html`<${Page} back=${"/c/" + id}><h1>${t("Everything is ready", "הכול מוכן")}</h1><p>${t(`${x.tally.in} children are in. Name the place and the first day, and it stands in everybody's calendar.`, `${x.tally.in} ילדים בפנים. קובעים מקום ותאריך ראשון, והשיעור נכנס ליומן של כולם.`)}</p>
    <h2 class="title">${t("The first lesson", "השיעור הראשון")}</h2><small>${w.slot(s)}</small><div class="chips">${days.map((d) => html`<button class="chip ${on === d ? "on" : ""}" onClick=${() => put("on")(d)}>${w.dayMonth(w.noon(d))}</button>`)}</div>
    <h2 class="title">${t("The place", "המקום")}</h2>${old.length > 0 && html`<div class="chips">${old.map((p) => html`<button class="chip ${f.venue === p.venue ? "on" : ""}" onClick=${() => put("venue")(p.venue)}>${own(p.name)}</button>`)}<button class="chip ${fresh ? "on" : ""}" onClick=${() => put("venue")(null)}>${t("Another place", "מקום אחר")}</button></div>`}
    ${fresh && html`<${Field} label=${t("Its name", "שם המקום")}><input maxlength="80" value=${f.name} onInput=${(ev) => put("name")(ev.target.value)} /><//><${Field} label=${t(`Address in ${town(x)}`, `כתובת ב${town(x)}`)}><input maxlength="120" value=${f.address} onInput=${(ev) => put("address")(ev.target.value)} /><//><${Field} label=${t("How to get in", "איך נכנסים")}><input maxlength="200" placeholder=${t("Optional: floor, gate, lift", "לא חובה: קומה, שער, מעלית")} value=${f.access} onInput=${(ev) => put("access")(ev.target.value)} /><//>`}
    <${Check} on=${f.fits} set=${put("fits")}>${t("I have the place for these hours, and it is suitable and safe for children of these grades.", "המקום שמור לשעות האלה, והוא מתאים ובטוח לילדים בכיתות האלה.")}<//>
    <${Check} on=${f.free} set=${put("free")}>${t("I am free then, and the terms still hold.", "אני פנוי/ה בזמן הזה, והתנאים עומדים בעינם.")}<//>
    <${Do} off=${!on || !f.free || !f.fits || (fresh && (f.name.trim().length < 2 || f.address.trim().length < 3))} go=${async () => { await act("pro_final", { invitation: id, hash: x.hash, first_on: on, free: true, place: { ...(fresh ? { name: f.name.trim(), address: f.address.trim(), ...(f.access.trim() ? { access: f.access.trim() } : {}) } : { venue: f.venue }), suitable: true } }); go("/c/" + id, true); }}>${t("Confirm, and let it begin", "לאשר ולהתחיל")}<//><//>`;
}

// ------------------------------------------------------------------------------------------------------------------ a group that runs
function Running({ x }) {
  const c = x.circle, id = x.invitation, now = Date.parse(x.now), ahead = x.lessons.filter((l) => Date.parse(l.ends_at) > now), past = x.lessons.filter((l) => Date.parse(l.ends_at) <= now).reverse(), [all, setAll] = useState(false), kids = Object.fromEntries((x.children ?? []).map((k) => [k.id, k]));
  return html`<${Page} back="/active"><div class="cover"><${Art} k=${x.key} cls="" /><div><span>${dots(said(x, "town"), x.organizer.name, x.organizer.made_up && t("Test", "בדיקה"))}</span><h1>${activity(x)}</h1></div></div>
    <p class="gap"><b>${w.slot(x.terms.schedule)}</b></p>${x.place && html`<small>${dots(x.place.name, x.place.address, x.place.access)}</small>`}
    <div class="pair"><button class="btn" onClick=${() => go("/room/" + c)}>${t("Circle chat", "הצ׳אט של הקבוצה")}</button><button class="btn quiet" onClick=${() => go("/talk/" + x.talk)}>${t(`Message ${who(x)}`, `הודעה ל${who(x)}`)}</button></div>
    ${x.change && html`<${Change} x=${x} />`}
    ${x.asks_fewer != null && html`<div class="card pink"><b>${t(`${x.asks_fewer} children go on. You agreed to teach from ${x.group.min}.`, `${x.asks_fewer} ילדים ממשיכים. סוכם להתחיל מ־${x.group.min}.`)}</b><p>${t("Would you go on with fewer? The price each family agreed to doesn't change.", "אפשר להמשיך עם פחות? המחיר שכל משפחה אישרה לא משתנה.")}</p><${Do} go=${() => act("goes_on", { circle: c, yes: true, children: x.asks_fewer })}>${t("Yes, we go on", "כן, ממשיכים")}<//><${Do} cls="btn quiet" go=${() => act("goes_on", { circle: c, yes: false, children: x.asks_fewer })}>${t(`No, only with ${x.group.min}`, `לא, רק עם ${x.group.min}`)}<//></div>`}
    <h2 class="title">${t("Lessons", "שיעורים")}</h2>${ahead.slice(0, all ? 99 : 4).map((l) => html`<${Lesson} l=${l} x=${x} kids=${kids} now=${now} />`)}${!ahead.length && html`<small>${t("The next lessons appear once the families have said that they go on.", "השיעורים הבאים יופיעו אחרי שהמשפחות יאשרו שהן ממשיכות.")}</small>`}
    ${past.slice(0, all ? 99 : 1).map((l) => html`<${Lesson} l=${l} x=${x} kids=${kids} now=${now} />`)}${(ahead.length > 4 || past.length > 1) && html`<button class="link" onClick=${() => setAll(!all)}>${all ? t("Fewer", "פחות") : t("All lessons", "כל השיעורים")}</button>`}
    <h2 class="title">${t(`${x.tally.in} children`, `${x.tally.in} ילדים`)}</h2><div class="card">${(x.children ?? []).map((k) => html`<${Line} a=${html`<b style="color:var(--ink)">${own(k.first_name)}</b> ${w.grade(k.grade)}`} b=${k.call ? html`<a href=${"tel:" + k.call.phone.replace(/[^\d+]/g, "")}>${t("Call ", "להתקשר ל")}${own(k.call.name)}</a>` : ""} />`)}<small>${t("Only for teaching this group. A number stands here only where the family gave it to you for emergencies.", "רק לצורך ההדרכה של הקבוצה. מספר מופיע רק אם המשפחה נתנה אותו לשעת חירום.")}</small></div>
    <${Money} terms=${x.terms} mine=${true} />
    ${(x.questions ?? []).length > 0 && html`<h2 class="title">${t("Private questions", "שאלות פרטיות")}</h2>${x.questions.map((q) => html`<button class="thread" onClick=${() => go(`/private/${c}/${q.household}`)}><${Face} name=${q.with} /><span class="words"><b>${parentOf(q.with)}</b></span>${q.unread > 0 && html`<span class="dot">${q.unread}</span>`}</button>`)}`}
    <${History} list=${x.history} />
    <div class="gap">${!x.change && html`<button class="link" onClick=${() => propose(x)}>${t("Propose a change of terms", "להציע שינוי בתנאים")}</button>`}</div><button class="link red" onClick=${() => stepDown(x)}>${t("I can't go on teaching this group", "אי אפשר לי להמשיך עם הקבוצה")}</button><//>`;
}
const parentOf = (s) => own(s.replace(/, a parent$/, "")) + t(", a parent", ", הורה");
function Lesson({ l, x, kids, now }) {
  const off = l.state === "cancelled", over = Date.parse(l.starts_at) <= now, may = !off && over, names = (l.away ?? []).map((a) => own(kids[a.child]?.first_name ?? "")).filter(Boolean);
  return html`<div class="card"><div class="row"><b style=${off ? "text-decoration:line-through" : ""}>${w.moment(l.starts_at)}</b>${off ? html`<span class="tag off">${t("No lesson", "אין שיעור")}</span>` : l.kind === "trial" ? html`<span class="tag">${t("First lesson", "שיעור ראשון")}</span>` : null}</div>
    ${names.length > 0 && html`<small>${t(`Not coming: ${w.list(names)}`, `לא מגיעים: ${w.list(names)}`)}</small>`}
    ${l.move && html`<div class="due">${l.move.starts_at ? t(`Another time is proposed: ${w.moment(l.move.starts_at)}`, `הוצע מועד אחר: ${w.moment(l.move.starts_at)}`) : t("It is proposed that there is no lesson", "הוצע שלא יהיה שיעור")}</div>${l.move.words && html`<small>“${l.move.words}”</small>`}<div class="row">${l.move.by === "organizer" ? html`<${Do} cls="link" go=${() => act("lesson_answer", { move: l.move.id, yes: true })}>${t("Yes", "לאשר")}<//><${Do} cls="link soft" go=${() => act("lesson_answer", { move: l.move.id, yes: false })}>${t("Leave it as it is", "להשאיר כמו שזה")}<//>` : html`<small>${t(`Waiting for ${who(x)}`, `מחכים לתשובה מ${who(x)}`)}</small><${Do} cls="link soft" go=${() => act("lesson_answer", { move: l.move.id, yes: false })}>${t("Take it back", "לבטל את ההצעה")}<//>`}</div>`}
    ${may ? html`<button class="link" onClick=${() => attendance(l, x)}>${Object.keys(l.came ?? {}).length ? t(`${Object.values(l.came).filter(Boolean).length} of ${x.children.length} were there`, `${Object.values(l.came).filter(Boolean).length} מתוך ${x.children.length} הגיעו`) : t("Who came?", "מי הגיע?")}</button>` : !off && !l.move && html`<button class="link" onClick=${() => another(l, x)}>${t("Another time, or no lesson", "מועד אחר, או בלי שיעור")}</button>`}</div>`;
}
const attendance = (l, x) => { const Mark = () => { const [came, setCame] = useState({ ...l.came }), [e, setE] = useState(null); const mark = async (k, v) => { const was = came; setCame({ ...came, [k]: v }); setE(null); try { await door.call("came", { meeting: l.meeting, child: k, came: v }); news(); } catch (z) { setCame(was); setE(z); } }; return html`<small>${w.moment(l.starts_at)}</small>${x.children.map((k) => html`<${Check} on=${came[k.id] === true} set=${(v) => mark(k.id, v)}>${own(k.first_name)}<//>`)}<${Wrong} e=${e} /><small class="gap">${t("Only you and each child's own family see this.", "רק את/ה והמשפחה של כל ילד רואים את זה.")}</small>`; }; sheet(t("Who came?", "מי הגיע?"), html`<${Mark} />`); };
/** Another day and hour: only what is free for the instructor can be chosen. A holiday or an absence leaves the lesson out once the parent agrees. */
const another = (l, x) => {
  const Move = () => {
    const [on, setOn] = useState(w.shift(w.dayOf(l.starts_at), 1)), [free, setFree] = useState(null), [at, setAt] = useState(null), [words, setWords] = useState(""), [every, setEvery] = useState(false), near = (h) => Math.abs(w.minutesOf(h) - w.minutesOf(w.hour(l.starts_at))) <= 150, said_ = words.trim() ? { words: words.trim() } : {};
    useEffect(() => { let live = true; setFree(null); setAt(null); door.call("free_hours", { meeting: l.meeting, on }).then((r) => live && setFree(r.hours), () => live && setFree([])); return () => { live = false; }; }, [on]);
    const send = async (more) => { await act("lesson_move", { meeting: l.meeting, was: l.starts_at, ...more, ...said_ }); closeSheet(); };
    return html`<small>${t(`Instead of ${w.moment(l.starts_at)}. It moves once ${who(x)} says yes.`, `במקום ${w.moment(l.starts_at)}. השיעור זז רק אחרי אישור של ${who(x)}.`)}</small><${Field} label=${t("Day", "יום")}><input type="date" min=${w.dayOf(Date.now())} value=${on} onInput=${(e) => e.target.value && setOn(e.target.value)} /><//>
      <div class="chips">${free == null ? html`<div class="spin" />` : free.length ? html`${free.filter((h) => every || near(h) || !free.some(near)).map((h) => html`<button class="chip ${at === h ? "on" : ""}" onClick=${() => setAt(h)}>${h}</button>`)}${!every && free.some((h) => !near(h)) && free.some(near) && html`<button class="link" onClick=${() => setEvery(true)}>${t("Other hours", "שעות נוספות")}</button>`}` : html`<small>${t("Nothing is free on that day.", "אין שעה פנויה ביום הזה.")}</small>`}</div>
      <${Field} label=${t("A few words", "כמה מילים")}><textarea dir="auto" maxlength="300" value=${words} onInput=${(e) => setWords(e.target.value)} placeholder=${t("Optional", "לא חובה")} /><//><${Do} off=${!at} go=${() => send({ to: w.instant(on, at) })}>${t("Propose this time", "להציע את המועד הזה")}<//>
      ${l.kind !== "trial" && html`<div class="pair"><${Do} cls="btn quiet" go=${() => send({ why: "holiday" })}>${t("Holiday, no lesson", "חג, אין שיעור")}<//><${Do} cls="btn quiet" go=${() => send({ why: "absence" })}>${t("I can't come", "אי אפשר לי להגיע")}<//></div>`}`;
  };
  sheet(t("Another time", "מועד אחר"), html`<${Move} />`);
};
/** What would be different, one line for each: as it is, and as it would be. */
function differences(x) {
  const was = x.terms, now_ = x.change.terms, d = new Set(x.change.differs ?? []), sum = (n) => (n == null ? "–" : money(n)), out = [];
  if (["weekday", "start", "minutes"].some((k) => d.has(k))) out.push([t("When", "מתי"), w.slot(was.schedule), w.slot(now_.schedule)]);
  for (const [k, words] of [["teaching", t("Teaching, per child", "הדרכה, לילד")], ["rent", t("The place", "המקום")], ["supplies", t("Materials", "חומרים")], ["each", t("Materials for each child", "חומרים לכל ילד")]]) if (d.has(k)) out.push([words, sum(was.price[k] ?? 0), sum(now_.price[k] ?? 0)]);
  if (d.has("min") || d.has("max")) out.push([t("Children", "ילדים"), own(`${was.group.min}–${was.group.max}`), own(`${now_.group.min}–${now_.group.max}`)]);
  if (x.change.place) out.push([t("The place", "המקום"), own(was.place?.venue ?? ""), own(x.change.place)]);
  return out;
}
const Change = ({ x }) => { const c = x.change, mine = c.by === "instructor", open = c.state === "proposed"; return html`<div class="card pink"><b>${mine ? t("You proposed a change", "הצעת שינוי") : t(`${who(x)} asks for a change`, `${who(x)} ${as(x.organizer, "מבקשת", "מבקש", "מבקש/ת")} שינוי`)}</b>${c.words && html`<p dir="auto">${c.words}</p>`}
  ${differences(x).map(([what, was, would]) => html`<${Line} a=${what} b=${html`<s>${was}</s> ${would}`} />`)}
  <small>${open ? (mine ? t(`Waiting for ${who(x)}, and then for the families.`, `מחכים לתשובה מ${who(x)}, ואז לתשובה של המשפחות.`) : t("After you the families answer.", "אחרי התשובה שלך המשפחות עונות.")) : t("The families are answering now.", "עכשיו המשפחות עונות.")} ${t("Nothing changes unless everybody agrees.", "שום דבר לא משתנה עד שכולם מסכימים.")}${c.answer_by ? t(` Until ${w.moment(c.answer_by)}.`, ` עד ${w.moment(c.answer_by)}.`) : ""}</small>
  ${mine ? html`<${Do} cls="link" go=${() => act("change_decide", { change: c.id, yes: false })}>${t("Take it back", "לבטל את ההצעה")}<//>` : open && html`<${Do} go=${() => act("change_decide", { change: c.id, yes: true, hash: c.hash })}>${t("Agree", "להסכים")}<//><${Do} cls="btn quiet" go=${() => act("change_decide", { change: c.id, yes: false })}>${t("Leave it as it is", "להשאיר כמו שזה")}<//>`}</div>`; };
/** What has happened in this group, in a word each. */
const happened = { active: ["The group began", "הקבוצה התחילה"], "moved a lesson": ["A lesson moved", "שיעור עבר למועד אחר"], "a lesson falls out": ["A lesson was cancelled", "שיעור בוטל"], "the month is on": ["The month was confirmed", "החודש אושר"], "the month is over; the families are asked for the next": ["The month ended; the families were asked about the next", "החודש הסתיים, והמשפחות נשאלו על הבא"], "a family joined": ["A family joined", "משפחה הצטרפה"], "a family left": ["A family left", "משפחה עזבה"], "a change took effect": ["A change took effect", "שינוי נכנס לתוקף"] };
const History = ({ list }) => list?.length > 0 && html`<details class="card"><summary>${t("What has changed so far", "מה השתנה עד עכשיו")}</summary>${list.filter((h) => happened[h.what]).map((h) => html`<${Line} a=${t(...happened[h.what])} b=${html`<small>${w.moment(h.at)}</small>`} />`)}</details>`;
const propose = (x) => {
  const Terms = () => { const s = x.terms, [f, setF] = useState({ weekday: s.schedule.weekday, start: s.schedule.start, teaching: s.price.teaching, rent: s.price.rent ?? 0, words: "" }), put = (k) => (v) => setF({ ...f, [k]: v });
    const patch = {}; if (f.weekday !== s.schedule.weekday) patch.weekday = f.weekday; if (f.start !== s.schedule.start) patch.start = f.start; if (f.teaching !== s.price.teaching) patch.teaching = f.teaching; if (f.rent !== (s.price.rent ?? 0)) patch.rent = f.rent ?? 0;
    return html`<small>${t(`${who(x)} answers first, then every family. A new price counts from the next month.`, `קודם התשובה של ${who(x)}, ואז של כל משפחה. מחיר חדש נכנס לתוקף בחודש הבא.`)}</small><div class="two"><${Field} label=${t("Day", "יום")}><select value=${f.weekday} onChange=${(e) => put("weekday")(Number(e.target.value))}>${w.week.filter((d) => d !== 6).map((d) => html`<option value=${d}>${w.day(d)}</option>`)}</select><//><${Field} label=${t("Starts", "מתחיל ב־")}><input type="time" value=${f.start} onInput=${(e) => put("start")(e.target.value)} /><//></div>
      <div class="two"><${Field} label=${t("Teaching (₪ a child)", "הדרכה (₪ לילד)")}><${Shekels} value=${f.teaching} set=${put("teaching")} /><//><${Field} label=${t("The place (₪ a month)", "המקום (₪ לחודש)")}><${Shekels} value=${f.rent} set=${put("rent")} /><//></div><${Field} label=${t("Why", "למה")}><textarea dir="auto" placeholder=" " maxlength="300" value=${f.words} onInput=${(e) => put("words")(e.target.value)} /><//>
      <${Do} off=${!Object.keys(patch).length || f.words.trim().length < 2} go=${async () => { await act("change_propose", { circle: x.circle, patch, words: f.words.trim() }); closeSheet(); }}>${t("Propose it", "להציע")}<//>`; };
  sheet(t("A change of terms", "שינוי בתנאים"), html`<${Terms} />`);
};
const stepDown = (x) => { const Out = () => { const [words, setWords] = useState(""); return html`<p class="gap">${t("The families are told, and Archyy looks for somebody else for them. What they paid for lessons that don't take place goes back to them, from you. This can't be undone.", "המשפחות יקבלו הודעה, וארצ׳י יחפש להן מישהו אחר. מה ששולם על שיעורים שלא יתקיימו חוזר למשפחות, ממך. אי אפשר לבטל את זה.")}</p><${Field} label=${t("A few words to the families", "כמה מילים למשפחות")}><textarea dir="auto" placeholder=" " maxlength="300" value=${words} onInput=${(e) => setWords(e.target.value)} /><//><${Do} go=${async () => { await act("step_down", { circle: x.circle, words: words.trim() }); closeSheet(); go("/", true); }}>${t("I can't go on", "אי אפשר לי להמשיך")}<//>`; }; sheet(t("Leave this group?", "לעזוב את הקבוצה?"), html`<${Out} />`); };

// ------------------------------------------------------------------------------------------------------------------ messages
function Messages() {
  const { r, e } = useAsk("pro_inbox", {}), [city, setCity] = useState(""); if (e) return html`<${Page} tab="/messages"><${Wrong} e=${e} /><//>`; if (!r) return html`<${Page} tab="/messages"><${Wait} /><//>`;
  const cities = [...new Set(r.threads.map((x) => said(x, "town")))].sort(), groups = new Map(); for (const x of r.threads.filter((q) => !city || said(q, "town") === city)) { const k = said(x, "town") + "|" + x.organizer.name + (x.organizer.area ?? ""); groups.set(k, [...(groups.get(k) ?? []), x]); }
  return html`<${Page} tab="/messages"><div class="row"><h1>${t("Messages", "הודעות")}</h1>${cities.length > 1 && html`<select aria-label=${t("Town", "עיר")} style="width:auto;margin:0;min-height:44px" value=${city} onChange=${(ev) => setCity(ev.target.value)}><option value="">${t("All towns", "כל הערים")}</option>${cities.map((c) => html`<option>${c}</option>`)}</select>`}</div>
    ${[...groups.values()].map((g) => html`<div class="group"><h2>${town(g[0])} · ${who(g[0])}</h2>${g.map((x) => html`<div class="contact"><button class="thread ${x.unread > 0 ? "unread" : ""}" onClick=${() => go("/talk/" + x.talk)}><${Face} name=${x.organizer.name} /><span class="words"><b>${activity(x)}</b><small>${dots(w.slot(x.schedule), stages[x.stage] && t(stages[x.stage][0], stages[x.stage][1]))}</small>${x.last && html`<small>${x.last.mine ? t("You: ", "את/ה: ") : ""}${own(said(x.last, "body"))}</small>`}</span>${x.unread > 0 && html`<span class="dot">${x.unread}</span>`}</button>
      ${x.chat && html`<button class="aside" onClick=${() => go("/room/" + x.circle)}>${t("Circle chat", "צ׳אט הקבוצה")}${x.chat.unread > 0 && html`<span class="dot">${x.chat.unread}</span>`}</button>`}</div>`)}</div>`)}
    ${!r.threads.length && html`<div class="card center"><p>${t("A conversation begins with an invitation. Yours appear here.", "שיחה מתחילה בהזמנה. השיחות שלך יופיעו כאן.")}</p></div>`}<//>`;
}
function Say({ hint, send, more }) {
  const [words, setWords] = useState(""), [busy, setBusy] = useState(false), [e, setE] = useState(null), box = useRef(), submit = async (ev) => { ev?.preventDefault(); const said_ = words.trim(); if (!said_ || busy) return; setBusy(true); setE(null); try { await send(said_); setWords(""); if (box.current) box.current.style.height = ""; } catch (x) { setE(x); box.current?.focus(); } setBusy(false); };
  return html`${e && html`<div style="padding:0 16px"><${Wrong} e=${e} /></div>`}${more}<form class="say" onSubmit=${submit}><textarea dir="auto" ref=${box} rows="1" maxlength="1500" aria-label=${hint} placeholder=${hint} value=${words} onInput=${(ev) => { setWords(ev.target.value); ev.target.style.height = ""; ev.target.style.height = Math.min(ev.target.scrollHeight + 2, 130) + "px"; }} onKeyDown=${(ev) => { if (ev.key === "Enter" && !ev.shiftKey && matchMedia("(hover: hover)").matches) submit(ev); }} /><button aria-label=${t("Send", "שליחה")} disabled=${busy || !words.trim()}><${Icon} d="up" /></button></form>`;
}
const Bubble = ({ words, mine, name, at, archyy, onReport }) => html`<div class="bubble ${mine ? "mine" : archyy ? "archyy" : ""}">${name && html`<b>${own(name)}</b>`}<span dir="auto">${words}</span><time>${w.dayOf(at) === w.dayOf(Date.now()) ? w.hour(at) : w.moment(at)}${onReport && html` · <button class="link soft" style="min-height:0;font-size:12px" onClick=${onReport}>${t("Report", "דיווח")}</button>`}</time></div>`;
function Chat({ back, head, small, pin, count, open, closed, hint, send, more, children }) {
  const box = useRef(); useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [count]);
  return html`<${Top} back=${back} /><div class="pin row"><div class="grow"><b>${head}</b><small>${small}</small></div>${pin}</div><section class="page" ref=${box}><div class="chat">${children}</div></section>${open ? html`<${Say} hint=${hint} send=${send} more=${more} />` : html`<div class="pin center"><small>${closed ?? t("This conversation has ended.", "השיחה הזאת הסתיימה.")}</small></div>`}`;
}
const once = () => crypto.randomUUID();
function Talk({ id }) {
  const { r: x, e } = useAsk("talk", { talk: id }); if (e) return html`<${Page} back="/messages"><${Wrong} e=${e} /><//>`; if (!x) return html`<${Page} back="/messages"><${Wait} /><//>`;
  const name = own(x.with.name), report = (m) => async () => { if (await askSure({ q: t("Report this message?", "לדווח על ההודעה?"), small: t("You won't see it any more, and a person at Archyy looks at it.", "ההודעה תוסתר, ואדם בצוות ארצ׳י יבדוק אותה."), yes: t("Report", "לדווח") })) await act("talk_mark", { message: m.id }); };
  return html`<${Chat} back="/messages" head=${html`${own(said(x.with, "town"))} · ${name}`} small=${dots(said(x, "activity") || x.activity, t("Private", "פרטי"), x.with.made_up && t("Test", "בדיקה"))} count=${x.messages.length} open=${x.open} hint=${t(`Message ${name}`, `הודעה ל${name}`)} send=${async (body) => { await door.call("talk_say", { talk: id, body, key: once() }); await refresh(); }}
    pin=${html`<button class="link" onClick=${() => go("/c/" + x.invitation)}>${t("The Circle", "לקבוצה")}</button>`}>
    ${!x.messages.length && html`<small>${t(`Only you and ${name} read this. Telephone numbers and other apps stay out of it.`, `רק את/ה ו${name} קוראים את זה. בלי מספרי טלפון ובלי אפליקציות אחרות.`)}</small>`}
    ${x.messages.map((m) => html`<${Bubble} words=${m.hidden ? t("This message was reported.", "ההודעה הזאת דווחה.") : said(m, "body")} mine=${m.mine} name=${m.author === "person" ? null : t("Archyy", "ארצ׳י")} archyy=${m.author !== "person"} at=${m.at} onReport=${!m.mine && m.author === "person" && !m.hidden ? report(m) : null} />`)}
    ${x.heard && x.open && html`<${Heard} x=${{ heard: x.heard, organizer: x.with }} id=${x.invitation} />`}
    <button class="link soft" onClick=${() => act("talk_mark", { talk: id, muted: !x.muted })}>${x.muted ? t("Notify me again", "לחזור לקבל התראות") : t("Mute this conversation", "השתקת השיחה")}</button><//>`;
}
function Room({ id }) {
  const { r: x, e } = useAsk("room", { circle: id }), [loud, setLoud] = useState(false), last = x?.messages.at(-1)?.seq; useEffect(() => { if (last) door.call("room_read", { circle: id, seq: last }).catch(() => {}); }, [last]);
  if (e) return html`<${Page} back="/messages"><${Wrong} e=${e} /><//>`; if (!x) return html`<${Page} back="/messages"><${Wait} /><//>`;
  const about = [...(state.home?.active ?? [])].find((c) => c.circle === id), report = (m) => async () => { if (await askSure({ q: t("Report this message?", "לדווח על ההודעה?"), small: t("A person at Archyy looks at it.", "אדם בצוות ארצ׳י יבדוק אותה."), yes: t("Report", "לדווח") })) await act("room_report", { message: m.id }); };
  return html`<${Chat} back="/messages" head=${about ? html`${activity(about)} · ${town(about)}` : x.activity} small=${dots(t(`${x.families} families`, `${x.families} משפחות`), t("Everybody in the group reads this", "כל הקבוצה קוראת את זה"))} count=${x.messages.length} open=${x.open} hint=${loud ? t("To everybody, with a notice", "הודעה לכולם, עם התראה") : t("Message the families", "הודעה למשפחות")} send=${async (body) => { await door.call("room_say", { circle: id, body, key: once(), kind: loud ? "announcement" : "message" }); setLoud(false); await refresh(); }}
    pin=${about && html`<button class="link" onClick=${() => go("/c/" + about.invitation)}>${t("The Circle", "לקבוצה")}</button>`} more=${html`<div style="padding:4px 16px 0"><button class="chip ${loud ? "on" : ""}" style="min-height:34px;padding:4px 12px;font-size:13px" onClick=${() => setLoud(!loud)}>${t("Important, notify everybody", "חשוב, התראה לכולם")}</button></div>`}>
    ${x.messages.map((m) => html`<${Bubble} words=${said(m, "body")} mine=${m.mine} name=${m.mine ? null : m.kind === "notice" ? t("Archyy", "ארצ׳י") : m.by.split(" ")[0]} archyy=${m.kind === "notice"} at=${m.at} onReport=${!m.mine && m.person ? report(m) : null} />`)}
    <button class="link soft" onClick=${() => act("room_mute", { circle: id, on: !x.muted })}>${x.muted ? t("Notify me again", "לחזור לקבל התראות") : t("Mute this chat", "השתקת הצ׳אט")}</button><//>`;
}
function Private({ circle, household }) {
  const args = { circle, party: "instructor", household }, { r: x, e } = useAsk("private", args); if (e) return html`<${Page} back="/messages"><${Wrong} e=${e} /><//>`; if (!x) return html`<${Page} back="/messages"><${Wait} /><//>`;
  return html`<${Chat} back="" head=${parentOf(x.with)} small=${dots(x.activity, t("Private", "פרטי"))} count=${x.messages.length} open=${x.open} hint=${t("Answer", "תשובה")} send=${async (body) => { await door.call("private_say", { ...args, body, key: once() }); await refresh(); }}>${x.messages.map((m) => html`<${Bubble} words=${m.body} mine=${m.mine} at=${m.at} />`)}<//>`;
}

// ------------------------------------------------------------------------------------------------------------------ the schedule
const tones = {}; const toneOf = (c) => tones[c] ??= Object.keys(tones).length % 4;
function Schedule() {
  const today = w.dayOf(state.home.now), [mode, setMode] = useState("week"), [on, setOn] = useState(today), month = on.slice(0, 7), from = w.shift(month + "-01", -40), to = w.shift(month + "-01", 75), { r, e } = useAsk("pro_schedule", { from, to });
  if (e) return html`<${Page} tab="/schedule"><${Wrong} e=${e} /><//>`; if (!r) return html`<${Page} tab="/schedule"><${Wait} /><//>`;
  const first = r.times.week_starts ?? 7, start = w.shift(on, -((w.isoDay(on) - first + 7) % 7)), of = (d) => r.lessons.filter((l) => l.state !== "cancelled" && w.dayOf(l.starts_at) === d), away = (d) => r.away.some((a) => a.from <= d && d <= a.to);
  const next = r.lessons.find((l) => l.state !== "cancelled" && Date.parse(l.ends_at) > Date.parse(r.now)), step = (n) => { if (mode === "month") { const d = new Date(month + "-15T12:00:00Z"); d.setUTCMonth(d.getUTCMonth() + n); setOn(d.toISOString().slice(0, 7) + "-01"); } else setOn(w.shift(on, n * (mode === "week" ? 7 : 1))); };
  const title = mode === "month" ? w.monthYear(w.noon(on)) : mode === "day" ? w.date(w.noon(on)) : `${w.dayMonth(w.noon(start))} – ${w.dayMonth(w.noon(w.shift(start, 6)))}`, days = mode === "day" ? [on] : mode === "week" ? Array.from({ length: 7 }, (_, i) => w.shift(start, i)) : [];
  const grid = []; if (mode === "month") for (let d = w.shift(month + "-01", -((w.isoDay(month + "-01") - first + 7) % 7)); d.slice(0, 7) <= month || grid.length % 7; d = w.shift(d, 1)) grid.push(d);
  return html`<${Page} tab="/schedule"><div class="row"><h1>${t("Schedule", "לוח שיעורים")}</h1><button class="link" onClick=${() => go("/times")}>${t("My times", "הזמנים שלי")}</button></div>
    <div class="modes">${[["day", t("Day", "יום")], ["week", t("Week", "שבוע")], ["month", t("Month", "חודש")]].map(([m, words]) => html`<button class=${mode === m ? "on" : ""} aria-pressed=${mode === m} onClick=${() => setMode(m)}>${words}</button>`)}</div>
    <div class="dates"><button class="earlier" aria-label=${t("Previous", "הקודם")} onClick=${() => step(-1)}><${Icon} d="back" /></button><b>${title}</b><button class="later" aria-label=${t("Next", "הבא")} onClick=${() => step(1)}><${Icon} d="back" /></button><button class="today" onClick=${() => setOn(today)}>${t("Today", "היום")}</button></div>
    ${mode === "month" && html`<div class="month">${Array.from({ length: 7 }, (_, i) => html`<b>${w.dayLetter((first + i - 1) % 7 + 1)}</b>`)}${grid.map((d) => d.slice(0, 7) !== month ? html`<span />` : html`<button class="${d === today ? "now" : ""} ${away(d) ? "away" : ""}" aria-label=${`${w.longDate(w.noon(d))}, ${of(d).length}`} onClick=${() => { setOn(d); setMode("day"); }}>${Number(d.slice(8))}<div>${of(d).slice(0, 4).map((l) => html`<i class=${"tone" + toneOf(l.circle)} />`)}</div></button>`)}</div>`}
    ${days.filter((d) => of(d).length || (away(d) && mode === "day")).map((d) => html`<div class="dayhead"><b class=${d === today ? "now" : ""}>${Number(d.slice(8))}</b>${w.day(w.isoDay(d))}${d === today ? t(" · Today", " · היום") : ""}${away(d) && html`<span class="tag off">${t("Away", "לא זמין/ה")}</span>`}</div>
      ${of(d).map((l) => html`<div class="session"><time>${w.hour(l.starts_at)}</time><div class="lesson ${"tone" + toneOf(l.circle)}"><button class="who" onClick=${() => go("/c/" + l.invitation)}>${town(l)} · ${who(l)}</button><button class="what" onClick=${() => go("/c/" + l.invitation)}><strong>${activity(l)}</strong><small>${own(`${w.hour(l.starts_at)}–${w.hour(l.ends_at)}`)}</small>${l.place && html`<small>${dots(l.place, l.address)}</small>`}${l.move && html`<small><b>${t("A change is proposed", "הוצע שינוי")}</b></small>`}</button>
        <div class="tools"><button onClick=${() => go("/c/" + l.invitation)}>${w.nChildren(l.children)}${(l.away ?? []).length > 0 ? t(`, ${l.away.length} not coming`, `, ${l.away.length} לא מגיעים`) : ""}</button><button onClick=${() => go("/talk/" + l.talk)}><${Icon} d="chat" />${t(`Message ${who(l)}`, `הודעה ל${who(l)}`)}</button></div></div></div>`)}`)}
    ${mode !== "month" && !days.some((d) => of(d).length) && html`<div class="card center"><p>${mode === "day" ? t("No lesson on this day.", "אין שיעור ביום הזה.") : t("No lesson this week.", "אין שיעורים השבוע.")}</p>${next && !days.includes(w.dayOf(next.starts_at)) && html`<button class="link" onClick=${() => setOn(w.dayOf(next.starts_at))}>${t("The next one: ", "השיעור הבא: ")}${w.moment(next.starts_at)}</button>`}</div>`}
    <small class="gap">${t("Only lessons that are certain stand here.", "כאן מופיעים רק שיעורים ודאיים.")}</small><//>`;
}
function Times() {
  const { r, e } = useAsk("pro_schedule", {}), [a, setA] = useState({ from: "", to: "" }), [link, setLink] = useState(null), [note, setNote] = useState(null); if (e) return html`<${Page} back="/schedule"><${Wrong} e=${e} /><//>`; if (!r) return html`<${Page} back="/schedule"><${Wait} /><//>`;
  const s = r.times, put = (x) => act("pro_times", x), days = s.days ?? [], toggle = (d) => put({ days: days.includes(d) ? days.filter((q) => q !== d) : [...days, d] });
  return html`<${Page} back="/schedule"><h1>${t("My times", "הזמנים שלי")}</h1>
    <h2 class="title">${t("When I teach", "מתי אפשר לי ללמד")}</h2><small>${t("Optional. Nobody can propose another time for a lesson outside of it.", "לא חובה. אי אפשר יהיה להציע מועד אחר לשיעור מחוץ לזמנים האלה.")}</small><div class="chips">${w.week.map((d) => html`<button class="chip ${days.includes(d) ? "on" : ""}" aria-pressed=${days.includes(d)} onClick=${() => toggle(d)}>${w.day(d)}</button>`)}</div>
    <div class="two"><${Field} label=${t("From", "משעה")}><input type="time" value=${s.opens ?? ""} onChange=${(ev) => put({ opens: ev.target.value || null })} /><//><${Field} label=${t("To", "עד שעה")}><input type="time" value=${s.closes ?? ""} onChange=${(ev) => put({ closes: ev.target.value || null })} /><//></div>
    <h2 class="title">${t("Days away", "ימים שבהם אין לי אפשרות")}</h2>${r.away.map((x) => html`<div class="row"><span>${w.date(w.noon(x.from))}${x.to !== x.from ? " – " + w.date(w.noon(x.to)) : ""}</span><${Do} cls="link soft" go=${() => put({ away: { drop: x.id } })}>${t("Remove", "הסרה")}<//></div>`)}
    <div class="two"><${Field} label=${t("From", "מיום")}><input type="date" value=${a.from} onInput=${(ev) => setA({ from: ev.target.value, to: a.to && a.to >= ev.target.value ? a.to : ev.target.value })} /><//><${Field} label=${t("To", "עד יום")}><input type="date" min=${a.from} value=${a.to} onInput=${(ev) => setA({ ...a, to: ev.target.value })} /><//></div>
    <${Do} cls="btn quiet" off=${!a.from || !a.to} go=${async () => { const q = await act("pro_times", { away: a }); setA({ from: "", to: "" }); setNote(q.lessons_then > 0 ? t(`${q.lessons_then} lessons fall on these days. Propose another time for each in its Circle.`, `${q.lessons_then} שיעורים נופלים על הימים האלה. אפשר להציע מועד אחר לכל אחד, בעמוד הקבוצה.`) : null); }}>${t("Add", "הוספה")}<//>${note && html`<div class="wrong">${note}</div>`}
    <h2 class="title">${t("Remind me before a lesson", "תזכורת לפני שיעור")}</h2><div class="chips">${[[null, t("No", "בלי")], [30, t("30 minutes", "30 דקות")], [60, t("An hour", "שעה")], [180, t("Three hours", "שלוש שעות")], [1440, t("A day", "יום")]].map(([m, words]) => html`<button class="chip ${(s.remind_minutes ?? null) === m ? "on" : ""}" onClick=${() => put({ remind_minutes: m })}>${words}</button>`)}</div>
    <h2 class="title">${t("The week begins on", "השבוע מתחיל ב־")}</h2><div class="chips">${[7, 1].map((d) => html`<button class="chip ${s.week_starts === d ? "on" : ""}" onClick=${() => put({ week_starts: d })}>${w.day(d)}</button>`)}</div>
    <h2 class="title">${t("In my own calendar", "ביומן שלי")}</h2><small>${t("A private address for Google or Apple Calendar: the lessons, the place and the parent's first name. No child is in it. Calendars look at it a few times a day.", "כתובת פרטית ליומן של גוגל או אפל: השיעורים, המקום והשם הפרטי של ההורה. בלי שמות של ילדים. יומנים בודקים אותה כמה פעמים ביום.")}</small>
    ${link && html`<${Field} label=${t("The address, shown once", "הכתובת, מוצגת פעם אחת")}><input readonly dir="ltr" value=${link} onFocus=${(ev) => ev.target.select()} /><//><button class="btn quiet" onClick=${() => navigator.clipboard?.writeText(link)}>${t("Copy", "העתקה")}</button>`}
    <div class=${r.feed || link ? "row" : ""}><${Do} cls=${link ? "link" : "btn quiet"} go=${async () => { const q = await act("calendar_feed", { on: true, he: w.hebrew() }); setLink(door.feed(q.key)); }}>${r.feed || link ? t("Make a new address", "כתובת חדשה") : t("Make my address", "ליצור כתובת")}<//>${(r.feed || link) && html`<${Do} cls="link red" go=${async () => { await act("calendar_feed", { on: false }); setLink(null); }}>${t("Switch it off", "לכבות")}<//>`}</div><//>`;
}

// ------------------------------------------------------------------------------------------------------------------ the instructor's own words, and what Archyy received
/** `first`: the profile on the way to a first offer, which goes on by itself once it is complete. */
function Me({ first, name }) {
  const me = state.home.me, qs = questions(me.key), [f, setF] = useState(() => ({ ...me.profile })), dirty = qs.some((q) => (f[q.k] ?? "").trim() !== (me.profile?.[q.k] ?? "")), short = qs.filter((q) => q.must && (f[q.k] ?? "").trim().length < q.must);
  return html`<${Page} back="">${first ? html`<h1>${t("A little about yourself", "כמה מילים עליך")}</h1><p class="gap">${t(`Archyy connects families with instructors for small groups that parents start. ${name} and the families read this beside your offer. You write it once.`, `ארצ׳י מחבר בין משפחות למדריכים, לקבוצות קטנות שהורים פותחים. ${name} והמשפחות יקראו את זה לצד ההצעה שלך. כותבים פעם אחת.`)}</p>` : html`<div class="row"><h1>${own(said(me, "name"))}</h1>${me.made_up && html`<${Test} />`}</div>`}
    <${Photo} me=${me} />
    ${qs.map((q) => html`<${Field} label=${html`${t(...q.q)}${q.must ? "" : html` <small style="display:inline">${t("(optional)", "(לא חובה)")}</small>`}`} small=${t(...q.hint)}><textarea dir="auto" placeholder=" " maxlength="900" value=${f[q.k] ?? ""} onInput=${(e) => setF({ ...f, [q.k]: e.target.value })} /><//>${!(f[q.k] ?? "").trim() && html`<button class="example" onClick=${() => setF({ ...f, [q.k]: t(...q.ex) })}>${t("For example: ", "למשל: ")}${t(...q.ex)}</button>`}`)}
    <${Do} off=${first ? short.length > 0 : !dirty} go=${async () => { if (dirty) await act("pro_profile_save", { profile: Object.fromEntries(qs.map((q) => [q.k, (f[q.k] ?? "").trim()])) }); first?.(); }}>${first ? t("Continue to place and price", "להמשיך למקום ולמחיר") : dirty ? t("Save", "לשמור") : t("Saved", "נשמר")}<//>
    ${first && short.length > 0 && html`<small class="gap">${t("A sentence or two is still missing: ", "עוד חסר משפט או שניים: ")}${w.list(short.map((q) => t(...q.q)))}</small>`}
    ${!first && html`<${Papers} papers=${me.papers} about=${{ key: me.key }} of=${named(me.key)} /><h2 class="title">${t("Language", "שפה")}</h2><div class="chips">${[[true, "עברית"], [false, "English"]].map(([on, words]) => html`<button class="chip ${w.hebrew() === on ? "on" : ""}" onClick=${() => { w.speak(on); draw(); }}>${words}</button>`)}</div>
      <small class="gap">${t("Families see your first and last name, your town, these answers and whether your credentials were supplied. Never your number or address.", "משפחות רואות את השם, את העיר, את התשובות האלה ואם המסמכים התקבלו. אף פעם לא מספר טלפון או כתובת.")}</small><div class="gap">${["pro_terms", "pro_privacy"].map((k) => html`<button class="link" style="display:block" onClick=${() => go("/terms/" + k)}>${paperName(k)}</button>`)}</div>
      <div class="gap"><${Do} cls="link soft" go=${leave}>${t("Sign out", "יציאה")}<//></div><${Do} cls="link red" sure=${{ q: t("Close your page?", "לסגור את העמוד שלך?"), small: t("Your answers, photo, times and messages are deleted, open requests are answered with a no, and Archyy doesn't look for you again. This can't be undone.", "התשובות, התמונה, הזמנים וההודעות נמחקים, פניות פתוחות מקבלות תשובה שלילית, וארצ׳י לא יחפש אותך שוב. אי אפשר לבטל את זה."), yes: t("Close and delete", "לסגור ולמחוק") }} go=${closePage}>${t("Close my page", "לסגור את העמוד שלי")}<//>`}<//>`;
}
/** A square of 640 dots, drawn anew: what the camera wrote about the place and the time doesn't go with it. */
async function small(file) {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" }), side = Math.min(img.width, img.height), c = document.createElement("canvas"); c.width = c.height = 640; c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 640, 640);
  return await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.86));
}
function Photo({ me }) {
  const input = useRef(), [e, setE] = useState(null), [busy, setBusy] = useState(false);
  const chosen = async (ev) => { const f = ev.target.files[0]; ev.target.value = ""; if (!f) return; setE(null); if (!["image/jpeg", "image/png", "image/webp", "image/heic"].includes(f.type) || f.size > 15e6) return setE({ words: "Choose a photograph, up to 15 MB.", words_he: "אפשר לבחור תמונה, עד 15 מגה." }); setBusy(true); const old = me.photo; try { await act("pro_profile_save", { photo: await door.sendPhoto(await small(f), me.id) }); if (old) await door.dropPhoto(old); } catch (x) { setE(x); } setBusy(false); };
  return html`<div class="row gap" style="justify-content:flex-start;gap:14px"><${Face} big name=${said(me, "name")} photo=${me.photo} /><div><button class="link" disabled=${busy} onClick=${() => input.current.click()}>${busy ? t("One moment…", "רגע…") : me.photo ? t("Change the photo", "להחליף תמונה") : t("Add a photo", "להוסיף תמונה")}</button>${me.photo && html` <${Do} cls="link soft" go=${async () => { const old = me.photo; await act("pro_profile_save", { photo: null }); await door.dropPhoto(old); }}>${t("Remove", "להסיר")}<//>`}<small>${t("So that families recognise you. It says nothing about who you are.", "כדי שהמשפחות יזהו אותך. התמונה לא מאמתת זהות.")}</small></div><input ref=${input} type="file" accept="image/*" hidden onChange=${chosen} /></div><${Wrong} e=${e} />`;
}
/** The terms and the privacy notice as they are in force: ## a heading, - a point, **bold** at a line's beginning. */
const Prose = ({ text }) => { const out = []; let points = []; const line = (s) => { const m = s.match(/^\*\*(.+?)\*\*(.*)$/); return m ? html`<b>${m[1]}</b>${m[2]}` : s; }, end = () => { if (points.length) out.push(html`<ul>${points.map((p) => html`<li>${line(p)}</li>`)}</ul>`); points = []; };
  for (const s of text.split("\n")) if (s.startsWith("- ")) points.push(s.slice(2)); else { end(); if (s.startsWith("# ")) out.push(html`<h1>${s.slice(2)}</h1>`); else if (s.startsWith("## ")) out.push(html`<h2>${s.slice(3)}</h2>`); else if (s.trim()) out.push(html`<p>${line(s)}</p>`); }
  end(); return html`<div class="prose">${out}</div>`; };
const paperName = (k) => k === "pro_terms" ? t("Terms for instructors", "תנאים למדריכים") : t("Privacy for instructors", "פרטיות למדריכים");
function Terms({ which }) {
  const { r, e } = useAsk("pro_papers", {}); if (e) return html`<${Page} back="/me"><${Wrong} e=${e} /><//>`; const p = r?.papers.find((q) => q.paper === which); if (!p) return html`<${Page} back="/me"><${Wait} /><//>`;
  return html`<${Page} back="/me">${p.draft && html`<div class="wrong">${t("A draft, before its approval. It is shown to Archyy's test instructors only.", "טיוטה לפני אישור. היא מוצגת רק למדריכי הבדיקה של ארצ׳י.")}</div>`}<${Prose} text=${said(p, "text")} /><small class="gap">${t(`Version ${p.version}`, `גרסה ${p.version}`)}${p.agreed ? t(` · you agreed on ${w.date(p.agreed)}`, ` · אישרת ב־${w.date(p.agreed)}`) : ""}</small><//>`;
}
/** Before the first offer, and again whenever a new version is in force: both papers to read, and one yes to exactly these versions. */
function Agree({ next }) {
  const { r, e } = useAsk("pro_papers", {}), [on, setOn] = useState(false); if (e) return html`<${Page} back=""><${Wrong} e=${e} /><//>`; if (!r) return html`<${Page} back=""><${Wait} /><//>`; const open = r.papers.filter((p) => !p.agreed);
  return html`<${Page} back=""><h1>${t("Before your first offer", "לפני ההצעה הראשונה")}</h1><p class="gap">${t("You set your price and your terms, families pay you directly, and Archyy takes nothing. Here is the rest, in plain words.", "המחיר והתנאים הם שלך, המשפחות משלמות לך ישירות, וארצ׳י לא לוקח כלום. כאן כתוב כל השאר, במילים פשוטות.")}</p>
    ${open.map((p) => html`<details class="card"><summary>${paperName(p.paper)}${p.draft ? t(" · draft", " · טיוטה") : ""}</summary><${Prose} text=${said(p, "text")} /></details>`)}
    <${Check} on=${on} set=${setOn}>${t("I am 18 or over, I agree to the terms, and I have read the privacy notice.", "מלאו לי 18, התנאים מקובלים עליי, וקראתי את הודעת הפרטיות.")}<//>
    <${Do} off=${!on} go=${() => act("pro_agree", { papers: open.map((p) => ({ paper: p.paper, version: p.version })) })}>${next}<//><//>`;
}
const closePage = async () => { await act("pro_close").catch((e) => { if (e.code !== "no_profile") throw e; }); await leave(); };
const paperStates = { missing: ["Missing", "חסר", "wait"], submitted: ["Being looked at", "בבדיקה", "off"], verified: ["Received", "התקבל", ""], rejected: ["Something is missing", "חסר משהו", "wait"], expired: ["Expired", "פג תוקף", "wait"] };
function Papers({ papers, about, of }) {
  const ask = (p) => { const Paper = () => { const [says, setSays] = useState(""), [until, setUntil] = useState(""); return html`<p class="gap">${said(p, "asks")}</p>${p.note && html`<div class="wrong">${said(p, "note")}</div>`}<${Field} label=${t("What you have", "מה יש לך")}><textarea dir="auto" maxlength="300" value=${says} onInput=${(e) => setSays(e.target.value)} placeholder=${t("Name, institution and year", "שם, מוסד ושנה")} /><//><${Field} label=${t("Valid until", "בתוקף עד")}><input type="date" value=${until} onInput=${(e) => setUntil(e.target.value)} /><//><small class="gap">${t("No identity number, no address and no telephone of whoever recommends you.", "בלי מספר זהות, בלי כתובת ובלי טלפון של ממליצים.")}</small><${Do} off=${says.trim().length < 3} go=${async () => { await act("pro_paper", { ...about, kind: p.kind, says: says.trim(), ...(until ? { until } : {}) }); closeSheet(); }}>${t("Send", "לשלוח")}<//>`; }; sheet(said(p, "label"), html`<${Paper} />`); };
  return html`<h2 class="title">${of ? t(`Your papers for ${of.toLowerCase()}`, `המסמכים שלך: ${of}`) : t("Your papers", "המסמכים שלך")}</h2><small>${t("Families can take places once these are complete. A person at Archyy checks that each is there, readable, in your name and valid. No file goes into a chat.", "משפחות יכולות לשמור מקום אחרי שהכול כאן. אדם בצוות ארצ׳י בודק שכל מסמך קיים, קריא, על שמך ובתוקף. שום קובץ לא נשלח בצ׳אט.")}</small>
    <div class="card">${(papers ?? []).map((p) => { const s = paperStates[p.state] ?? paperStates.missing, may = ["missing", "rejected", "expired"].includes(p.state); return html`<div class="line"><span class="grow"><b style="color:var(--ink)">${said(p, "label")}</b><small>${said(p, "asks")}</small></span>${may ? html`<button class="link" onClick=${() => ask(p)}>${t("Add", "הוספה")}</button>` : html`<span class="tag ${s[2]}">${t(s[0], s[1])}</span>`}</div>`; })}</div>`;
}

// ------------------------------------------------------------------------------------------------------------------ which page
const NoProfile = () => html`<${Page}><div class="card"><h2>${t("Archyy Pro is open by invitation", "ארצ׳י פרו פתוח כרגע בהזמנה")}</h2><p>${t("This account isn't connected with an instructor's page yet. Open the personal link you were sent.", "החשבון הזה עוד לא מחובר לעמוד של מדריך/ה. אפשר לפתוח את הקישור האישי שנשלח אליך.")}</p><${Do} cls="btn quiet" go=${leave}>${t("Use another account", "להיכנס עם חשבון אחר")}<//></div><//>`;
function App() {
  const [, again] = useState(0); draw = () => again((n) => n + 1); useEffect(() => { boot(); }, []);
  const path = state.path.replace(/^#/, "") || "/", p = path.split("/").slice(1), key = path.match(/^i=([a-f0-9]{64})$/)?.[1];
  if (key) return html`<${Landing} k=${key} />`; if (state.signed == null) return html`<${Page}><${Wait} /><//>`; if (p[0] === "refused") return html`<${Refused} />`;
  if (!state.signed) { if (p[0] && p[0] !== "enter") keep.set("to", path); return html`<${Enter} />`; }
  if (!state.home) return state.wrong?.code === "no_profile" ? html`<${NoProfile} />` : html`<${Page}>${state.wrong ? html`<div class="card"><p>${refusal(state.wrong)}</p><button class="btn quiet" onClick=${refresh}>${t("Try again", "לנסות שוב")}</button></div>` : html`<${Wait} />`}<//>`;
  switch (p[0]) {
    case "c": return p[2] === "offer" || p[2] === "adjust" ? html`<${Offer} key=${path} id=${p[1]} adjust=${p[2] === "adjust"} />` : p[2] === "final" ? html`<${Final} key=${path} id=${p[1]} />` : html`<${Circle} key=${p[1]} id=${p[1]} />`;
    case "messages": return html`<${Messages} />`; case "talk": return html`<${Talk} key=${p[1]} id=${p[1]} />`; case "room": return html`<${Room} key=${p[1]} id=${p[1]} />`; case "private": return html`<${Private} key=${path} circle=${p[1]} household=${p[2]} />`;
    case "schedule": return html`<${Schedule} />`; case "times": return html`<${Times} />`; case "me": return html`<${Me} />`; case "terms": return html`<${Terms} key=${p[1]} which=${p[1]} />`; default: return html`<${Home} active=${p[0] === "active"} />`;
  }
}
/** Signed in: the first look, and then a word from the rules whenever something is new; every 40 seconds too, for whatever a lost word didn't tell. */
let beat; function start() { door.listen(news).catch(() => {}); beat ??= setInterval(() => { if (document.visibilityState === "visible" && state.signed) refresh(); }, 40_000); }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && state.signed) news(); });
async function boot() { try { state.signed = await door.signedIn(); } catch { state.signed = false; } if (state.signed) { start(); await refresh(); } else draw(); }
w.show(); render(html`<${App} />`, document.getElementById("app"));
