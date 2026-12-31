const $ = (selector) => document.querySelector(selector);
const icon = (name) =>
  '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">' +
  icons[name] +
  "</svg>";
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
const cats = {
  all: ["All", "layout-grid"],
  w: ["Words", "type"],
  l: ["Logic", "brain"],
  n: ["Numbers", "hash"],
  g: ["Geography", "earth"],
  t: ["Trivia", "lightbulb"],
  p: ["Pop culture", "clapperboard"],
  s: ["Sports", "trophy"],
};
const load = (key, defaultValue) => {
  try {
    return JSON.parse(localStorage.getItem("slop-" + key)) ?? defaultValue;
  } catch {
    return defaultValue;
  }
};
function write(key, value) {
  try {
    localStorage.setItem("slop-" + key, JSON.stringify(value));
  } catch {
    toast("Storage unavailable. Changes will last for this visit.");
  }
}
const saved = new Set(load("favorites", [])),
  recent = load("plays", {});
const search = $("#query"),
  sort = $("#sort"),
  catalog = $("#games"),
  fav = $("#favorites"),
  archive = $("#archive");
let category = "all",
  onlySaved = false,
  onlyArchives = false,
  visible = [],
  timeout;
const isArchive = (g) => !!g[4] && g[5] !== "Independent alternative";
// Credit the game itself, even when a separate site hosts the archive.
const publishers = {
  "nytimes.com": "NYT Games",
  "linkedin.com": "LinkedIn",
  "theguardian.com": "The Guardian",
  "wordiply.com": "The Guardian",
  "merriam-webster.com": "Merriam-Webster",
  "vulture.com": "Vulture",
  "fubargames.se": "Fubar Games",
  "squirdle.fireblend.com": "Fireblend",
  "games.oec.world": "OEC",
  "oec.world": "OEC",
  "frontofficesports.com": "Front Office Sports",
  "immaculategrid.com": "Sports Reference",
  "playfootball.games": "Play Football Games",
  "geographys.com": "Geographys",
  "dailyround.org": "DailyRound",
  "poeltl.dunk.town": "Dunk Town",
  "zaratustra.itch.io": "Zaratustra on itch.io",
  "theatlantic.com": "The Atlantic",
  "washingtonpost.com": "The Washington Post",
  "latimes.com": "Los Angeles Times",
  "newyorker.com": "The New Yorker",
  "vox.com": "Vox",
  "statnews.com": "STAT",
  "fun.chicagotribune.com": "Chicago Tribune",
  "britannica.com": "Britannica",
  "netflix.com": "Netflix Puzzled",
  "puzzmo.com": "Puzzmo",
  "hankgreen.com": "Hank Green",
  "andrewt.net": "Andrew Taylor",
  "pzlgames.com": "PZL Games",
  "nga.gov": "National Gallery of Art",
  "beastacademy.com": "Beast Academy",
  "ted.com": "TED",
  "jeopardy.com": "Jeopardy!",
  "thrice.geekswhodrink.com": "Geeks Who Drink",
  "metazooa.com": "Trainwreck Labs",
  "flora.metazooa.com": "Trainwreck Labs",
  "elemingle.com": "Trainwreck Labs",
  "lessgames.com": "Lessgames",
  "harmonies.io": "Flatwhite Studios",
  "crosstune.io": "Flatwhite Studios",
  "histordle.com": "Histordle",
  "urbanstats.org": "Urban Stats",
  "chess.com": "Chess.com",
  "lichess.org": "Lichess",
  "jackli.gg": "Jack Li",
  "edhrec.com": "EDHREC",
  "vole.wtf": "Vole.wtf",
  "qntm.org": "qntm",
  "puzzmallow.com": "Puzzmallow",
  "nibble.games": "Nibble Games",
  "thinkygames.com": "Thinky Games",
  "solitaired.com": "Solitaired",
  "games.usatoday.com": "USA Today",
  "statt-land-song.ch": "Statt Land Song",
  "howlongtobeat.com": "HowLongToBeat",
  "planespottle.net": "Planespottle",
  "cardle.boxbox.autos": "Cardle",
  "realbirdfakebird.com": "Studio Folly",
  "rose.systems": "Rose Systems",
  "gumbo.systems": "Gumbo Systems",
  "guessdash.com": "GuessDash",
  "boxscore.email": "Boxscore",
  "icalledgame.hoopgrids.com": "HoopGrids",
  "flagdoku.com": "Flagdoku",
  "wafflegame.net": "Waffle Studio",
  "magnitudle.com": "Magnitudle",
  "techyonic.co": "Techyonic",
  "impliedampersand.itch.io": "Implied Ampersand",
  "pkyu.github.io": "Coastle",
  "malthesers.github.io": "Soulsborndle",
  "stardlegame.github.io": "Stardle",
  "kendisc.com": "KenDisc",
  "danielchasehooper.com": "Daniel Chase Hooper",
  "passportle.lordos.tech": "Passportle",
  "whodle.dixonary.co.uk": "Whodle",
  "synthia.space": "Synthia",
  "tck.mn": "tck.mn",
  "pedantle.certitudes.org": "Certitudes",
  "minecraftle.zachmanson.com": "Zach Manson",
  "mahjong-handle.update.sh": "Mahjong Handle",
  "geoguessr.com": "GeoGuessr",
};
const sources = games.map(([, , url]) => {
  const host = new URL("https://" + url).hostname.replace(/^www\./, "");
  if (url.startsWith("www.nytimes.com/athletic/")) return "The Athletic";
  if (host.endsWith(".teuteuf.fr")) return "Teuteuf Games";
  if (host.endsWith(".nerdlegame.com")) return "Nerdle";
  if (host.endsWith(".clevergoat.com")) return "Clever Goat";
  if (host.endsWith(".whentaken.com")) return "WhenTaken";
  if (host === "muhashi.com" || host.endsWith(".muhashi.com")) return "Muhashi";
  return publishers[host] ?? host;
});
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ");
const searchText = games.map((g, i) =>
  norm(
    [
      g[0],
      g[3],
      g[6],
      sources[i],
      cats[g[1]][0],
      g[2].split("/")[0],
      isArchive(g) ? "free archive" : "",
    ].join(" "),
  ),
);
function updateDate() {
  const now = new Date();
  $("time").textContent = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}
updateDate();
setInterval(updateDate, 60000);
function toast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.classList.add("show");
  clearTimeout(timeout);
  timeout = setTimeout(() => t.classList.remove("show"), 2100);
}
function saveButton(i) {
  const name = games[i][0],
    state = saved.has(name);
  const label = state
    ? "Remove " + name + " from favorites"
    : "Add " + name + " to favorites";
  return (
    '<button class="save" data-save="' +
    i +
    '" title="' +
    label +
    '" aria-label="' +
    label +
    '" aria-pressed="' +
    state +
    '">' +
    icon("heart") +
    "</button>"
  );
}
function link(i, extra) {
  const g = games[i],
    url = "https://" + g[extra ? 4 : 2];
  const [name, , , , , hint] = g;
  const type = isArchive(g) ? "Free archive" : "Free alternative";
  const title = extra
    ? type + " for " + name + " · " + hint + " · " + new URL(url).hostname
    : "Open " + name + " · " + new URL(url).hostname;
  const inside = extra
    ? icon(isArchive(g) ? "history" : "external-link") + type
    : name + icon("arrow-up-right");
  return (
    '<a class="' +
    (extra ? (isArchive(g) ? "archive" : "alt") : "play") +
    '" data-game="' +
    i +
    '" href="' +
    url +
    '" title="' +
    title +
    '" aria-label="' +
    title +
    '" target="_blank" rel="noopener noreferrer">' +
    inside +
    "</a>"
  );
}
function card(i) {
  const [name, c, url, desc, alt, hint] = games[i];
  const [color, svg] = art[name] || [
    "#f8db82",
    '<g transform="translate(44 24) scale(3)" fill="none" stroke="#222">' +
      icons[cats[c][1]] +
      "</g>",
  ];
  const note = hint.startsWith("From January")
    ? "Since 2025"
    : hint === "Selected past puzzles"
      ? "Selected"
      : hint === "Last 120 days"
        ? "120 days"
        : hint === "Last 90 days"
          ? "90 days"
          : hint.includes("short ad")
            ? "With ads"
            : alt === url
              ? "In game"
              : "";
  const extra = alt
    ? link(i, true) + (note ? '<span class="note">' + note + "</span>" : "")
    : '<span class="tag">' + icon(cats[c][1]) + cats[c][0] + "</span>";
  return (
    '<article class="card"><div class="cover" style="background-color:' +
    color +
    '"><svg viewBox="0 0 160 120" aria-hidden="true">' +
    svg +
    '</svg></div><div class="info"><div class="identity"><span class="source">' +
    sources[i] +
    "</span><h2>" +
    link(i, false) +
    "</h2></div><p>" +
    desc +
    '</p><div class="extra">' +
    extra +
    "</div></div>" +
    saveButton(i) +
    "</article>"
  );
}
function updateFavCount() {
  fav.querySelector("b").hidden = !saved.size;
  fav.querySelector("b").textContent = saved.size;
}
function render() {
  const terms = norm(search.value)
    .replace(/\blinked\s+in\b/g, "linkedin")
    .trim()
    .split(/\s+/);
  visible = games
    .map((g, i) => i)
    .filter((i) => {
      const g = games[i];
      return (
        (category === "all" || category === g[1]) &&
        (!onlySaved || saved.has(g[0])) &&
        (!onlyArchives || isArchive(g)) &&
        terms.every((t) => searchText[i].includes(t))
      );
    });
  if (sort.value === "az" || sort.value === "za")
    visible.sort(
      (a, b) =>
        games[a][0].localeCompare(games[b][0]) * (sort.value === "az" ? 1 : -1),
    );
  if (sort.value === "recent")
    visible.sort(
      (a, b) => (recent[games[b][0]] || 0) - (recent[games[a][0]] || 0),
    );
  $("#sorting").textContent = sort.selectedOptions[0].textContent;
  $("h1 span").textContent = onlySaved
    ? "Favorites"
    : category === "all"
      ? "All games"
      : cats[category][0];
  $("h1 small").textContent = visible.length;
  updateFavCount();
  fav.setAttribute("aria-pressed", onlySaved);
  archive.setAttribute("aria-checked", onlyArchives);
  $("#categories")
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", category === b.dataset.id));
  $("kbd").hidden = !!search.value;
  $("#clear").hidden = !search.value;
  $("#surprise").disabled = !visible.length;
  catalog.innerHTML = visible.map(card).join("");
  $("#empty").hidden = !!visible.length;
  const firstSave = onlySaved && !saved.size;
  $("#empty h2").textContent = firstSave
    ? "No favorites yet"
    : "No games found";
  $("#empty p").textContent = firstSave
    ? "Tap the heart on a game to save it here."
    : "Try a different search or clear your filters.";
}
$("#categories").innerHTML = Object.entries(cats)
  .map(
    ([id, [name, ic]]) =>
      '<button data-id="' + id + '">' + icon(ic) + name + "</button>",
  )
  .join("");
$("#categories").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) {
    category = b.dataset.id;
    render();
  }
};
function layout(v) {
  catalog.classList.toggle("list", v === "list");
  for (const id of ["grid", "list"])
    $("#" + id).setAttribute("aria-pressed", id === v);
}
for (const id of ["grid", "list"])
  $("#" + id).onclick = () => {
    layout(id);
    write("layout", id);
  };
function reset(favorites = false) {
  onlySaved = favorites;
  category = "all";
  search.value = "";
  onlyArchives = false;
  sort.value = "featured";
  render();
}
$(".brand").onclick = (e) => {
  e.preventDefault();
  reset();
};
fav.onclick = () => reset(!onlySaved);
archive.onclick = () => {
  onlyArchives = !onlyArchives;
  render();
};
$("#empty button").onclick = () => reset();
$("#clear").onclick = () => {
  search.value = "";
  render();
  search.focus();
};
search.oninput = render;
sort.onchange = render;
$("#top").onclick = () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  $(".brand").focus({ preventScroll: true });
};
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !e.ctrlKey &&
    !e.metaKey &&
    document.activeElement !== search
  ) {
    e.preventDefault();
    search.focus();
  }
  if (e.key === "Escape" && document.activeElement === search) {
    search.value = "";
    render();
    search.blur();
  }
});
function record(i) {
  recent[games[i][0]] = Date.now();
  write("plays", recent);
}
catalog.addEventListener("click", (e) => {
  const b = e.target.closest("[data-save]");
  if (b) {
    const i = Number(b.dataset.save),
      name = games[i][0],
      remove = saved.has(name);
    if (remove) saved.delete(name);
    else saved.add(name);
    toast(name + (remove ? " removed from favorites" : " added to favorites"));
    write("favorites", [...saved]);
    if (onlySaved) {
      const next = b
        .closest("article")
        .nextElementSibling?.querySelector(".save")?.dataset.save;
      render();
      (catalog.querySelector('[data-save="' + next + '"]') || fav).focus({
        preventScroll: true,
      });
    } else {
      b.outerHTML = saveButton(i);
      updateFavCount();
      catalog
        .querySelector('[data-save="' + i + '"]')
        .focus({ preventScroll: true });
    }
    return;
  }
  const a = e.target.closest("[data-game]");
  if (a) {
    record(+a.dataset.game);
    if (
      a.classList.contains("archive") &&
      games[a.dataset.game][2] === games[a.dataset.game][4]
    )
      toast(games[a.dataset.game][5]);
  }
});
$("#surprise").onclick = () => {
  if (!visible.length) return;
  const i = visible[Math.floor(Math.random() * visible.length)];
  record(i);
  window.open(
    "https://" + games[i][onlyArchives ? 4 : 2],
    "_blank",
    "noopener,noreferrer",
  );
  toast("Picked " + games[i][0]);
};
window.addEventListener("focus", () => {
  if (sort.value === "recent") render();
});
layout(load("layout", "grid"));
render();
