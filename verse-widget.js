// The Disciplined Trader: daily verse widget for Scriptable (iPhone)
// Shows the same Bible verse as your journal each day. Tap it to open your journal.
const JOURNAL = "https://genevieveanyanwu-prog.github.io/Trading-Journal/";
// Paste your Widget Code from the journal (Settings → Widget Code) between the quotes:
const WIDGET_CODE = "PASTE_YOUR_CODE_HERE";
// Colour: "daily" changes the backdrop every day.
// Or pick one to keep: "green", "pink", "gold", "black", "brown", "teal", "coral"
const COLOUR = "daily";
const THEMES = {
  green: ["#1fbf63", "#0d6b37"],
  pink:  ["#ff7eb3", "#e0286f"],
  gold:  ["#f7d774", "#c48a12"],
  black: ["#2b2b2b", "#000000"],
  brown: ["#c08a5b", "#6b3f22"],
  teal:  ["#2fd3c0", "#0b7a8c"],
  coral: ["#ffa07a", "#e8505b"]
};
const SB_URL = "https://tqspoetbndczgayqeply.supabase.co", SB_KEY = "sb_publishable_BB45sh1OxI2SLIZWeAabsA_ajbHb1gh";
// Easy setup: copy the Widget Code in your journal (Settings), then tap this script in Scriptable once.
async function widgetCode() {
  const looksRight = c => typeof c === "string" && /^[A-Za-z0-9_-]{43}$/.test(c.trim());
  if (looksRight(WIDGET_CODE)) return WIDGET_CODE.trim();
  if (config.runsInApp) {
    const clip = Pasteboard.paste();
    if (looksRight(clip) && (!Keychain.contains("dt-widget-code") || Keychain.get("dt-widget-code") !== clip.trim())) {
      Keychain.set("dt-widget-code", clip.trim());
      const a = new Alert(); a.title = "Widget code saved ✓"; a.message = "Your streak will now show on the widget."; a.addAction("OK"); await a.present();
    } else if (!Keychain.contains("dt-widget-code")) {
      const a = new Alert(); a.title = "No widget code found"; a.message = "Open your journal, go to Settings → Widget Code, tap Copy Code, then tap this script again."; a.addAction("OK"); await a.present();
    }
  }
  return Keychain.contains("dt-widget-code") ? Keychain.get("dt-widget-code") : null;
}
async function loadStreak() {
  const CODE = await widgetCode();
  if (!CODE) return { missing: true };
  try {
    const r = new Request(SB_URL + "/rest/v1/rpc/jr_get");
    r.method = "POST";
    r.headers = { "apikey": SB_KEY, "Content-Type": "application/json" };
    r.body = JSON.stringify({ p_vault: CODE, p_key: "streak" });
    const raw = await r.loadString();
    const status = r.response ? r.response.statusCode : 0;
    if (status && status !== 200) return { error: "Server said " + status };
    let body = raw ? JSON.parse(raw) : null;
    const s = typeof body === "string" ? JSON.parse(body) : (body && typeof body === "object" && "n" in body ? body : null);
    if (s) Keychain.set("dt-streak", JSON.stringify(s));
    return s || { empty: true };
  } catch (e) {
    if (Keychain.contains("dt-streak")) { try { return JSON.parse(Keychain.get("dt-streak")); } catch (_) {} }
    return { error: String(e && e.message || e).slice(0, 60) };
  }
}
function isoMonday(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
const verses = [['Commit thy works unto the LORD, and thy thoughts shall be established.','Proverbs 16:3'],['Be still, and know that I am God.','Psalm 46:10'],['The thoughts of the diligent tend only to plenteousness; but of every one that is hasty only to want.','Proverbs 21:5'],['Let all things be done decently and in order.','1 Corinthians 14:40'],['I can do all things through Christ which strengtheneth me.','Philippians 4:13'],['For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.','2 Timothy 1:7'],['In all thy ways acknowledge him, and he shall direct thy paths.','Proverbs 3:6']];
const now = new Date();
const v = verses[Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000) % verses.length];

const w = new ListWidget();
const g = new LinearGradient();
const names = Object.keys(THEMES);
const dayNo = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
const pair = COLOUR === "daily" ? THEMES[names[dayNo % names.length]] : (THEMES[COLOUR] || THEMES.green);
g.colors = [new Color(pair[0]), new Color(pair[1])];
g.locations = [0, 1];
w.backgroundGradient = g;
w.setPadding(14, 16, 14, 16);
w.url = JOURNAL;

const head = w.addText("✝ Today's Verse");
head.font = Font.boldSystemFont(12);
head.textColor = new Color("#ffffff", 0.9);
w.addSpacer(6);

const t = w.addText(v[0]);
t.font = Font.semiboldSystemFont(config.widgetFamily === "small" ? 12 : 15);
t.textColor = Color.white();
t.minimumScaleFactor = 0.6;
w.addSpacer(6);

const r = w.addText(v[1] + " · KJV");
r.font = Font.mediumSystemFont(11);
r.textColor = new Color("#ffffff", 0.85);
w.addSpacer();

const st = await loadStreak();
if (st && st.missing) {
  const m = w.addText("Add your widget code to see your streak");
  m.font = Font.mediumSystemFont(11); m.textColor = Color.white(); w.addSpacer(4);
} else if (st && st.empty) {
  const m = w.addText("Open your journal once to sync your streak");
  m.font = Font.mediumSystemFont(11); m.textColor = Color.white(); w.addSpacer(4);
} else if (st && st.error) {
  const m = w.addText("Streak not loaded: " + st.error);
  m.font = Font.mediumSystemFont(10); m.textColor = Color.white(); m.lineLimit = 2; w.addSpacer(4);
} else if (st) {
  const sameWeek = st.weekOf === isoMonday(now);
  const dots = ["M","T","W","T","F"].map((d, i) => (sameWeek && st.week && st.week[i]) ? "●" : "○").join(" ");
  const line = w.addText("🔥 " + st.n + "-day journal streak   " + dots);
  line.font = Font.boldSystemFont(config.widgetFamily === "small" ? 11 : 13);
  line.textColor = Color.white();
  line.minimumScaleFactor = 0.7;
  w.addSpacer(4);
}
const tap = w.addText("Tap to open your journal →");
tap.font = Font.systemFont(10);
tap.textColor = new Color("#ffffff", 0.8);

// Refresh after midnight so the verse changes daily
w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000); // check again in 15 minutes

if (config.runsInApp) {
  const a = new Alert();
  a.title = "Streak check";
  a.message = !st ? "Nothing loaded." : st.missing ? "No widget code saved yet. Copy it in your journal (Settings → Widget Code), then tap this script again." : st.empty ? "Code saved, but no streak found yet. Open your journal once, then try again." : st.error ? "Could not load: " + st.error : "Streak loaded: " + st.n + " day(s). ✓";
  a.addAction("OK"); await a.present();
}
if (config.runsInWidget) Script.setWidget(w);
else if (config.runsInApp) await w.presentMedium();
else Safari.open(JOURNAL);
Script.complete();
