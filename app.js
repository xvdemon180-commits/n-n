(() => {
  "use strict";

  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];

  const pages = [
    "home", "clues", "universe", "memories", "timeline", "letters",
    "comics", "stars", "birthday", "games", "future", "surprise",
    "movie", "ending"
  ];

  const colors = {
    home: "#26394b", clues: "#987b7b", universe: "#788b80",
    memories: "#a18b70", timeline: "#8b7772", letters: "#a77f82",
    comics: "#64768a", stars: "#28364b", birthday: "#9b7779",
    games: "#78877c", future: "#596c78", surprise: "#8e7376",
    movie: "#303b4d", ending: "#182638"
  };

  const progressKey = "nn-260326-progress-v4";
  const defaultProgress = { clues: [], visited: ["home"], secretUnlocked: false };

  let progress;
  try {
    progress = { ...defaultProgress, ...JSON.parse(localStorage.getItem(progressKey) || "{}") };
    if (!Array.isArray(progress.clues)) progress.clues = [];
    if (!Array.isArray(progress.visited)) progress.visited = ["home"];
  } catch {
    progress = { ...defaultProgress };
  }

  let currentPage = "home";
  let transitioning = false;
  let language = localStorage.getItem("nn-language") || "ar";

  const save = () => {
    try { localStorage.setItem(progressKey, JSON.stringify(progress)); } catch {}
  };

  const translations = {
    "A WORLD THAT BELONGS TO US": "عالم ينتمي إلينا",
    "Some stories": "بعض الحكايات",
    "feel like home.": "تشبه الوطن.",
    "SCROLL THROUGH OUR LITTLE UNIVERSE": "تجوّل في عالمنا الصغير",
    "ابدئي الحكاية": "Begin our story",
    "كل حكاية لها": "Every story has",
    "ثلاث إشارات.": "three clues.",
    "قبل ما ندخل عالمنا، خلينا نرجع للحظة صغيرة. ثلاث إشارات، وكل واحدة تذكّرنا بشيء من الحكاية.": "Before entering our world, let's return to a little moment. Three clues, each holding a piece of our story.",
    "البداية": "The Beginning",
    "كل شيء يبدأ بلحظة.": "Everything starts with a moment.",
    "التفاصيل": "The Details",
    "أشياء صغيرة، ومعنى كبير.": "Little things, a bigger meaning.",
    "السبب": "The Reason",
    "الشخص الذي يجعلها مختلفة.": "The person who makes it different.",
    "الدخول إلى عالمنا": "Enter Our World",
    "عالم صغير،": "A little world,",
    "وتفاصيل لا تنتهي.": "with endless details.",
    "هذا المكان ليس مجرد صفحات. هو دفتر مفتوح، فيه أشياء نحبها، وأشياء نتذكرها، وأشياء ما زلنا ننتظر أن نعيشها.": "This is more than a collection of pages. It is an open journal of things we love, memories we keep, and moments we have yet to live.",
    "صندوق الذكريات": "Memory Archive",
    "صور، لحظات، وأشياء لا نريد نسيانها.": "Photos, moments, and things we never want to forget.",
    "خط الحكاية": "Our Timeline",
    "من أول يوم، إلى كل يوم قادم.": "From the first day to every day ahead.",
    "رسائل لكِ": "Letters for You",
    "كلمات لكل مزاج ولكل وقت.": "Words for every mood and moment.",
    "عالم نورا": "Noura's Universe",
    "كل العوالم والشخصيات التي تحبينها.": "All the worlds and characters you love.",
    "سماء خاصة": "Our Constellation",
    "نجوم صغيرة تحمل أسماء ومعاني.": "Little stars with names and meanings.",
    "يومكِ المميز": "Your Special Day",
    "وقت اللعب": "Play Time",
    "تحديات صغيرة للمرح.": "Little challenges just for fun.",
    "ما ينتظرنا": "What's Ahead",
    "أشياء كثيرة لم تحدث بعد.": "So many things are yet to happen.",
    "شيء مخبأ": "A Little Secret",
    "بعض الأشياء لا تظهر من أول مرة.": "Some things reveal themselves later.",
    "لحظات تستحق": "Moments Worth",
    "أن تبقى.": "Keeping.",
    "يمكن الصور ما تحكي كل شيء، لكنها ترجع لنا إحساس اللحظة. وهذا الأرشيف مساحة لكل ذكرى نحب نرجع لها.": "Photos may not tell the whole story, but they bring back the feeling. This archive is a place for every memory we want to revisit.",
    "تفصيل صغير من حكايتنا.": "A little detail from our story.",
    "بعض اللحظات لا تحتاج شرحًا.": "Some moments need no explanation.",
    "ذكرى تستحق مكانها.": "A memory worth keeping.",
    "أشياء قد تبدو عادية، لكنها ليست كذلك.": "Things that may look ordinary, but aren't.",
    "وما زال في الألبوم متسع.": "There is still room in this album.",
    "من هنا": "This Is Where",
    "بدأت الحكاية.": "Our Story Began.",
    "ليس المهم أن نعرف كل ما سيحدث. يكفي أننا نعرف أين بدأت هذه الصفحة.": "We don't need to know everything that will happen. It is enough to know where this page began.",
    "يوم ميلادكِ": "Your Birthday",
    "التفاصيل الصغيرة": "The Little Things",
    "الأحاديث، الضحكات، اللحظات العادية، وكل شيء جعل الأيام تحمل معنى مختلفًا.": "Conversations, laughter, ordinary moments, and everything that made the days mean more.",
    "الفصول القادمة": "The Chapters Ahead",
    "هناك صفحات لم نكتبها بعد. وهذا أجمل ما في الحكاية.": "There are pages we haven't written yet. That is the beautiful part.",
    "افتحي الرسالة": "Open the Letter",
    "التي تشبه يومكِ.": "That Matches Your Day.",
    "أحيانًا نحتاج كلمة، وأحيانًا نحتاج تذكيرًا، وأحيانًا نحتاج فقط أن نعرف أن هناك شخصًا يتمنى لنا الخير.": "Sometimes we need a kind word, a reminder, or simply to know someone wishes us well.",
    "لما تشتاقين": "When You Miss Me",
    "لما يكون يومك صعب": "On a Difficult Day",
    "لما تكونين مبسوطة": "When You're Happy",
    "للمستقبل": "For the Future",
    "كل سنة وأنتِ بخير يا نورا. أتمنى أن تكون السنوات القادمة مليئة بالأشياء التي تحبينها، والفرص التي تستحقينها، واللحظات التي تجعلك فخورة بنفسك.": "Happy birthday, Noura. May the years ahead be filled with the things you love, opportunities you deserve, and moments that make you proud of yourself.",
    "استراحة صغيرة،": "A Little Break,",
    "وتحدي لطيف.": "A Little Challenge.",
    "ما كل شيء لازم يكون جدي. هنا مساحة للعب، للتجربة، ولشوية منافسة ودية.": "Not everything has to be serious. This is a space to play, experiment, and enjoy a little friendly competition.",
    "اختبري ذاكرتك": "Test Your Memory",
    "افتحي البطاقات وابحثي عن الأزواج المتطابقة.": "Flip the cards and find the matching pairs.",
    "إعادة اللعب": "Play Again",
    "التقطي النجمة": "Catch the Star",
    "اضغطي على النجمة كلما ظهرت، واجمعي أكبر عدد خلال 15 ثانية.": "Tap the star whenever it appears. Collect as many as you can in 15 seconds.",
    "ابدئي التحدي": "Start Challenge",
    "لم نصل للنهاية،": "We're Not at the End,",
    "نحن في البداية.": "We're Just Beginning.",
    "في المستقبل، قد نكتشف أماكن جديدة، نجرب أشياء لم نفكر فيها، ونضيف ذكريات لم تكن موجودة في هذا الأرشيف بعد.": "In the future, we may discover new places, try things we never imagined, and add memories that have not yet found their place in this archive.",
    "أماكن جديدة": "New Places",
    "مدن، شوارع، مقاهٍ، ومغامرات تستحق أن تُعاش.": "Cities, streets, cafés, and adventures worth experiencing.",
    "أشياء نتعلمها": "Things We'll Learn",
    "أفكار جديدة، مهارات، وأحلام نقترب منها خطوة خطوة.": "New ideas, skills, and dreams we'll approach one step at a time.",
    "ذكريات إضافية": "More Memories",
    "صور وفيديوهات وقصص ستجد مكانها هنا يومًا ما.": "Photos, videos, and stories that will find their place here one day.",
    "هناك شيء": "There Is Something",
    "لكِ وحدكِ.": "Just for You.",
    "ليس كل شيء يحتاج سببًا. أحيانًا نخبئ شيئًا جميلًا لمجرد أننا نريد أن نرى ابتسامة شخص نحبه.": "Not everything needs a reason. Sometimes we hide something lovely just to see someone we love smile.",
    "افتحي المفاجأة": "Open Your Surprise",
    "لو كانت حكايتنا": "If Our Story Were",
    "فيلمًا...": "A Movie...",
    "لن نعرف شكل كل مشهد قادم، لكن يمكننا أن نترك مساحة للمفاجآت. بعض القصص أجمل عندما لا نعرف نهايتها من البداية.": "We may not know what every coming scene looks like, but we can leave room for surprises. Some stories are better when we don't know the ending.",
    "هذه ليست": "This Is Not",
    "النهاية.": "The End.",
    "وصلتِ إلى آخر صفحة في هذا الإصدار، لكن الحكاية نفسها لا تنتهي هنا. هناك أشياء لا تستطيع أي صفحة أن تحتويها، وأيام لم تأتِ بعد، وذكريات تنتظر أن نصنعها.": "You've reached the last page of this edition, but our story doesn't end here. Some things are too big for any page, some days are still ahead, and some memories are waiting for us to make them.",
    "العودة إلى البداية ↗": "Back to the Beginning ↗",
    "اختاري نجمة لتكتشفي رسالتها.": "Choose a star to discover its message.",
    "كل بداية جميلة تستحق أن نتذكرها.": "Every beautiful beginning deserves to be remembered.",
    "وجودك يضيف للتفاصيل معنى مختلفًا.": "Your presence gives the little details a different meaning.",
    "لا تنسي أن لكِ مكانًا خاصًا في هذه الحكاية.": "Never forget that you have a special place in this story.",
    "الأيام القادمة تحمل فرصًا جديدة للفرح.": "The days ahead hold new chances for happiness.",
    "بعض الأشخاص يشبهون النجوم؛ يتركون أثرًا حتى من بعيد.": "Some people are like stars; they leave a mark even from afar.",
    "هذه السماء تذكير بأن الحكاية ما زالت مستمرة.": "This sky is a reminder that our story is still unfolding."
  };

  // Capture the original Arabic text once, then translate individual text nodes.
  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeValue.trim()) {
      textNodes.push({ node, original: node.nodeValue.trim() });
    }
  }

  function translatePage() {
    const english = language === "en";
    document.documentElement.lang = english ? "en" : "ar";
    document.documentElement.dir = english ? "ltr" : "rtl";

    textNodes.forEach(item => {
      const original = item.original;
      const translated = translations[original];
      item.node.nodeValue = item.node.nodeValue.replace(
        original,
        english && translated ? translated : original
      );
    });

    // Restore and reapply translations without accumulating changes.
    if (!english) {
      textNodes.forEach(item => { item.node.nodeValue = item.original; });
    } else {
      textNodes.forEach(item => {
        if (translations[item.original]) item.node.nodeValue = item.node.nodeValue.replace(item.original, translations[item.original]);
      });
    }

    const toggle = $("#languageToggle");
    if (toggle) toggle.textContent = english ? "العربية" : "English";
    localStorage.setItem("nn-language", language);
    updateNavigation();
    updateClues();
    updateGameStatus();
  }

  function installLanguageButton() {
    const actions = $(".top-actions");
    if (!actions || $("#languageToggle")) return;
    const button = document.createElement("button");
    button.id = "languageToggle";
    button.className = "icon-button language-button";
    button.type = "button";
    button.textContent = language === "en" ? "العربية" : "English";
    button.addEventListener("click", () => {
      language = language === "ar" ? "en" : "ar";
      translatePage();
    });
    actions.prepend(button);
  }

  function updateNavigation() {
    const index = pages.indexOf(currentPage);
    const label = $("#chapterLabel");
    if (label) {
      const names = language === "en"
        ? ["HOME", "THE BEGINNING", "OUR UNIVERSE", "MEMORY ARCHIVE", "OUR TIMELINE", "LETTERS", "COMIC FILES", "CONSTELLATION", "BIRTHDAY", "PLAY TIME", "NEXT CHAPTER", "A LITTLE SECRET", "THE MOVIE", "SECRET CHAPTER"]
        : ["الرئيسية", "البداية", "عالمنا", "الذكريات", "خط الحكاية", "الرسائل", "عالم نورا", "النجوم", "عيد الميلاد", "الألعاب", "المستقبل", "المفاجأة", "الفيلم", "النهاية"];
      label.textContent = `${String(index + 1).padStart(2, "0")} / 14 · ${names[index]}`;
    }
    if ($("#prevPage")) $("#prevPage").disabled = index <= 0;
    if ($("#nextPage")) $("#nextPage").disabled = index >= pages.length - 1;
  }

  function checkSecret() {
    const required = ["memories", "timeline", "letters", "comics", "stars", "birthday", "games", "future", "surprise"];
    progress.secretUnlocked = required.every(id => progress.visited.includes(id));
    const endingButton = $('[data-go="ending"]');
    if (endingButton) endingButton.classList.toggle("hidden", !progress.secretUnlocked);
  }

  function showPage(id, animate = true) {
    if (!pages.includes(id) || transitioning || id === currentPage) return;
    if (id === "ending" && !progress.secretUnlocked) return;

    const target = document.getElementById(id);
    const wipe = $("#pageWipe");
    if (!target) return;

    const color = colors[id] || target.dataset.color || "#182638";
    const finish = () => {
      $$(".page").forEach(page => page.classList.remove("active"));
      target.classList.add("active");
      currentPage = id;
      document.body.style.backgroundColor = color;
      document.documentElement.style.backgroundColor = color;
      document.querySelector(".topbar").style.backgroundColor = color + "dd";
      document.querySelector(".bottom-nav").style.backgroundColor = color + "dd";
      progress.visited = [...new Set([...progress.visited, id])];
      checkSecret();
      save();
      updateNavigation();
      window.scrollTo({ top: 0, behavior: "instant" });
    };

    if (!animate || !wipe) {
      finish();
      return;
    }

    transitioning = true;
    wipe.style.setProperty("--wipe-color", color);
    wipe.classList.remove("run");
    void wipe.offsetWidth;
    wipe.classList.add("run");

    setTimeout(finish, 390);
    setTimeout(() => {
      wipe.classList.remove("run");
      transitioning = false;
    }, 880);
  }

  $$("[data-go]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.go));
  });

  $("#prevPage")?.addEventListener("click", () => {
    const i = pages.indexOf(currentPage);
    if (i > 0) showPage(pages[i - 1]);
  });

  $("#nextPage")?.addEventListener("click", () => {
    const i = pages.indexOf(currentPage);
    if (i < pages.length - 1) showPage(pages[i + 1]);
  });

  const clueCards = $$(".clue-card");

  function updateClues() {
    clueCards.forEach(card => {
      card.classList.toggle("open", progress.clues.includes(Number(card.dataset.clue)));
    });
    const count = progress.clues.length;
    const status = $("#clueProgress");
    if (status) status.textContent = language === "en"
      ? `${count} of 3 clues discovered.`
      : count === 3 ? "اكتملت الإشارات الثلاث. صار عالمنا جاهزًا." : `اكتشفتِ ${count} من 3 إشارات.`;
    if ($("#enterWorld")) $("#enterWorld").disabled = count < 3;
  }

  clueCards.forEach(card => card.addEventListener("click", () => {
    const number = Number(card.dataset.clue);
    if (!progress.clues.includes(number)) {
      progress.clues.push(number);
      save();
      updateClues();
    }
  }));

  $("#enterWorld")?.addEventListener("click", () => {
    if (progress.clues.length === 3) showPage("universe");
  });

  const letters = {
    miss: {
      ar: ["لما تشتاقين...", "يا نورا،\n\nلو وصلتي لهذه الرسالة لأنك تشتاقين، فأحب أقول لك إن المسافة أو انشغال الأيام ما يلغي قيمة الأشخاص عندنا.\n\nخذي نفسًا، وابتسمي شوي. تذكري الأشياء الحلوة، والأحاديث التي جعلت يومك أخف، واللحظات التي تستحق أن نرجع لها.\n\nأتمنى أن يكون يومك لطيفًا، وأن تجدي دائمًا سببًا صغيرًا يفرح قلبك."],
      en: ["When You Miss Me...", "Dear Noura,\n\nIf you're reading this because you miss me, remember that distance and busy days never erase the value of the people we hold close.\n\nTake a breath and smile a little. Remember the lovely moments and conversations that made your days lighter.\n\nI hope your day is gentle, and that you always find a little reason to smile."]
    },
    sad: {
      ar: ["في الأيام الصعبة...", "نورا،\n\nمو لازم تكونين بخير طول الوقت، ومو لازم تملكين إجابة لكل شيء الآن.\n\nخذي وقتك. ارتاحي إذا تعبتي، وابدئي من جديد إذا احتجتي. يوم سيئ لا يعني حياة سيئة.\n\nأنتِ تستحقين الهدوء والراحة والفرح."],
      en: ["On Difficult Days...", "Noura,\n\nYou don't have to be okay all the time, and you don't need an answer for everything right now.\n\nTake your time. Rest when you're tired, and begin again when you need to. One bad day doesn't mean a bad life.\n\nYou deserve peace, rest, and happiness."]
    },
    smile: {
      ar: ["لما تكونين مبسوطة...", "يا أجمل نورا،\n\nأتمنى أن تطول هذه اللحظة، وأن يكون يومك مليئًا بالأشياء التي تحبينها.\n\nلا تقللي من قيمة فرحتك مهما كان سببها بسيطًا. احتفظي بهذا الشعور، واصنعي منه ذكرى ترجعين لها عندما تحتاجين ابتسامة جديدة."],
      en: ["When You're Happy...", "Dear Noura,\n\nI hope this moment lasts, and that your day is full of the things you love.\n\nNever underestimate your happiness, no matter how small its reason may seem. Keep this feeling as a memory to return to whenever you need another smile."]
    },
    future: {
      ar: ["رسالة من اليوم إلى المستقبل...", "إلى نورا في الأيام القادمة،\n\nأتمنى أنك ما زلتِ تلاحقين أحلامك، وتكتشفين أشياء جديدة، وتمنحين نفسك فرصة لتجربة ما تحبين.\n\nأتمنى أن تكوني فخورة بالطريق الذي قطعتيه، حتى بالأيام التي لم تكن سهلة.\n\nلا تنسي الأشياء التي تحبينها، ولا تتخلي عن فضولك تجاه العالم."],
      en: ["A Letter to the Future...", "To Noura in the days ahead,\n\nI hope you're still chasing your dreams, discovering new things, and giving yourself the chance to try what you love.\n\nI hope you're proud of the road you've travelled, even through the difficult days.\n\nNever forget the things you love or your curiosity about the world."]
    }
  };

  $$(".letter-card").forEach(card => card.addEventListener("click", () => {
    const letter = letters[card.dataset.letter];
    if (!letter) return;
    $("#letterTitle").textContent = letter[language][0];
    $("#letterText").textContent = letter[language][1];
    $("#letterPaper").classList.remove("hidden");
    $("#letterPaper").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }));

  $("#closeLetter")?.addEventListener("click", () => $("#letterPaper").classList.add("hidden"));

  $$("[data-star]").forEach(star => star.addEventListener("click", () => {
    const index = $$("[data-star]").indexOf(star);
    const en = [
      "Every beautiful beginning deserves to be remembered.",
      "Your presence gives the little details a different meaning.",
      "Never forget that you have a special place in this story.",
      "The days ahead hold new chances for happiness.",
      "Some people are like stars; they leave a mark even from afar.",
      "This sky is a reminder that our story is still unfolding."
    ];
    $("#starMessage").textContent = language === "en" ? en[index] : star.dataset.star;
  }));

  $("#giftBtn")?.addEventListener("click", () => {
    $("#giftReveal").classList.remove("hidden");
    $("#giftBtn").classList.add("hidden");
  });

  const symbols = ["☾", "✦", "♡", "✧", "❀", "☆"];
  let deck = [], selected = [], matched = 0, moves = 0, locked = false;

  function updateGameStatus() {
    const status = $("#gameStatus");
    if (!status) return;
    status.textContent = language === "en"
      ? matched === 6 ? `Completed in ${moves} moves! ✦` : `Moves: ${moves} · Pairs: ${matched}/6`
      : matched === 6 ? `أحسنتِ! اكتملت اللعبة في ${moves} حركة. ✦` : `الحركات: ${moves} · الأزواج: ${matched}/6`;
  }

  function startMemoryGame() {
    const board = $("#memoryGame");
    if (!board) return;
    deck = [...symbols, ...symbols].sort(() => Math.random() - .5);
    selected = [];
    matched = 0;
    moves = 0;
    locked = false;
    board.innerHTML = "";

    deck.forEach(symbol => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "memory-tile";
      tile.textContent = "?";
      tile.addEventListener("click", () => {
        if (locked || tile.classList.contains("matched") || selected.includes(tile)) return;
        tile.textContent = symbol;
        tile.classList.add("revealed");
        selected.push(tile);

        if (selected.length === 2) {
          moves++;
          if (selected[0].textContent === selected[1].textContent) {
            selected.forEach(item => item.classList.add("matched"));
            selected = [];
            matched++;
            updateGameStatus();
          } else {
            locked = true;
            updateGameStatus();
            setTimeout(() => {
              selected.forEach(item => {
                item.textContent = "?";
                item.classList.remove("revealed");
              });
              selected = [];
              locked = false;
            }, 750);
          }
        }
      });
      board.appendChild(tile);
    });
    updateGameStatus();
  }

  $("#resetGame")?.addEventListener("click", startMemoryGame);
  startMemoryGame();

  let catchTimer = null;
  let catchScore = 0;
  let catchSeconds = 15;
  let catchRunning = false;

  function placeCatchStar() {
    const area = $("#catchArea");
    if (!area || !catchRunning) return;
    area.innerHTML = "";
    const star = document.createElement("button");
    star.type = "button";
    star.className = "catch-star";
    star.textContent = "✦";
    star.style.left = `${Math.random() * Math.max(0, area.clientWidth - 45)}px`;
    star.style.top = `${Math.random() * Math.max(0, area.clientHeight - 45)}px`;
    star.addEventListener("click", () => {
      if (!catchRunning) return;
      catchScore++;
      $("#catchStatus").textContent = language === "en" ? `Score: ${catchScore}` : `النقاط: ${catchScore}`;
      placeCatchStar();
    });
    area.appendChild(star);
  }

  $("#startCatch")?.addEventListener("click", () => {
    if (catchRunning) return;
    clearInterval(catchTimer);
    catchScore = 0;
    catchSeconds = 15;
    catchRunning = true;
    $("#catchStatus").textContent = language === "en" ? "Score: 0" : "النقاط: 0";
    $("#startCatch").textContent = language === "en" ? "Playing..." : "التحدي جارٍ...";
    placeCatchStar();

    catchTimer = setInterval(() => {
      catchSeconds--;
      $("#catchTime").textContent = language === "en" ? `Time: ${catchSeconds}` : `الوقت: ${catchSeconds}`;
      if (catchSeconds <= 0) {
        clearInterval(catchTimer);
        catchRunning = false;
        $("#catchArea").innerHTML = "<span>✦</span>";
        $("#catchStatus").textContent = language === "en" ? `Time's up! Score: ${catchScore}` : `انتهى الوقت! مجموع نقاطك: ${catchScore}`;
        $("#startCatch").textContent = language === "en" ? "Play Again" : "العب مرة ثانية";
      }
    }, 1000);
  });

  function countdown(target) {
    const diff = target.getTime() - Date.now();
    if (diff <= 0) return language === "en" ? "THE DAY IS HERE ✦" : "اليوم المنتظر وصل ✦";
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff % 86400000 / 3600000);
    const minutes = Math.floor(diff % 3600000 / 60000);
    const seconds = Math.floor(diff % 60000 / 1000);
    return language === "en"
      ? `${days}d · ${hours}h · ${minutes}m · ${seconds}s`
      : `${days} يوم · ${hours} ساعة · ${minutes} دقيقة · ${seconds} ثانية`;
  }

  function updateCountdowns() {
    if ($("#birthdayCountdown")) $("#birthdayCountdown").textContent = countdown(new Date(2027, 2, 20));
    if ($("#anniversaryCountdown")) $("#anniversaryCountdown").textContent = countdown(new Date(2027, 2, 26));
  }

  installLanguageButton();
  translatePage();
  updateClues();
  checkSecret();
  updateNavigation();
  updateCountdowns();
  setInterval(updateCountdowns, 1000);

  const homeColor = colors.home;
  document.body.style.backgroundColor = homeColor;
  document.documentElement.style.backgroundColor = homeColor;

  $("#soundBtn")?.addEventListener("click", () => {
    const audio = $("#ambientAudio");
    if (!audio || !audio.getAttribute("src")) {
      $("#soundBtn").title = language === "en" ? "No audio file has been added" : "لم تتم إضافة ملف صوتي";
      return;
    }
    if (audio.paused) audio.play().then(() => $("#soundBtn").textContent = "♫").catch(() => {});
    else {
      audio.pause();
      $("#soundBtn").textContent = "♪";
    }
  });
})();
