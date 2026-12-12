// Match ClassicPack.deal(seed:) exactly. The cover symbols are followed
// by the non-cover entries in Data.fruit, Data.animal or Data.candy order.
const ClassicChallenge = (() => {
  "use strict";
  const decks = {
    fruit: Array.from("🍌🍓🍇🍎🍐🍊🍋🍉🥝🍍🍑🍒🥭🫐🍈🥥🥑🍏"),
    animal: Array.from("🦊🐼🐯🐶🐱🐮🐷🐵🐰🐸🐨🦁🐻🐹🐭🐔🦄🦉"),
    candy: Array.from("🍭🍬🍩🍪🍫🧁🍰🍮🥧🎂🍦🍧🍨🍯🍡🍥🥨🧀"),
  };
  const packs = Object.keys(decks);

  // Stable per-symbol names, independent of shuffle or cover order.
  function faceAsset(symbol) {
    if (!packs.some(pack => decks[pack].includes(symbol))) return null;
    const id = Array.from(symbol, ch => ch.codePointAt(0).toString(16)).join("-");
    return "faces/" + id + ".webp";
  }
  function parse(search, now = Date.now()) {
    const q = new URLSearchParams(search);
    for (const key of q.keys()) if (q.getAll(key).length !== 1) return null;
    const integer = key => /^(0|[1-9]\d{0,9})$/.test(q.get(key)) ? Number(q.get(key)) : NaN;
    const seed = integer("seed"), flips = integer("flips");
    const size = q.get("size"), pack = q.get("pack"), day = q.get("day");
    if (q.get("classic") !== "1" || !Number.isInteger(seed) || seed > 2147483647 ||
        !packs.includes(pack) || !["2x2", "4x4", "4x6", "6x6"].includes(size)) return null;
    const [columns, rows] = size.split("x").map(Number);
    if (!Number.isInteger(flips) || flips % 2 || flips < columns * rows || flips > 999998) return null;
    if (day !== null) {
      const at = Date.parse(day + "T00:00:00Z");
      if (!/^\d{4}-\d\d-\d\d$/.test(day) || !Number.isFinite(at) ||
          new Date(at).toISOString().slice(0, 10) !== day ||
          at < Date.UTC(2022, 0, 1) || at > now || size !== "4x4" ||
          seed !== Number(day.replace(/-/g, "")) || packs[(at / 86400000) % 3] !== pack) return null;
    }
    const clean = new URLSearchParams({classic: "1", seed, size, pack, flips});
    if (day !== null) clean.set("day", day);
    return {seed, size, pack, flips, day, columns, rows, query: clean.toString()};
  }

  function deal({seed, columns, rows, pack}) {
    let state = seed % 2147483646 + 1;
    function shuffle(cards) {
      for (let n = cards.length; n > 1; n--) {
        state = state * 16807 % 2147483647;
        const index = state % n;
        [cards[index], cards[n - 1]] = [cards[n - 1], cards[index]];
      }
      return cards;
    }
    const deck = decks[pack];
    const selected = deck.slice(0, 3).concat(shuffle(deck.slice(3))).slice(0, columns * rows / 2);
    return shuffle(selected.concat(selected));
  }

  // Reject clicks on the same tile, during mismatch feedback or after a match.
  function game(challenge) {
    const cards = deal(challenge);
    const shown = new Set();
    let first = null, blocked = false, flips = 0;
    return {
      cards,
      get flips() { return flips; },
      get done() { return shown.size === cards.length && !blocked; },
      tap(index) {
        if (!Number.isInteger(index) || index < 0 || index >= cards.length ||
            shown.has(index) || blocked) return null;
        shown.add(index);
        flips++;
        if (first === null) {
          first = index;
          return {type: "reveal"};
        }
        const other = first;
        first = null;
        if (cards[other] === cards[index]) return {type: "pair", other};
        blocked = true;
        return {type: "miss", other, hide() {
          shown.delete(index);
          shown.delete(other);
          blocked = false;
        }};
      },
    };
  }

  return {parse, deal, game, faceAsset};
})();
if (typeof module !== "undefined") module.exports = ClassicChallenge;
