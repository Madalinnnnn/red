document.addEventListener("DOMContentLoaded", () => {
  const totalScoreEl = document.getElementById("overallScore");
  const progressBarEl = document.getElementById("progressBar");
  const progressPctEl = document.getElementById("chapterProgress");
  const finalScoreEl = document.getElementById("finalScore");
  const finalMessageEl = document.getElementById("finalMessage");

  const state = {
    vocab: { answered: 0, score: 0, matched: new Set() },
    grammar: { answered: 0, score: 0, locked: new Set() },
    communication: { answered: 0, score: 0, locked: new Set() },
    writing: { answered: 0, score: 0, locked: new Set() },
    final: { answered: 0, score: 0, locked: new Set() },
  };

  const scoring = {
    vocab: 6,
    grammar: 5,
    communication: 4,
    writing: 6,
    final: 3,
  };

  const vocabPairs = [
    {
      id: "high-achiever",
      word: "high achiever",
      definition: "someone who succeeds at a very high level",
    },
    {
      id: "breakthrough",
      word: "breakthrough",
      definition: "an important discovery or major step forward",
    },
    {
      id: "midnight-oil",
      word: "burning the midnight oil",
      definition: "working late into the night",
    },
    {
      id: "brick-wall",
      word: "come up against a brick wall",
      definition: "meet a problem that seems impossible to solve",
    },
    {
      id: "jackpot",
      word: "hit the jackpot",
      definition: "have sudden, very big success",
    },
    {
      id: "channel-efforts",
      word: "channel your efforts",
      definition: "direct your energy towards one goal",
    },
  ];

  const grammarQuestions = [
    {
      prompt: "I enjoy ___ about ideas for a better life.",
      options: ["thinking", "to think"],
      correct: 0,
      explanation: "Enjoy is followed by a gerund.",
    },
    {
      prompt: "She decided ___ for the scholarship.",
      options: ["applying", "to apply"],
      correct: 1,
      explanation: "Decide is normally followed by the infinitive.",
    },
    {
      prompt: "He stopped ___ when the teacher entered the room.",
      options: ["talking", "to talk"],
      correct: 0,
      explanation: "Stop + -ing means 'cease an action'.",
    },
    {
      prompt: "They suggested ___ a short weekend break.",
      options: ["taking", "to take"],
      correct: 0,
      explanation: "Suggest is followed by a gerund.",
    },
    {
      prompt: "We hope ___ our goals before the end of the year.",
      options: ["reaching", "to reach"],
      correct: 1,
      explanation: "Hope takes the infinitive.",
    },
  ];

  const communicationQuestions = [
    {
      prompt: "Your friend has just passed an important exam.",
      options: ["Guess what? I've got some bad news.", "That's brilliant news! Well done!", "Sorry to interrupt, but..."],
      correct: 1,
      explanation: "Use an enthusiastic reaction for good news.",
    },
    {
      prompt: "You want to interrupt politely in class.",
      options: ["Sorry to interrupt, but...", "Maybe they are celebrating.", "I would be grateful if..."],
      correct: 0,
      explanation: "A polite interruption needs a soft opening.",
    },
    {
      prompt: "You want to make a suggestion for the weekend.",
      options: ["Why don't we go for a walk?", "I am writing to express my concern.", "It is possible that they were late."],
      correct: 0,
      explanation: "Why don't we... is a natural suggestion.",
    },
    {
      prompt: "You are speculating about a photo of happy people.",
      options: ["They might be celebrating a birthday.", "Best wishes,", "Take care,"],
      correct: 0,
      explanation: "Might be is ideal for speculation.",
    },
  ];

  const writingItems = [
    { text: "I am writing to express my concern about the article.", correct: "formal" },
    { text: "Guess what? I've just got the job!", correct: "informal" },
    { text: "Following our discussion, I would like to raise another point.", correct: "formal" },
    { text: "Just a quick note to say thanks for everything.", correct: "informal" },
    { text: "Yours faithfully,", correct: "formal" },
    { text: "Take care and write soon.", correct: "informal" },
  ];

  const finalQuestions = [
    {
      prompt: "Choose the correct form: 'They managed ___ the deadline.'",
      options: ["meeting", "to meet"],
      correct: 1,
      explanation: "Manage is followed by the infinitive.",
    },
    {
      prompt: "Which phrase is the best reaction to good news?",
      options: ["What a pity.", "That's fantastic!"],
      correct: 1,
      explanation: "That's fantastic! is a positive response.",
    },
    {
      prompt: "Which is the more formal opening?",
      options: ["Just a quick note to say...", "I am writing to express..."],
      correct: 1,
      explanation: "Formal letters use more neutral, structured language.",
    },
  ];

  function shuffle(values) {
    return [...values].sort(() => Math.random() - 0.5);
  }

  function updateDashboard() {
    const totalPossible =
      scoring.vocab + scoring.grammar + scoring.communication + scoring.writing + scoring.final;
    const totalScore =
      state.vocab.score +
      state.grammar.score +
      state.communication.score +
      state.writing.score +
      state.final.score;
    const percentage = Math.round((totalScore / totalPossible) * 100);

    totalScoreEl.textContent = `${totalScore} / ${totalPossible}`;
    finalScoreEl.textContent = `${totalScore} / ${totalPossible}`;
    progressPctEl.textContent = `${percentage}%`;
    progressBarEl.style.width = `${percentage}%`;

    if (percentage >= 90) {
      finalMessageEl.textContent = "Excellent. You understand the chapter very well and can move on to a harder task.";
    } else if (percentage >= 70) {
      finalMessageEl.textContent = "Very good. You only have a few small details left to fix.";
    } else if (percentage >= 40) {
      finalMessageEl.textContent = "You are off to a good start. Revisit the lower-scoring sections and you will improve quickly.";
    } else {
      finalMessageEl.textContent = "Complete the exercises to get your chapter evaluation.";
    }
  }

  function markDone(container, correct) {
    container.classList.add(correct ? "correct" : "incorrect");
    setTimeout(() => container.classList.remove("correct", "incorrect"), 650);
  }

  function renderVocab() {
    const wordsEl = document.getElementById("vocabWords");
    const defsEl = document.getElementById("vocabDefs");
    const feedbackEl = document.getElementById("vocabFeedback");
    const statusEl = document.getElementById("vocabStatus");
    const resetBtn = document.getElementById("resetVocab");

    let selectedWord = null;

    function refreshStatus() {
      statusEl.textContent = `${state.vocab.answered} / ${vocabPairs.length} matched`;
    }

    function redraw() {
      wordsEl.innerHTML = "";
      defsEl.innerHTML = "";

      const wordButtons = shuffle(vocabPairs).map((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip";
        btn.textContent = item.word;
        btn.dataset.id = item.id;
        btn.dataset.kind = "word";
        if (state.vocab.matched.has(item.id)) {
          btn.disabled = true;
          btn.classList.add("correct");
        }
        return btn;
      });

      const defButtons = shuffle(vocabPairs).map((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip";
        btn.textContent = item.definition;
        btn.dataset.id = item.id;
        btn.dataset.kind = "def";
        if (state.vocab.matched.has(item.id)) {
          btn.disabled = true;
          btn.classList.add("correct");
        }
        return btn;
      });

      [...wordButtons, ...defButtons].forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.disabled) return;

          if (btn.dataset.kind === "word") {
            selectedWord = btn;
            [...wordsEl.querySelectorAll(".chip")].forEach((chip) => chip.classList.remove("selected"));
            btn.classList.add("selected");
            feedbackEl.textContent = "Now choose the matching definition.";
            return;
          }

          if (!selectedWord) {
            feedbackEl.textContent = "Select a word first.";
            return;
          }

          const isMatch = selectedWord.dataset.id === btn.dataset.id;
          if (isMatch) {
            state.vocab.matched.add(btn.dataset.id);
            state.vocab.answered += 1;
            state.vocab.score += 1;
            selectedWord.disabled = true;
            btn.disabled = true;
            selectedWord.classList.remove("selected");
            selectedWord.classList.add("correct");
            btn.classList.add("correct");
            feedbackEl.textContent = "Correct. The pair is now locked in.";
            selectedWord = null;
            refreshStatus();
            updateDashboard();
            redraw();
          } else {
            feedbackEl.textContent = "They do not match. Try again.";
            markDone(btn, false);
            selectedWord.classList.remove("selected");
            selectedWord = null;
          }
        });

        if (btn.dataset.kind === "word") {
          wordsEl.appendChild(btn);
        } else {
          defsEl.appendChild(btn);
        }
      });
    }

    resetBtn.addEventListener("click", () => {
      state.vocab.answered = 0;
      state.vocab.score = 0;
      state.vocab.matched.clear();
      selectedWord = null;
      feedbackEl.textContent = "";
      refreshStatus();
      updateDashboard();
      redraw();
    });

    refreshStatus();
    redraw();
  }

  function renderQuiz(container, questions, stateKey, statusEl, resetBtn, showMode = "choices") {
    const stateBucket = state[stateKey];

    function refreshStatus() {
      statusEl.textContent = `${stateBucket.answered} / ${questions.length} answered`;
    }

    function render() {
      container.innerHTML = "";
      questions.forEach((question, index) => {
        const item = document.createElement("article");
        item.className = "quiz-item";

        const title = document.createElement("h5");
        title.textContent = question.prompt;
        item.appendChild(title);

        if (showMode === "register") {
          const actions = document.createElement("div");
          actions.className = "register-choices";

          ["formal", "informal"].forEach((label) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "register-btn";
            button.textContent = label === "formal" ? "Formal" : "Informal";

            const key = `${index}-${label}`;
            if (stateBucket.locked.has(key)) {
              button.disabled = true;
              button.classList.add(label === question.correct ? "correct" : "incorrect");
            }

            button.addEventListener("click", () => {
              if (stateBucket.locked.has(key)) return;
              stateBucket.locked.add(key);
              stateBucket.answered += 1;

              const isCorrect = label === question.correct;
              if (isCorrect) {
                stateBucket.score += 1;
              }

              button.classList.add(isCorrect ? "correct" : "incorrect");
              button.disabled = true;
              feedback.textContent = isCorrect
                ? "Correct. The register fits this phrase."
                : `Incorrect. The correct answer is ${question.correct === "formal" ? "Formal" : "Informal"}.`;
              updateDashboard();
              refreshStatus();
            });

            actions.appendChild(button);
          });

          item.appendChild(actions);
        } else {
          const choices = document.createElement("div");
          choices.className = "choices";

          question.options.forEach((option, choiceIndex) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "choice-btn";
            button.textContent = option;

            const key = `${index}-${choiceIndex}`;
            if (stateBucket.locked.has(key)) {
              button.disabled = true;
              button.classList.add(choiceIndex === question.correct ? "correct" : "incorrect");
            }

            button.addEventListener("click", () => {
              if (stateBucket.locked.has(key)) return;

              stateBucket.locked.add(key);
              stateBucket.answered += 1;
              const isCorrect = choiceIndex === question.correct;
              if (isCorrect) {
                stateBucket.score += 1;
              }

              [...choices.querySelectorAll("button")].forEach((otherButton, otherIndex) => {
                otherButton.disabled = true;
                if (otherIndex === question.correct) {
                  otherButton.classList.add("correct");
                }
              });
              button.classList.add(isCorrect ? "correct" : "incorrect");
            feedback.textContent = isCorrect ? question.explanation : `Not quite. ${question.explanation}`;
              updateDashboard();
              refreshStatus();
            });

            choices.appendChild(button);
          });

          item.appendChild(choices);
        }

        const feedback = document.createElement("p");
        feedback.className = "feedback-line";
        item.appendChild(feedback);

        container.appendChild(item);
      });
    }

    resetBtn.addEventListener("click", () => {
      stateBucket.answered = 0;
      stateBucket.score = 0;
      stateBucket.locked.clear();
      refreshStatus();
      updateDashboard();
      render();
    });

    refreshStatus();
    render();
  }

  function renderWriting() {
    const container = document.getElementById("writingQuiz");
    const statusEl = document.getElementById("writingStatus");
    const resetBtn = document.getElementById("resetWriting");
    const stateBucket = state.writing;

    function refreshStatus() {
      statusEl.textContent = `${stateBucket.answered} / ${writingItems.length} classified`;
    }

    function render() {
      container.innerHTML = "";

      writingItems.forEach((item, index) => {
        const card = document.createElement("article");
        card.className = "writing-item";

        const text = document.createElement("p");
        text.textContent = item.text;
        card.appendChild(text);

        const actions = document.createElement("div");
        actions.className = "writing-actions";

        ["formal", "informal"].forEach((label) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "register-btn";
          button.textContent = label === "formal" ? "Formal" : "Informal";

          const key = `${index}-${label}`;
          if (stateBucket.locked.has(key)) {
            button.disabled = true;
            button.classList.add(label === item.correct ? "correct" : "incorrect");
          }

          button.addEventListener("click", () => {
            if (stateBucket.locked.has(key)) return;

            stateBucket.locked.add(key);
            stateBucket.answered += 1;
            const isCorrect = label === item.correct;
            if (isCorrect) {
              stateBucket.score += 1;
            }

            [...actions.querySelectorAll("button")].forEach((otherButton, otherIndex) => {
              otherButton.disabled = true;
              if (otherIndex === (item.correct === "formal" ? 0 : 1)) {
                otherButton.classList.add("correct");
              }
            });

            button.classList.add(isCorrect ? "correct" : "incorrect");
            refreshStatus();
            updateDashboard();
          });

          actions.appendChild(button);
        });

        card.appendChild(actions);
        container.appendChild(card);
      });
    }

    resetBtn.addEventListener("click", () => {
      stateBucket.answered = 0;
      stateBucket.score = 0;
      stateBucket.locked.clear();
      refreshStatus();
      updateDashboard();
      render();
    });

    refreshStatus();
    render();
  }

  function renderFinal() {
    const container = document.getElementById("finalQuiz");
    const statusEl = document.getElementById("finalStatus");
    const resetBtn = document.getElementById("resetFinal");
    const stateBucket = state.final;

    function refreshStatus() {
      statusEl.textContent = `${stateBucket.answered} / ${finalQuestions.length} answered`;
    }

    function render() {
      container.innerHTML = "";

      finalQuestions.forEach((question, index) => {
        const item = document.createElement("article");
        item.className = "quiz-item";

        const title = document.createElement("h5");
        title.textContent = question.prompt;
        item.appendChild(title);

        const choices = document.createElement("div");
        choices.className = "choices";

        question.options.forEach((option, choiceIndex) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "choice-btn";
          button.textContent = option;

          const key = `${index}-${choiceIndex}`;
          if (stateBucket.locked.has(key)) {
            button.disabled = true;
            button.classList.add(choiceIndex === question.correct ? "correct" : "incorrect");
          }

          button.addEventListener("click", () => {
            if (stateBucket.locked.has(key)) return;

            stateBucket.locked.add(key);
            stateBucket.answered += 1;
            const isCorrect = choiceIndex === question.correct;
            if (isCorrect) {
              stateBucket.score += 1;
            }

            [...choices.querySelectorAll("button")].forEach((otherButton, otherIndex) => {
              otherButton.disabled = true;
              if (otherIndex === question.correct) {
                otherButton.classList.add("correct");
              }
            });

            button.classList.add(isCorrect ? "correct" : "incorrect");
            feedback.textContent = isCorrect ? question.explanation : `Incorrect. ${question.explanation}`;
            refreshStatus();
            updateDashboard();
          });

          choices.appendChild(button);
        });

        const feedback = document.createElement("p");
        feedback.className = "feedback-line";

        item.appendChild(choices);
        item.appendChild(feedback);
        container.appendChild(item);
      });
    }

    resetBtn.addEventListener("click", () => {
      stateBucket.answered = 0;
      stateBucket.score = 0;
      stateBucket.locked.clear();
      refreshStatus();
      updateDashboard();
      render();
    });

    refreshStatus();
    render();
  }

  function initRevealObserver() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.16 }
    );

    items.forEach((item) => observer.observe(item));
  }

  renderVocab();
  renderQuiz(
    document.getElementById("grammarQuiz"),
    grammarQuestions,
    "grammar",
    document.getElementById("grammarStatus"),
    document.getElementById("resetGrammar")
  );
  renderQuiz(
    document.getElementById("communicationQuiz"),
    communicationQuestions,
    "communication",
    document.getElementById("communicationStatus"),
    document.getElementById("resetCommunication")
  );
  renderWriting();
  renderFinal();
  initRevealObserver();
  updateDashboard();
});
