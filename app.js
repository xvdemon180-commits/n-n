(() => {
  "use strict";

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  const pageIds = [
    "home", "clues", "universe", "memories", "timeline", "letters",
    "comics", "stars", "birthday", "games", "future", "surprise",
    "movie", "ending"
  ];

  const pageNames = [
    "HOME", "THE BEGINNING", "OUR UNIVERSE", "MEMORY ARCHIVE",
    "OUR TIMELINE", "LETTERS", "COMIC FILES", "CONSTELLATION",
    "BIRTHDAY", "PLAY TIME", "NEXT CHAPTER", "A LITTLE SECRET",
    "THE MOVIE", "SECRET CHAPTER"
  ];

  const progressKey = "nn-260326-progress-v3";
  const defaultProgress = {
    clues: [],
    visited: ["home"],
    secretUnlocked: false
  };

  let progress = loadProgress();
  let currentPage = "home";
  let isTransitioning = false;
  let catchInterval = null;
  let catchTimeout = null;
  let catchScore = 0;
  let catchSeconds = 15;
  let catchRunning = false;

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(progressKey));
      if (saved && Array.isArray(saved.visited) && Array.isArray(saved.clues)) {
        return { ...defaultProgress, ...saved };
      }
    } catch (error) {
      console.warn("Could not load progress:", error);
    }
    return { ...defaultProgress };
  }

  function saveProgress() {
    try {
      localStorage.setItem(progressKey, JSON.stringify(progress));
    } catch (error) {
      console.warn("Could not save progress:", error);
    }
  }

  function getPage(id) {
    return document.getElementById(id);
  }

  function updateNavigation() {
    const index = pageIds.indexOf(currentPage);
    const label = $("#chapterLabel");
    const prev = $("#prevPage");
    const next = $("#nextPage");

    if (label) {
      const number = String(index + 1).padStart(2, "0");
      label.textContent = `${number} / ${pageIds.length} · ${pageNames[index]}`;
    }

    if (prev) prev.disabled = index <= 0;
    if (next) next.disabled = index >= pageIds.length - 1;
  }

  function showPage(id, animate = true) {
    if (!pageIds.includes(id) || isTransitioning || id === currentPage) return;

    const target = getPage(id);
    const wipe = $("#pageWipe");
    if (!target) return;

    const color = target.dataset.color || "#182638";

    const finishNavigation = () => {
      $$(".page").forEach(page => page.classList.remove("active"));

      target.classList.add("active");
      currentPage = id;

      document.body.style.backgroundColor = color;
      document.documentElement.style.backgroundColor = color;

      progress.visited = [...new Set([...progress.visited, id])];
      checkSecretUnlock();
      saveProgress();
      updateNavigation();

      window.scrollTo({ top: 0, behavior: "instant" });
      updateBirthdayCountdown();
      updateAnniversaryCountdown();

      if (id === "ending") {
        progress.secretUnlocked = true;
        saveProgress();
      }
    };

    if (!animate || !wipe) {
      finishNavigation();
      return;
    }

    isTransitioning = true;
    wipe.style.setProperty("--wipe-color", color);
    wipe.classList.remove("run");
    void wipe.offsetWidth;
    wipe.classList.add("run");

    window.setTimeout(() => {
      finishNavigation();
    }, 390);

    window.setTimeout(() => {
      wipe.classList.remove("run");
      isTransitioning = false;
    }, 880);
  }

  function checkSecretUnlock() {
    const required = [
      "memories", "timeline", "letters", "comics",
      "stars", "birthday", "games", "future", "surprise"
    ];

    const unlocked = required.every(id => progress.visited.includes(id));
    progress.secretUnlocked = unlocked;

    const endingCard = $('[data-go="ending"]');
    if (endingCard) endingCard.classList.toggle("hidden", !unlocked);
  }

  // Navigation buttons
  $$("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
      const destination = button.dataset.go;
      if (destination === "ending" && !progress.secretUnlocked) return;
      showPage(destination);
    });
  });

  $("#prevPage")?.addEventListener("click", () => {
    const index = pageIds.indexOf(currentPage);
    if (index > 0) showPage(pageIds[index - 1]);
  });

  $("#nextPage")?.addEventListener("click", () => {
    const index = pageIds.indexOf(currentPage);
    if (index < pageIds.length - 1) {
      const next = pageIds[index + 1];
      if (next !== "ending" || progress.secretUnlocked) showPage(next);
    }
  });

  // Clues
  const clueCards = $$(".clue-card");

  function updateClues() {
    clueCards.forEach(card => {
      const number = Number(card.dataset.clue);
      card.classList.toggle("open", progress.clues.includes(number));
    });

    const count = progress.clues.length;
    const status = $("#clueProgress");
    const enter = $("#enterWorld");

    if (status) {
      status.textContent = count === 3
        ? "اكتملت الإشارات الثلاث. صار عالمنا جاهزًا."
        : `اكتشفتِ ${count} من 3 إشارات.`;
    }

    if (enter) enter.disabled = count < 3;
  }

  clueCards.forEach(card => {
    card.addEventListener("click", () => {
      const number = Number(card.dataset.clue);
      if (!progress.clues.includes(number)) {
        progress.clues.push(number);
        progress.clues.sort((a, b) => a - b);
        saveProgress();
        updateClues();
      }
    });
  });

  $("#enterWorld")?.addEventListener("click", () => {
    if (progress.clues.length === 3) showPage("universe");
  });

  updateClues();
  checkSecretUnlock();

  // Letters
  const letters = {
    miss: {
      title: "لما تشتاقين...",
      text: `يا نورا،

      لو وصلتي لهذه الرسالة لأنك تشتاقين، فأحب أقول لك إن المسافة أو انشغال الأيام ما يلغي قيمة الأشخاص عندنا.

      خذي نفسًا، وابتسمي شوي. تذكري الأشياء الحلوة، والأحاديث التي جعلت يومك أخف، واللحظات التي تستحق أن نرجع لها.

      أتمنى أن يكون يومك لطيفًا، وأن تجدي دائمًا سببًا صغيرًا يفرح قلبك.`
    },
    sad: {
      title: "في الأيام الصعبة...",
      text: `نورا،

      مو لازم تكونين بخير طول الوقت، ومو لازم تملكين إجابة لكل شيء الآن.

      خذي وقتك. ارتاحي إذا تعبتي، وابدئي من جديد إذا احتجتي. يوم سيئ لا يعني حياة سيئة، وتعثر واحد لا يقلل من كل الأشياء الجميلة التي فيك.

      أتمنى أن تتعاملي مع نفسك بلطف، مثلما تتعاملين مع الأشخاص الذين تحبينهم.

      أنتِ تستحقين الهدوء والراحة والفرح.`
    },
    smile: {
      title: "لما تكونين مبسوطة...",
      text: `يا أجمل نورا،

      أتمنى أن تطول هذه اللحظة، وأن يكون يومك مليئًا بالأشياء التي تحبينها.

      لا تقللي من قيمة فرحتك مهما كان سببها بسيطًا. الأغاني، الضحكات، الإنجازات الصغيرة، أو حتى يوم هادئ بلا مشاكل.

      احتفظي بهذا الشعور، واصنعي منه ذكرى ترجعين لها عندما تحتاجين ابتسامة جديدة.`
    },
    future: {
      title: "رسالة من اليوم إلى المستقبل...",
      text: `إلى نورا في الأيام القادمة،

      أتمنى أنك ما زلتِ تلاحقين أحلامك، وتكتشفين أشياء جديدة، وتمنحين نفسك فرصة لتجربة ما تحبين.

      أتمنى أن تكوني فخورة بالطريق الذي قطعتيه، حتى بالأيام التي لم تكن سهلة.

      لا تنسي الأشياء التي تحبينها، ولا تتخلي عن فضولك تجاه العالم.

      هذه الصفحة تذكير بسيط بأن أمامك الكثير من اللحظات الجميلة التي لم تحدث بعد.`
    }
  };

  $$(".letter-card").forEach(card => {
    card.addEventListener("click", () => {
      const letter = letters[card.dataset.letter];
      if (!letter) return;

      $("#letterTitle").textContent = letter.title;
      $("#letterText").textContent = letter.text;
      $("#letterPaper").classList.remove("hidden");
      $("#letterPaper").scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });

  $("#closeLetter")?.addEventListener("click", () => {
    $("#letterPaper").classList.add("hidden");
  });

  // Constellation
  $$("[data-star]").forEach(star => {
    star.addEventListener("click", () => {
      $("#starMessage").textContent = star.dataset.star;
    });
  });

  // Surprise
  $("#giftBtn")?.addEventListener("click", () => {
    $("#giftReveal").classList.remove("hidden");
    $("#giftBtn").classList.add("hidden");
  });

  // Memory matching game
  const symbols = ["☾", "✦", "♡", "✧", "❀", "☆"];
  let deck = [];
  let selectedTiles = [];
  let matchedPairs = 0;
  let moves = 0;
  let gameLocked = false;

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function updateGameStatus() {
    const status = $("#gameStatus");
    if (!status) return;

    status.textContent = `الحركات: ${moves} · الأزواج: ${matchedPairs}/6`;

    if (matchedPairs === 6) {
      status.textContent = `أحسنتِ! اكتملت اللعبة في ${moves} حركة. ✦`;
    }
  }

  function startMemoryGame() {
    const board = $("#memoryGame");
    if (!board) return;

    deck = shuffle([...symbols, ...symbols]);
    selectedTiles = [];
    matchedPairs = 0;
    moves = 0;
    gameLocked = false;
    board.innerHTML = "";

    deck.forEach((symbol, index) => {
      const tile = document.createElement("button");
      tile.className = "memory-tile";
      tile.type = "button";
      tile.textContent = "?";
      tile.dataset.index = String(index);
      tile.setAttribute("aria-label", "بطاقة مخفية");
      tile.addEventListener("click", () => flipTile(tile, symbol));
      board.appendChild(tile);
    });

    updateGameStatus();
  }

  function flipTile(tile, symbol) {
    if (gameLocked || tile.classList.contains("matched") ||
        selectedTiles.some(item => item.tile === tile) ||
        selectedTiles.length >= 2) return;

    tile.textContent = symbol;
    tile.setAttribute("aria-label", symbol);
    tile.classList.add("revealed");
    selectedTiles.push({ tile, symbol });

    if (selectedTiles.length === 2) {
      moves++;

      const [first, second] = selectedTiles;

      if (first.symbol === second.symbol) {
        first.tile.classList.add("matched");
        second.tile.classList.add("matched");
        selectedTiles = [];
        matchedPairs++;
        updateGameStatus();
      } else {
        gameLocked = true;
        updateGameStatus();

        window.setTimeout(() => {
          first.tile.textContent = "?";
          second.tile.textContent = "?";
          first.tile.setAttribute("aria-label", "بطاقة مخفية");
          second.tile.setAttribute("aria-label", "بطاقة مخفية");
          first.tile.classList.remove("revealed");
          second.tile.classList.remove("revealed");
          selectedTiles = [];
          gameLocked = false;
        }, 750);
      }
    }
  }

  $("#resetGame")?.addEventListener("click", startMemoryGame);
  startMemoryGame();

  // Catch the star game
  function placeCatchStar() {
    const area = $("#catchArea");
    if (!area || !catchRunning) return;

    area.innerHTML = "";
    const star = document.createElement("button");
    star.type = "button";
    star.className = "catch-star";
    star.textContent = "✦";

    const maxX = Math.max(0, area.clientWidth - 45);
    const maxY = Math.max(0, area.clientHeight - 45);

    star.style.left = `${Math.random() * maxX}px`;
    star.style.top = `${Math.random() * maxY}px`;

    star.addEventListener("click", () => {
      if (!catchRunning) return;
      catchScore++;
      $("#catchStatus").textContent = `النقاط: ${catchScore}`;
      placeCatchStar();
    });

    area.appendChild(star);
  }

  function stopCatchGame() {
    catchRunning = false;
    clearInterval(catchInterval);
    clearTimeout(catchTimeout);
    $("#catchArea").innerHTML = "<span>✦</span>";
    $("#startCatch").textContent = "العب مرة ثانية";
    $("#catchStatus").textContent = `انتهى الوقت! مجموع نقاطك: ${catchScore}`;
    $("#catchTime").textContent = "الوقت: 0";
  }

  $("#startCatch")?.addEventListener("click", () => {
    if (catchRunning) return;

    clearInterval(catchInterval);
    clearTimeout(catchTimeout);

    catchScore = 0;
    catchSeconds = 15;
    catchRunning = true;

    $("#catchStatus").textContent = "النقاط: 0";
    $("#catchTime").textContent = "الوقت: 15";
    $("#startCatch").textContent = "التحدي جارٍ...";
    placeCatchStar();

    catchInterval = window.setInterval(() => {
      catchSeconds--;
      $("#catchTime").textContent = `الوقت: ${catchSeconds}`;

      if (catchSeconds <= 0) stopCatchGame();
    }, 1000);
  });

  // Countdown helper
  function getCountdown(targetDate) {
    const difference = targetDate.getTime() - Date.now();

    if (difference <= 0) return "THE DAY IS HERE ✦";

    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference % 86400000) / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    return `${days}d · ${hours}h · ${minutes}m · ${seconds}s`;
  }

  function updateBirthdayCountdown() {
    const element = $("#birthdayCountdown");
    if (!element) return;
    element.textContent = getCountdown(new Date(2027, 2, 20, 0, 0, 0));
  }

  function updateAnniversaryCountdown() {
    const element = $("#anniversaryCountdown");
    if (!element) return;
    element.textContent = getCountdown(new Date(2027, 2, 26, 0, 0, 0));
  }

  updateBirthdayCountdown();
  updateAnniversaryCountdown();
  window.setInterval(() => {
    updateBirthdayCountdown();
    updateAnniversaryCountdown();
  }, 1000);

  // Optional audio control: no audio file is bundled, so this remains safe.
  const audio = $("#ambientAudio");
  const soundButton = $("#soundBtn");

  soundButton?.addEventListener("click", async () => {
    if (!audio) return;

    if (!audio.getAttribute("src")) {
      soundButton.textContent = "♪";
      soundButton.title = "لا يوجد ملف صوتي مضاف";
      return;
    }

    try {
      if (audio.paused) {
        await audio.play();
        soundButton.textContent = "♫";
      } else {
        audio.pause();
        soundButton.textContent = "♪";
      }
    } catch (error) {
      console.warn("Audio playback was blocked:", error);
    }
  });

  // Start on the home page
  document.body.style.backgroundColor = getPage("home")?.dataset.color || "#182638";
  updateNavigation();
})();
