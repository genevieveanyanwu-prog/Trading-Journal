// The Disciplined Trader: daily verse widget for Scriptable (iPhone)
// Shows the same Bible verse as your journal each day. Tap it to open your journal.
const JOURNAL = "https://genevieveanyanwu-prog.github.io/Trading-Journal/";
const verses = [['Commit thy works unto the LORD, and thy thoughts shall be established.','Proverbs 16:3'],['Be still, and know that I am God.','Psalm 46:10'],['The thoughts of the diligent tend only to plenteousness; but of every one that is hasty only to want.','Proverbs 21:5'],['Let all things be done decently and in order.','1 Corinthians 14:40'],['I can do all things through Christ which strengtheneth me.','Philippians 4:13'],['For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.','2 Timothy 1:7'],['In all thy ways acknowledge him, and he shall direct thy paths.','Proverbs 3:6']];
const now = new Date();
const v = verses[Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000) % verses.length];

const w = new ListWidget();
const g = new LinearGradient();
g.colors = [new Color("#ff8cc6"), new Color("#9b6bff")];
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

const tap = w.addText("Tap to open your journal →");
tap.font = Font.systemFont(10);
tap.textColor = new Color("#ffffff", 0.8);

// Refresh after midnight so the verse changes daily
const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 5);
w.refreshAfterDate = tomorrow;

if (config.runsInWidget) Script.setWidget(w);
else if (config.runsInApp) await w.presentMedium();
else Safari.open(JOURNAL);
Script.complete();
