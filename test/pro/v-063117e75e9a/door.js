// circles/pro/door.js — how Archyy Pro signs in and asks: Archyy's own accounts (the same as in the family's app) and one door in the database,
// `circles_pro_call` (circles/db/7_live.sql), which knows by the sign-in who asks. Nothing here decides anything.
// (For looking at the pages on one's own computer circles/tests/serve.ts puts a door of its own in this one's place.)
import library from "./vendor/supabase.js";

/** The project's publishable key: made to stand in a page like this one. What anybody may read or do is decided behind the door, by who has signed in. */
const URL_ = "https://fbcvyzsaahxngyermqfh.supabase.co", KEY = "sb_publishable_mFB_ZzG8bg3i_BiAeAtiNA_gyCj9C-p";
const supabase = library.createClient(URL_, KEY, { auth: { storageKey: "archyy.pro.session", persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });

/** What the rules refused, with their words in both languages. */
export class Refusal extends Error { constructor(r) { super(r.no); this.code = r.no; this.words = r.words; this.words_he = r.words_he; } }
const answer = ({ data, error, status }) => {
  if (error) { if (status === 401 || error.code === "PGRST301") throw new Refusal({ no: "signed_out" }); throw Object.assign(new Error(error.message), { lost: !status }); }
  if (data?.no) throw new Refusal(data); return data?.ok ?? data;
};
export const signedIn = async () => !!(await supabase.auth.getSession()).data.session;
export const call = async (name, args = {}) => answer(await supabase.rpc("circles_pro_call", { name, args }));
/** What a personal link says before anybody signs in. Looking uses nothing up. */
export const look = async (key) => answer(await supabase.rpc("circles_pro_look", { key }));
/** No more invitations to whoever this link was made for. */
export const stop = async (key) => answer(await supabase.rpc("circles_pro_stop", { key }));

const phoneOf = (s) => { const d = s.replace(/[^\d+]/g, ""); return d.startsWith("+") ? d : d.startsWith("972") ? "+" + d : "+972" + d.replace(/^0/, ""); };
/** A code from Archyy's own sign-in, the same as in the app (by WhatsApp, or as a text message). Only for an account that is there: until the release nobody new signs up here. */
export async function sendCode(phone, he) { const { error } = await supabase.auth.signInWithOtp({ phone: phoneOf(phone), options: { shouldCreateUser: false, data: { locale: he ? "he-IL" : "en" } } }); if (error) throw error; }
export async function enterCode(phone, token) { const { error } = await supabase.auth.verifyOtp({ phone: phoneOf(phone), token: token.replace(/\D/g, ""), type: "sms" }); if (error) throw error; }
export const signOut = () => supabase.auth.signOut({ scope: "local" });

/** A word on this person's own channel says that something is new, and where; the page reads it through the door. */
let channel;
export async function listen(came) {
  const me = (await supabase.auth.getUser()).data.user?.id; if (!me || channel) return; await supabase.realtime.setAuth();
  channel = supabase.channel("circles:" + me, { config: { private: true } }).on("broadcast", { event: "news" }, ({ payload }) => came(payload)).subscribe((s) => { if (s === "SUBSCRIBED") came({ k: "again" }); });
}
export function hush() { if (channel) supabase.removeChannel(channel); channel = null; }

/** The private address of the instructor's own calendar (supabase/functions/circles-calendar); whoever has it can read it, so it is shown once. */
export const feed = (key) => `${URL_.replace("https:", "webcal:")}/functions/v1/circles-calendar/${key}.ics`;

/** A picture of an activity that was drawn after this page was published. */
export const art = (key, version) => `${URL_}/storage/v1/object/public/circles-art/${key}/v${version}.png`;

/** The instructor's own photograph, made small before it leaves the device, without the place and time a camera writes into it. */
export async function sendPhoto(blob, who) {
  const path = `${who}/${crypto.randomUUID().replaceAll("-", "")}.jpg`, { error } = await supabase.storage.from("circles-pro").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" }); if (error) throw error;
  return `${URL_}/storage/v1/object/public/circles-pro/${path}`;
}
/** A photograph that isn't theirs any more is taken away; if that fails, nothing of the page depends on it. */
export async function dropPhoto(url) { const path = url?.split("/circles-pro/")[1]; if (path) await supabase.storage.from("circles-pro").remove([path]).catch(() => {}); }
