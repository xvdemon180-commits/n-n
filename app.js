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
    "OUR TIMELINE", "LETTERS", "COMIC ARCHIVE", "CONSTELLATION",
    "BIRTHDAY", "PLAY TIME", "NEXT CHAPTER", "A LITTLE SECRET",
    "THE MOVIE", "SECRET CHAPTER"
  ];

  const progressKey = "nn-260326-progress-v4";
  const defaultProgress = {
    clues: [],
    visited: ["home"],
    secretUnlocked: false
  };

  let progress = loadProgress();
  let currentPage = "home";
  let isTransitioning = false;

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

  function updateNavigation() {
    const index = pageIds.indexOf(currentPage);
    const label = $("#chapterLabel");
    const prev = $("#prevPage");
    const next = $("#nextPage");

    if (label) {
      label.textContent =
        `${String(index + 1).padStart(2, "0")} / ${pageIds.length} · ${pageNames[index]}`;
    }

    if (prev) prev.disabled = index <= 0;
    if (next) next.disabled = index >= pageIds.length - 1;
  }

  function showPage(id) {
    if (!pageIds.includes(id) || isTransitioning || id === currentPage) return;

    const target = document.getElementById(id);
    if (!target) return;

    isTransitioning = true;

    $$(".page").forEach(page => page.classList.remove("active"));
    target.classList.add("active");

    currentPage = id;

    const color = target.dataset.color || "#111827";
    document.body.style.backgroundColor = color;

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

    window.setTimeout(() => {
      isTransitioning = false;
    }, 500);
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

  /* LANGUAGE */

  let currentLanguage = "ar";

  const languageButton = $("#languageBtn");

  languageButton?.addEventListener("click", () => {
    currentLanguage = currentLanguage === "ar" ? "en" : "ar";

    document.body.classList.toggle("english-mode", currentLanguage === "en");
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = currentLanguage === "ar" ? "rtl" : "ltr";

    languageButton.textContent = currentLanguage === "ar" ? "EN" : "AR";

    $$("[data-ar][data-en]").forEach(element => {
      element.textContent =
        currentLanguage === "ar" ? element.dataset.ar : element.dataset.en;
    });
  });

  /* CLUES */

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

  /* LETTERS */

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

  /* CHARACTER DATABASE */

  const characters = [
    {
      id: "kimi",
      name: "KIMI ANTONELLI",
      universe: "FORMULA ONE",
      role: "DRIVER",
      description: "سائق إيطالي في الفورمولا 1، يقود مع فريق مرسيدس. يتميز بالسرعة والهدوء والطموح، ويُعد من أبرز المواهب الشابة في رياضة المحركات.",
      facts: [["NATIONALITY", "Italian"], ["TEAM", "Mercedes-AMG"], ["NUMBER", "12"], ["CATEGORY", "Formula 1"]],
      quote: "THE NEXT GENERATION OF SPEED.",
      image: "kimi.webp"
    },
    {
      id: "max",
      name: "MAX VERSTAPPEN",
      universe: "FORMULA ONE",
      role: "DRIVER",
      description: "سائق هولندي في الفورمولا 1، معروف بأسلوبه الهجومي وثباته وقدرته على المنافسة تحت الضغط.",
      facts: [["NATIONALITY", "Dutch"], ["TEAM", "Red Bull Racing"], ["CATEGORY", "Formula 1"], ["SPECIALTY", "Race pace"]],
      quote: "BUILT FOR THE LIMIT.",
      image: "max.webp"
    },
    {
      id: "nightwing",
      name: "NIGHTWING",
      universe: "DC · GOTHAM",
      role: "HERO",
      description: "ديك غرايسون، أول روبن سابقًا، أصبح نايت وينغ وبطلًا مستقلًا. يجمع بين المهارة البهلوانية والقيادة والذكاء.",
      facts: [["REAL NAME", "Dick Grayson"], ["IDENTITY", "Nightwing"], ["AFFILIATION", "Bat-Family"], ["SKILLS", "Acrobatics · Combat"]],
      quote: "THE LIGHT OF BLÜDHAVEN.",
      image: "nightwing.webp"
    },
    {
      id: "batman",
      name: "BATMAN",
      universe: "DC · GOTHAM",
      role: "HERO",
      description: "بروس واين، حامي غوثام. يعتمد على التحري والتخطيط والتدريب والتكنولوجيا لمواجهة الجريمة.",
      facts: [["REAL NAME", "Bruce Wayne"], ["CITY", "Gotham"], ["IDENTITY", "The Dark Knight"], ["SKILLS", "Detective · Strategy"]],
      quote: "I AM THE NIGHT.",
      image: "batman.webp"
    },
    {
      id: "damian-wayne",
      name: "DAMIAN WAYNE",
      universe: "DC · GOTHAM",
      role: "HERO",
      description: "ابن بروس واين وتاليا الغول، تدرب منذ طفولته على القتال وأصبح أحد حاملي هوية روبن.",
      facts: [["FAMILY", "Wayne · al Ghul"], ["IDENTITY", "Robin"], ["AFFILIATION", "Bat-Family"], ["SKILLS", "Martial Arts"]],
      quote: "BORN INTO A LEGACY.",
      image: "damian-wayne.webp"
    },
    {
      id: "red-hood",
      name: "RED HOOD",
      universe: "DC · GOTHAM",
      role: "ANTI-HERO",
      description: "جيسون تود، روبن سابق عاد بهوية ريد هود. شخصيته أكثر صدامية، ويتبع طريقته الخاصة في محاربة الجريمة.",
      facts: [["REAL NAME", "Jason Todd"], ["IDENTITY", "Red Hood"], ["AFFILIATION", "Bat-Family"], ["STYLE", "Anti-hero"]],
      quote: "A DIFFERENT KIND OF JUSTICE.",
      image: "red-hood.webp"
    },
    {
      id: "thor",
      name: "THOR",
      universe: "MARVEL",
      role: "HERO",
      description: "إله الرعد من أسغارد، يمتلك قوة هائلة ويتحكم بالبرق، ويُعرف بشجاعته وارتباطه بعائلته.",
      facts: [["ORIGIN", "Asgard"], ["POWER", "Thunder"], ["WEAPON", "Mjolnir / Stormbreaker"], ["UNIVERSE", "Marvel"]],
      quote: "GOD OF THUNDER.",
      image: "thor.webp"
    },
    {
      id: "loki",
      name: "LOKI",
      universe: "MARVEL",
      role: "GOD · TRICKSTER",
      description: "شخصية أسغاردية بارعة في الخداع والسحر وتغيير الأشكال. علاقته بثور تجمع بين التنافس والعائلة.",
      facts: [["ORIGIN", "Asgard"], ["ABILITIES", "Magic · Illusion"], ["RELATION", "Thor's brother"], ["UNIVERSE", "Marvel"]],
      quote: "THE GOD OF MISCHIEF.",
      image: "loki.webp"
    },
    {
      id: "eren",
      name: "EREN YEAGER",
      universe: "ATTACK ON TITAN",
      role: "CHARACTER",
      description: "شخصية محورية في هجوم العمالقة، تدفعه رغبته في الحرية إلى قرارات مصيرية تغير مسار العالم.",
      facts: [["SERIES", "Attack on Titan"], ["ROLE", "Main character"], ["MOTIVE", "Freedom"], ["RELATION", "Mikasa · Armin"]],
      quote: "KEEP MOVING FORWARD.",
      image: "eren.webp"
    },
    {
      id: "mikasa",
      name: "MIKASA ACKERMAN",
      universe: "ATTACK ON TITAN",
      role: "CHARACTER",
      description: "مقاتلة شديدة المهارة، تتميز بالولاء والقوة والهدوء، وتملك ارتباطًا عميقًا بإرين.",
      facts: [["SERIES", "Attack on Titan"], ["FAMILY", "Ackerman"], ["SKILL", "Combat"], ["TRAIT", "Loyalty"]],
      quote: "A STRONG HEART.",
      image: "mikasa.webp"
    },
    {
      id: "denji",
      name: "DENJI",
      universe: "CHAINSAW MAN",
      role: "DEVIL HUNTER",
      description: "بطل رجل المنشار، يعيش حياة غير عادية بعد ارتباطه ببوتشيتا واكتسابه قدرات رجل المنشار.",
      facts: [["SERIES", "Chainsaw Man"], ["PARTNER", "Pochita"], ["POWER", "Chainsaw transformation"], ["ROLE", "Devil Hunter"]],
      quote: "A SIMPLE DREAM. A WILD WORLD.",
      image: "denji.webp"
    },
    {
      id: "reze",
      name: "REZE",
      universe: "CHAINSAW MAN",
      role: "CHARACTER",
      description: "شخصية غامضة من عالم رجل المنشار، تجمع بين الهدوء الظاهري والخطورة والقدرات القتالية.",
      facts: [["SERIES", "Chainsaw Man"], ["ARC", "Bomb Girl"], ["ABILITIES", "Explosive powers"], ["ROLE", "Hybrid"]],
      quote: "NOT EVERY SMILE TELLS THE TRUTH.",
      image: "reze.webp"
    },
    {
      id: "spiderman",
      name: "SPIDER-MAN",
      universe: "MARVEL · SPIDER-VERSE",
      role: "HERO",
      description: "بيتر باركر، بطل خارق يمتلك قدرات العنكبوت، ويوازن بين مسؤولياته الشخصية وحماية الآخرين.",
      facts: [["REAL NAME", "Peter Parker"], ["POWERS", "Spider abilities"], ["CITY", "New York"], ["UNIVERSE", "Marvel"]],
      quote: "WITH GREAT POWER...",
      image: "spiderman.webp"
    },
    {
      id: "gwen",
      name: "GWEN STACY",
      universe: "MARVEL · SPIDER-VERSE",
      role: "HERO",
      description: "غوست سبايدر، بطلة من عالم العنكبوت، معروفة بمهاراتها القتالية وحضورها الموسيقي وشخصيتها المستقلة.",
      facts: [["IDENTITY", "Ghost-Spider"], ["UNIVERSE", "Spider-Verse"], ["SKILLS", "Agility · Combat"], ["ROLE", "Hero"]],
      quote: "ANOTHER WORLD. HER OWN STORY.",
      image: "gwen.webp"
    },
    {
      id: "kaiser",
      name: "MICHAEL KAISER",
      universe: "BLUE LOCK",
      role: "STRIKER",
      description: "مهاجم ألماني من مشروع بلو لوك، يتميز بثقة عالية وقدرات تهديفية مميزة، ويشتهر بتسديدته Kaiser Impact.",
      facts: [["SERIES", "Blue Lock"], ["TEAM", "Bastard München"], ["POSITION", "Striker"], ["WEAPON", "Kaiser Impact"]],
      quote: "THE EMPEROR TAKES THE STAGE.",
      image: "kaiser.webp"
    },
    {
      id: "ness",
      name: "ALEXIS NESS",
      universe: "BLUE LOCK",
      role: "MIDFIELDER",
      description: "لاعب ألماني في باستارد ميونخ، يتميز بالتمرير والتحكم بالكرة وصناعة الفرص، ويرتبط أسلوبه بكايزر.",
      facts: [["SERIES", "Blue Lock"], ["TEAM", "Bastard München"], ["POSITION", "Midfielder"], ["SPECIALTY", "Passing"]],
      quote: "MAGIC IN EVERY PASS.",
      image: "ness.webp"
    },
    {
      id: "hinata",
      name: "SHOYO HINATA",
      universe: "HAIKYUU!!",
      role: "VOLLEYBALL PLAYER",
      description: "لاعب طائرة يتميز بالقفز والسرعة والطاقة والإصرار على التطور رغم قصر قامته.",
      facts: [["SERIES", "Haikyuu!!"], ["POSITION", "Middle Blocker"], ["SKILL", "Jumping"], ["TRAIT", "Determination"]],
      quote: "SMALL GIANT ENERGY.",
      image: "hinata.webp"
    },
    {
      id: "oikawa",
      name: "TOORU OIKAWA",
      universe: "HAIKYUU!!",
      role: "VOLLEYBALL PLAYER",
      description: "معدّ بارع وقائد ذكي، يعتمد على قراءة الملعب وصناعة اللعب وتطوير زملائه.",
      facts: [["SERIES", "Haikyuu!!"], ["POSITION", "Setter"], ["TEAM", "Aoba Johsai"], ["SKILL", "Game reading"]],
      quote: "MAKE EVERY PLAYER BETTER.",
      image: "oikawa.webp"
    },
    {
      id: "harry",
      name: "HARRY POTTER",
      universe: "WIZARDING WORLD",
      role: "WIZARD",
      description: "الساحر الذي نجا، نشأ في عالم السحر وواجه فولدمورت، وأصبحت قصته مرتبطة بالشجاعة والصداقة.",
      facts: [["HOUSE", "Gryffindor"], ["SCHOOL", "Hogwarts"], ["PATRONUS", "Stag"], ["ROLE", "Wizard"]],
      quote: "THE BOY WHO LIVED.",
      image: "harry.webp"
    },
    {
      id: "emma-watson",
      name: "EMMA WATSON",
      universe: "FILM · HARRY POTTER",
      role: "ACTOR",
      description: "ممثلة بريطانية أدت شخصية هيرميون غرينجر في سلسلة أفلام هاري بوتر، وشاركت أيضًا في أعمال سينمائية أخرى.",
      facts: [["NATIONALITY", "British"], ["KNOWN FOR", "Hermione Granger"], ["FIELD", "Acting"], ["FILM SERIES", "Harry Potter"]],
      quote: "A STORY BEYOND THE SCREEN.",
      image: "emma-watson.webp"
    },
    {
      id: "olivia",
      name: "OLIVIA RODRIGO",
      universe: "MUSIC",
      role: "SINGER · SONGWRITER",
      description: "مغنية وكاتبة أغانٍ أمريكية، اشتهرت بأعمال تمزج البوب والروك وتعبر عن المشاعر والتجارب الشخصية.",
      facts: [["NATIONALITY", "American"], ["FIELD", "Music"], ["STYLE", "Pop · Pop Rock"], ["KNOWN FOR", "SOUR · GUTS"]],
      quote: "TURN FEELINGS INTO MUSIC.",
      image: "olivia.webp"
    },
    {
      id: "katherine",
      name: "KATHERINE",
      universe: "THE OTHER STORIES",
      role: "CHARACTER",
      description: "ملف خاص بهذه الشخصية في عالم نورا. يمكن إضافة تفاصيلها الدقيقة لاحقًا عندما تحدد لنا العمل الذي تنتمي إليه.",
      facts: [["ARCHIVE", "Other stories"], ["STATUS", "Personal favorite"], ["FILE", "Katherine"], ["UNIVERSE", "To be confirmed"]],
      quote: "EVERY CHARACTER HAS A STORY.",
      image: "katherine.webp"
    },
    {
      id: "damian-salvatore",
      name: "DAMIAN SALVATORE",
      universe: "THE OTHER STORIES",
      role: "CHARACTER",
      description: "ملف محفوظ في أرشيف الشخصيات المفضلة. لم أضع له معلومات قصصية غير مؤكدة حتى لا ننسب له تفاصيل خاطئة.",
      facts: [["ARCHIVE", "Other stories"], ["STATUS", "Personal favorite"], ["FILE", "Damian Salvatore"], ["UNIVERSE", "To be confirmed"]],
      quote: "THE DETAILS ARE STILL UNWRITTEN.",
      image: "damian-salvatore.webp"
    }
  ];

  let selectedCharacterIndex = 0;

  function renderCharacterRail() {
    const rail = $("#characterRail");
    if (!rail) return;

    rail.innerHTML = "";

    characters.forEach((character, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "character-card";
      button.dataset.characterIndex = String(index);

      const image = document.createElement("img");
      image.src = character.image;
      image.alt = character.name;
      image.loading = "lazy";
      image.onerror = () => {
        image.style.visibility = "hidden";
        image.parentElement.classList.add("image-missing");
      };

      const name = document.createElement("span");
      name.className = "character-card-name";
      name.textContent = character.name;

      const universe = document.createElement("span");
      universe.className = "character-card-universe";
      universe.textContent = character.universe;

      button.append(image, name, universe);

      button.addEventListener("click", () => {
        selectCharacter(index, true);
      });

      rail.appendChild(button);
    });

    const count = $("#characterCount");
    if (count) count.textContent = `${characters.length} CHARACTERS`;
  }

  function selectCharacter(index, scrollToProfile = false) {
    if (index < 0 || index >= characters.length) return;

    selectedCharacterIndex = index;
    const character = characters[index];

    $$(".character-card").forEach((card, cardIndex) => {
      const selected = cardIndex === index;
      card.classList.toggle("selected", selected);
      card.setAttribute("aria-pressed", selected ? "true" : "false");
    });

    const profile = $("#characterProfile");
    const image = $("#profileImage");

    profile?.classList.remove("profile-refresh");
    void profile?.offsetWidth;
    profile?.classList.add("profile-refresh");

    if (image) {
      image.style.visibility = "visible";
      image.src = character.image;
      image.alt = character.name;
      image.onerror = () => {
        image.style.visibility = "hidden";
      };
    }

    $("#profileName").textContent = character.name;
    $("#profileUniverse").textContent = character.universe;
    $("#profileRole").textContent = character.role;
    $("#profileDescription").textContent = character.description;
    $("#profileQuote").textContent = character.quote;
    $("#profileNumber").textContent = String(index + 1).padStart(3, "0");
    $("#profileIndex").textContent =
      `${String(index + 1).padStart(2, "0")} / ${String(characters.length).padStart(2, "0")}`;

    const facts = $("#profileFacts");
    facts.innerHTML = "";

    character.facts.forEach(([label, value]) => {
      const item = document.createElement("div");
      item.className = "profile-fact";

      const small = document.createElement("span");
      small.textContent = label;

      const strong = document.createElement("strong");
      strong.textContent = value;

      item.append(small, strong);
      facts.appendChild(item);
    });

    const selectedCard = $$(".character-card")[index];
    selectedCard?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center"
    });

    if (scrollToProfile && window.innerWidth < 700) {
      profile?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  renderCharacterRail();
  selectCharacter(0);

  $("#previousCharacter")?.addEventListener("click", () => {
    const nextIndex = (selectedCharacterIndex - 1 + characters.length) % characters.length;
    selectCharacter(nextIndex, true);
  });

  $("#nextCharacter")?.addEventListener("click", () => {
    const nextIndex = (selectedCharacterIndex + 1) % characters.length;
    selectCharacter(nextIndex, true);
  });

  /* STARS */

  $$("[data-star]").forEach(star => {
    star.addEventListener("click", () => {
      $("#starMessage").textContent = star.dataset.star;
    });
  });

  /* SURPRISE */

  $("#giftBtn")?.addEventListener("click", () => {
    $("#giftReveal").classList.remove("hidden");
    $("#giftBtn").classList.add("hidden");
  });

  /* MEMORY MATCH GAME */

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
    if (
      gameLocked ||
      tile.classList.contains("matched") ||
      selectedTiles.some(item => item.tile === tile) ||
      selectedTiles.length >= 2
    ) return;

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

  /* CATCH THE STAR */

  let catchInterval = null;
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

    $("#catchArea").innerHTML = "<span>✦</span>";
    $("#startCatch").textContent = "العب مرة ثانية";
    $("#catchStatus").textContent = `انتهى الوقت! مجموع نقاطك: ${catchScore}`;
    $("#catchTime").textContent = "الوقت: 0";
  }

  $("#startCatch")?.addEventListener("click", () => {
    if (catchRunning) return;

    clearInterval(catchInterval);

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

  /* COUNTDOWNS */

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

  /* SOUND BUTTON */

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

  /* INITIALIZE */

  document.body.style.backgroundColor =
    document.getElementById("home")?.dataset.color || "#111827";

  updateNavigation();

})();
