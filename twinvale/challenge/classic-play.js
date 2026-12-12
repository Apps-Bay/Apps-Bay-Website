// Browser play is local. Only the canonical challenge query passes to the app.
function mountClassic(challenge, language, title) {
  "use strict";
  const copy = {
    en: ["Friend's flips", "Your flips", "Card", "Matched", "You win!", "A tie!", "Your friend used fewer flips", "Play again"],
    zh: ["好友翻牌", "你的翻牌", "卡牌", "已配对", "你赢了！", "平局！", "好友翻牌更少，再试一次吧！", "再玩一次"],
    zhHant: ["好友翻牌", "你的翻牌", "卡牌", "已配對", "你贏了！", "平手！", "好友翻牌更少，再試一次吧！", "再玩一次"],
    ja: ["友だちのめくった枚数", "めくった枚数", "カード", "ペア成立", "あなたの勝ち！", "引き分け！", "友だちのほうが少ない枚数でした", "もう一度"],
    ko: ["친구가 뒤집은 횟수", "내가 뒤집은 횟수", "카드", "짝 맞춤", "이겼어요!", "무승부!", "친구가 더 적게 뒤집었어요", "다시 하기"],
    fr: ["Cartes retournées par ton ami", "Tes cartes retournées", "Carte", "Paire trouvée", "Tu as gagné !", "Égalité !", "Ton ami a retourné moins de cartes", "Rejouer"],
    es: ["Volteos de tu amigo", "Tus volteos", "Carta", "Pareja", "¡Ganaste!", "¡Empate!", "Tu amigo usó menos volteos", "Jugar otra vez"],
    hi: ["दोस्त के पलटने की संख्या", "आपके पलटने की संख्या", "पत्ता", "जोड़ी मिली", "आप जीत गए!", "बराबरी!", "दोस्त ने कम बार पत्ते पलटे", "फिर खेलें"],
    ar: ["قلبات صديقك", "قلباتك", "بطاقة", "تم التطابق", "فزت!", "تعادل!", "قلب صديقك بطاقات أقل", "العب مجددًا"],
  };
  const [target, flips, card, paired, win, tie, lose, again] = copy[language] || copy.en;
  const el = id => document.getElementById(id);
  document.body.classList.add("classic");
  el("classic").classList.remove("hidden");
  el("brand").textContent = "Twinvale";
  document.title = title + " · Twinvale";
  el("classicTitle").textContent = title;
  el("classicTarget").textContent = target + " · " + challenge.flips;
  el("instructions").textContent = {
    en: "Tap two cards to find a pair.",
    zh: "点两张牌，找出相同的一对。",
    zhHant: "點兩張牌，找出相同的一對。",
    ja: "カードを2枚めくってペアを探そう。",
    ko: "카드를 두 장 눌러 짝을 찾으세요.",
    fr: "Retourne deux cartes pour trouver une paire.",
    es: "Toca dos cartas para encontrar una pareja.",
    hi: "जोड़ी ढूँढने के लिए दो पत्तों पर टैप करें।",
    ar: "اضغط على بطاقتين للعثور على زوج.",
  }[language];
  el("boardSize").textContent = challenge.size.replace("x", " × ") +
    (challenge.day ? " · " + challenge.day : "");
  const board = el("board"), retry = el("retry");
  board.style.setProperty("--columns", String(challenge.columns));
  retry.textContent = again;
  retry.addEventListener("click", () => { play(); board.firstChild.focus(); });

  function play() {
    const game = ClassicChallenge.game(challenge);
    retry.classList.add("hidden");
    el("verdict").textContent = "";
    el("score").textContent = flips + " · 0";
    board.replaceChildren();
    const tiles = game.cards.map((symbol, index) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.addEventListener("click", () => {
        const event = game.tap(index);
        if (!event) return;
        draw(index, "up");
        el("score").textContent = flips + " · " + game.flips;
        if (event.type === "miss") {
          setTimeout(() => {
            event.hide();
            draw(event.other, "");
            draw(index, "");
          }, 950);
        } else if (event.type === "pair") {
          draw(index, "pair");
          draw(event.other, "pair");
          if (game.done) {
            el("verdict").textContent = game.flips === challenge.flips ? tie :
              game.flips < challenge.flips ? win : lose;
            retry.classList.remove("hidden");
          }
        }
      });
      board.appendChild(tile);
      return tile;
    });
    // The browser only requests the art needed for this deal. Keep a face
    // detached until revealed, including its accessible description.
    const faces = game.cards.map((symbol, index) => {
      const path = ClassicChallenge.faceAsset(symbol);
      if (!path) return null;
      const image = new Image();
      image.alt = "";
      image.draggable = false;
      image.onload = () => {
        // A slow download must never turn a hidden card face up again.
        const tile = tiles[index];
        if (tile.textContent === symbol) tile.replaceChildren(image);
      };
      image.src = path;
      return image;
    });

    function draw(index, state) {
      const tile = tiles[index];
      tile.className = "tile " + state;
      const face = faces[index];
      if (state && face && face.complete && face.naturalWidth) {
        tile.replaceChildren(face);
      } else {
        // Also works offline, during loading and without WebP support.
        tile.textContent = state ? game.cards[index] : "?";
      }
      tile.setAttribute("aria-label", card + " " + (index + 1) +
        (state ? " · " + game.cards[index] : "") + (state === "pair" ? " · " + paired : ""));
      tile.setAttribute("aria-disabled", String(Boolean(state)));
    }
    tiles.forEach((_, index) => draw(index, ""));
  }

  play();
}
