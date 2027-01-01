// circles/pro/words.js — Archyy Pro: words, days and sums, in Hebrew first and in English. What a person wrote stays in the language they wrote it in.
import { ofOne } from "./lesson.js";

const kept = (() => { try { return localStorage.getItem("archyy.pro.language"); } catch { return null; } })();
let he = kept !== "en", told = kept != null;
/** Nobody has chosen a language on this device yet: then the one kept with the account counts. */
export const untold = () => !told;
export const hebrew = () => he;
export function speak(on) { he = on; told = true; try { localStorage.setItem("archyy.pro.language", on ? "he" : "en"); } catch { /* a private window */ } show(); }
/** The page reads from the side its language does. */
export function show() { document.documentElement.lang = he ? "he" : "en"; document.documentElement.dir = he ? "rtl" : "ltr"; }

/** A page about a private lesson speaks of one family: every page says so for itself before its first word, and the others say that they aren't one. */
let one = false; export const about = (family) => { one = !!family; };
/** In Hebrew a letter in front of a name in Latin letters takes a hyphen: "ל־Dana". */
export const t = (en, hebrewWords) => { const s = he ? hebrewWords : en; return hyphen(one ? ofOne(s, he) : s); };
const hyphen = (s) => (he ? s.replace(/([א-ת])(\u2068?[A-Za-z])/g, "$1־$2") : s);
/** A name or an hour keeps its own direction inside a line of the other. */
export const own = (s) => (s != null && (he || /[\u0590-\u05ff]/.test(s)) ? `\u2068${s}\u2069` : s ?? "");
/** The rules' own words for something, in this language. */
export const said = (x, key) => (he && x?.[key + "_he"]) || x?.[key] || "";
/** Parts of a line, each in its own direction. A part that is made of such parts already is told the page's direction: a browser doesn't look for it inside of them. */
export const dots = (...parts) => parts.flat().filter(Boolean).map((p) => String(p).includes("\u2068") ? (he ? "\u2067" : "\u2066") + p + "\u2069" : own(p)).join(" · ");
export const list = (names) => names.length < 2 ? names.join("") : he ? names.slice(0, -1).map(own).join(", ") + (/^[A-Za-z]/.test(names.at(-1)) ? " ו־" : " ו") + own(names.at(-1)) : names.slice(0, -1).join(", ") + " and " + names.at(-1);

export const money = (agorot) => { const n = (agorot / 100).toLocaleString("en-US", { minimumFractionDigits: agorot % 100 ? 2 : 0, maximumFractionDigits: 2 }); return he ? `\u2067${n}\u00a0₪\u2069` : "₪" + n; };

const DAYS = [["Monday", "שני"], ["Tuesday", "שלישי"], ["Wednesday", "רביעי"], ["Thursday", "חמישי"], ["Friday", "שישי"], ["Saturday", "שבת"], ["Sunday", "ראשון"]];
export const week = [7, 1, 2, 3, 4, 5, 6];
export const day = (iso) => he ? (iso === 6 ? "שבת" : "יום " + DAYS[iso - 1][1]) : DAYS[iso - 1][0];
export const dayLetter = (iso) => he ? ["ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳", "א׳"][iso - 1] : DAYS[iso - 1][0].slice(0, 2);
/** "On Tuesdays" */
export const everyDay = (iso) => he ? (iso === 6 ? "בשבתות" : "בימי " + DAYS[iso - 1][1]) : DAYS[iso - 1][0] + "s";
/** "Tuesdays", for a day that comes back every week */
export const days = (iso) => he ? (iso === 6 ? "שבתות" : "ימי " + DAYS[iso - 1][1]) : DAYS[iso - 1][0] + "s";
export const clock = (minutes) => `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
export const minutesOf = (hhmm) => { const [h, m] = String(hhmm).split(":").map(Number); return h * 60 + m; };
export const hours = (start, minutes) => own(`${start}\u2060–\u2060${clock(minutesOf(start) + minutes)}`);
/** Twice a week, both days: "Monday and Thursday 17:00–18:00", or each with its own hour. */
const both = (s, one, many) => { const o = s.also; if (!(o?.weekday && o.start)) return one(s.weekday) + " " + hours(s.start, s.minutes); return o.start === s.start ? many(s.weekday, o.weekday) + " " + hours(s.start, s.minutes) : [s, o].map((x) => one(x.weekday) + " " + hours(x.start, s.minutes)).join(he ? " ו" : " and "); };
export const slot = (s) => both(s, day, (a, b) => he ? `ימי ${DAYS[a - 1][1]} ו${DAYS[b - 1][1]}` : `${day(a)} and ${day(b)}`);
/** "Tuesdays · 16:30–18:00", every week. */
export const weekly = (s) => { const o = s.also; return o?.weekday ? (o.start === s.start ? (he ? `ימי ${DAYS[s.weekday - 1][1]} ו${DAYS[o.weekday - 1][1]}` : `${days(s.weekday)} and ${days(o.weekday)}`) + " · " + hours(s.start, s.minutes) : [s, o].map((x) => days(x.weekday) + " · " + hours(x.start, s.minutes)).join(he ? " ו" : " and ")) : days(s.weekday) + " · " + hours(s.start, s.minutes); };
/** "Tuesday · 16:30–18:00", as it stands above a conversation. */
export const shortSlot = (s) => !s?.weekday ? "" : [s, ...(s.also?.weekday ? [s.also] : [])].map((x) => he && x.weekday !== 6 ? DAYS[x.weekday - 1][1] : day(x.weekday)).join(", ") + " · " + hours(s.start, s.minutes);

const zone = "Asia/Jerusalem";
const fmt = (o) => new Intl.DateTimeFormat(he ? "he-IL" : "en-GB", { timeZone: zone, ...o });
export const date = (d) => fmt({ weekday: "short", day: "numeric", month: "short" }).format(new Date(d));
export const longDate = (d) => fmt({ weekday: "long", day: "numeric", month: "long" }).format(new Date(d));
export const dayMonth = (d) => fmt({ day: "numeric", month: "short" }).format(new Date(d));
export const monthYear = (d) => fmt({ month: "long", year: "numeric" }).format(new Date(d));
export const hour = (d) => new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(new Date(d));
export const moment = (d) => date(d) + ", " + own(hour(d));
/** Today its hour, this week its day, else its date. */
export const lately = (d, now = Date.now()) => { const days = (Date.parse(noon(dayOf(now))) - Date.parse(noon(dayOf(d)))) / 86400_000; return days < 1 ? hour(d) : days < 6 ? fmt({ weekday: "short" }).format(new Date(d)) : fmt({ day: "numeric", month: "numeric" }).format(new Date(d)); };
/** The day it is in Israel, as YYYY-MM-DD. */
export const dayOf = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date(d));
export const shift = (ymd, n) => { const d = new Date(ymd + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const isoDay = (ymd) => new Date(ymd + "T12:00:00Z").getUTCDay() || 7;
export const noon = (ymd) => ymd + "T10:00:00Z";
/** A day and an hour in Israel as an instant, across the change to and from summer time. */
export function instant(ymd, hhmm) {
  const guess = Date.parse(`${ymd}T${hhmm}:00Z`);
  for (const h of [2, 3]) { const at = new Date(guess - h * 3600_000); if (dayOf(at) === ymd && hour(at) === hhmm) return at.toISOString(); }
  return new Date(guess - 2 * 3600_000).toISOString();
}

const LETTERS = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י"], letter = (g) => g <= 10 ? LETTERS[g - 1] + "׳" : "י״" + LETTERS[g - 11];
export const grade = (g) => he ? (g <= 0 ? "גן" : "כיתה " + letter(g)) : g <= 0 ? "Kindergarten" : "Grade " + g;
export const grades = ([a, b]) => a === b ? grade(a) : he ? (a <= 0 ? "גן–כיתה " + letter(b) : "כיתות " + own(letter(a) + "–" + letter(b))) : a <= 0 ? "Kindergarten–grade " + b : `Grades ${a}–${b}`;

const MASCULINE = ["", "אחד", "שני", "שלושה", "ארבעה", "חמישה", "שישה", "שבעה", "שמונה", "תשעה", "עשרה", "אחד עשר", "שנים עשר"], FEMININE = ["", "אחת", "שתי", "שלוש", "ארבע", "חמש", "שש", "שבע", "שמונה", "תשע", "עשר", "אחת עשרה", "שתים עשרה"];
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
export const children = (n) => he ? (n === 1 ? "ילד אחד" : `${MASCULINE[n] ?? n} ילדים`) : n === 1 ? "one child" : `${WORDS[n] ?? n} children`;
export const nChildren = (n) => he ? (n === 1 ? "ילד אחד" : `${n} ילדים`) : n === 1 ? "1 child" : `${n} children`;
export const families = (n) => he ? (n === 1 ? "משפחה אחת" : `${FEMININE[n] ?? n} משפחות`) : n === 1 ? "one family" : `${WORDS[n] ?? n} families`;
export const places = (n) => he ? (n === 1 ? "מקום אחד" : `${MASCULINE[n] ?? n} מקומות`) : n === 1 ? "one place" : `${WORDS[n] ?? n} places`;
/** "all six children" */
export const allChildren = (n) => he ? `כל ${n === 2 ? "שני" : ["", "", "", "שלושת", "ארבעת", "חמשת", "ששת", "שבעת", "שמונת", "תשעת", "עשרת"][n] ?? n} הילדים` : `all ${WORDS[n] ?? n}`;
export const Capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const daysLong = (n) => he ? (n === 1 ? "יום אחד" : n === 2 ? "יומיים" : n > 10 ? `${n} יום` : `${n} ימים`) : n === 1 ? "1 day" : `${n} days`;
