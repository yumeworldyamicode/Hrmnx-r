(() => {
  "use strict";

  const audioFiles = {
    click: "assets/audio/typewriter-click.mp3",
    voice: {
      en: [
        "assets/audio/voice-en-01.mp3",
        "assets/audio/voice-en-02.mp3",
        "assets/audio/voice-en-03.mp3",
        "assets/audio/voice-en-04.mp3",
        "assets/audio/voice-en-05.mp3",
        "assets/audio/voice-en-06.mp3"
      ],
      ko: [
        "assets/audio/voice-ko-01.mp3",
        "assets/audio/voice-ko-02.mp3",
        "assets/audio/voice-ko-03.mp3",
        "assets/audio/voice-ko-04.mp3",
        "assets/audio/voice-ko-05.mp3",
        "assets/audio/voice-ko-06.mp3"
      ]
    },
    signoff: {
      en: "assets/audio/voice-en-signoff.mp3",
      ko: "assets/audio/voice-ko-signoff.mp3"
    },
    clue: {
      en: "assets/audio/voice-en-clue.mp3",
      ko: "assets/audio/voice-ko-clue.mp3"
    }
  };

  const passages = {
    en: [
      "Light does not become color by changing what it is.",
      "It becomes color when something gives its passage a boundary.",
      "A prism does not create the spectrum; it reveals what was already hidden inside the light.",
      "Without refraction, every frequency arrives as one unbearable, undivided brightness.",
      "To perceive the world, the whole must be allowed to separate into parts.",
      "And what is divided can finally be seen, named, and understood."
    ],
    ko: [
      "빛은 본래의 모습을 바꾸어 색이 되는 것이 아니다.",
      "빛이 지나갈 경계가 생길 때, 비로소 색으로 드러난다.",
      "프리즘은 스펙트럼을 만들어 내지 않는다. 빛 속에 이미 숨겨져 있던 것을 드러낼 뿐이다.",
      "굴절이 없다면, 모든 주파수는 견딜 수 없는 하나의 눈부심으로 도달한다.",
      "세상을 인식하려면, 전체는 여러 부분으로 나뉠 수 있어야 한다.",
      "그리고 나뉜 것들은 마침내 보이고, 이름 붙여지고, 이해될 수 있다."
    ]
  };

  const endingText = {
    signoff: {
      en: "Love, from Raye",
      ko: "사랑을 담아, 레이"
    },
    clue: {
      en: 'Named for the rainbow, the human <strong>Iris</strong> acts as a living prism that fractures the blinding, unbroken glare of absolute reality into the quiet mercy of individual color.',
      ko: '무지개에서 이름을 얻은 인간 <strong>아이리스</strong>는 살아 있는 프리즘으로서, 절대적 현실의 눈부시고 끊임없는 섬광을 개별적인 색채라는 고요한 자비로 굴절시킨다.'
    }
  };

  const languageScreen = document.getElementById("language-screen");
  const narrativeScreen = document.getElementById("narrative-screen");
  const passageNode = document.getElementById("passage");
  const nextButton = document.getElementById("next-button");
  const endingScreen = document.getElementById("ending-screen");
  const signoffCopy = document.getElementById("signoff-copy");
  const signoffText = document.getElementById("signoff-text");
  const clueCopy = document.getElementById("clue-copy");
  const clueText = document.getElementById("clue-text");
  const shareArea = document.getElementById("share-area");
  const shareButton = document.getElementById("share-button");
  const shareStatus = document.getElementById("share-status");
  const music = document.getElementById("background-music");

  let language = "ko";
  let passageIndex = 0;
  let typingTimer = null;
  let clickSound = null;
  let currentVoice = null;
  let endingFallbackTimer = null;

  function stopCurrentVoice() {
    if (currentVoice) {
      currentVoice.pause();
      currentVoice.currentTime = 0;
      currentVoice = null;
    }
  }

  function playVoice(index) {
    stopCurrentVoice();
    currentVoice = new Audio(audioFiles.voice[language][index]);
    currentVoice.preload = "auto";
    currentVoice.play().catch(error => {
      console.warn("Narration playback could not start:", error);
    });
  }

  function playClick() {
    if (!clickSound) return;
    const click = clickSound.cloneNode();
    click.volume = 0.55;
    click.play().catch(() => {});
  }

  function typePassage() {
    const text = passages[language][passageIndex];
    passageNode.textContent = "";
    nextButton.disabled = true;
    nextButton.textContent = passageIndex === passages[language].length - 1
      ? (language === "ko" ? "완료" : "FINISH")
      : (language === "ko" ? "다음" : "NEXT");

    let position = 0;
    const delay = language === "ko" ? 58 : 42;
    playVoice(passageIndex);

    function tick() {
      if (position >= text.length) {
        nextButton.disabled = false;
        return;
      }
      const character = text[position++];
      passageNode.textContent += character;
      if (!/\s/.test(character)) playClick();
      typingTimer = window.setTimeout(tick, delay);
    }
    tick();
  }

  function playEndingVoice(path, onFinished) {
    stopCurrentVoice();
    window.clearTimeout(endingFallbackTimer);

    let completed = false;
    const finishOnce = () => {
      if (completed) return;
      completed = true;
      window.clearTimeout(endingFallbackTimer);
      onFinished();
    };

    currentVoice = new Audio(path);
    currentVoice.preload = "auto";
    currentVoice.addEventListener("ended", finishOnce, { once: true });
    currentVoice.addEventListener("error", () => {
      console.warn("Ending voice file could not be loaded:", path);
      endingFallbackTimer = window.setTimeout(finishOnce, 3500);
    }, { once: true });

    currentVoice.play().catch(error => {
      console.warn("Ending voice playback could not start:", error);
      endingFallbackTimer = window.setTimeout(finishOnce, 3500);
    });
  }

  function showClue() {
    signoffCopy.classList.add("rising");
    window.setTimeout(() => {
      signoffCopy.hidden = true;
      clueCopy.hidden = false;
      clueText.lang = language;
      clueText.innerHTML = endingText.clue[language];
      playEndingVoice(audioFiles.clue[language], () => {
        shareArea.hidden = false;
      });
    }, 1850);
  }

  function startEnding() {
    stopCurrentVoice();
    narrativeScreen.hidden = true;
    endingScreen.hidden = false;
    signoffCopy.hidden = false;
    signoffCopy.classList.remove("rising");
    clueCopy.hidden = true;
    shareArea.hidden = true;
    signoffText.lang = language;
    signoffText.textContent = endingText.signoff[language];

    playEndingVoice(audioFiles.signoff[language], showClue);
  }

  function startExperience(selectedLanguage) {
    language = selectedLanguage;
    document.documentElement.lang = language;
    passageNode.lang = language;
    nextButton.lang = language;
    languageScreen.hidden = true;
    narrativeScreen.hidden = false;

    music.volume = 0.90;
    music.loop = true;
    const musicAttempt = music.play();
    if (musicAttempt && typeof musicAttempt.catch === "function") {
      musicAttempt.catch(error => {
        console.error("Background music could not start. Check that assets/audio/background-music.mp3 exists and is a playable MP3.", error);
      });
    }

    clickSound = new Audio(audioFiles.click);
    clickSound.preload = "auto";
    passageIndex = 0;
    typePassage();
  }

  document.querySelectorAll("[data-language]").forEach(button => {
    button.addEventListener("click", () => startExperience(button.dataset.language));
  });

  nextButton.addEventListener("click", () => {
    if (nextButton.disabled) return;
    window.clearTimeout(typingTimer);
    stopCurrentVoice();

    if (passageIndex < passages[language].length - 1) {
      passageIndex += 1;
      typePassage();
      return;
    }

    startEnding();
  });

  shareButton.addEventListener("click", async () => {
    const description = "Can you find the hidden clue? Help me solve the riddle. 숨겨진 단서를 찾을 수 있나요? 수수께끼를 푸는 걸 도와주세요.";
    const shareData = {
      title: "RAYE",
      text: description,
      url: window.location.href
    };

    shareStatus.textContent = "";
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        shareStatus.textContent = language === "ko" ? "공유할 준비가 되었습니다." : "Ready to share.";
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(description + " " + window.location.href);
      shareStatus.textContent = language === "ko" ? "공유 문구가 복사되었습니다." : "Share text copied.";
    } catch (error) {
      shareStatus.textContent = language === "ko"
        ? "이 문구를 복사해 게시물에 붙여넣어 주세요."
        : "Please copy the description above into your post.";
    }
  });
})();
