document.addEventListener("DOMContentLoaded", () => {
  const storageKey = "cricket-scorer-innings";
  const totalScore = document.querySelector("[data-total-score]");
  const overs = document.querySelector("[data-overs]");
  const batterName = document.querySelector("[data-batter-name]");
  const batterScore = document.querySelector("[data-batter-score]");
  const dismissedList = document.querySelector("[data-dismissed-list]");
  const status = document.querySelector("[data-status]");
  const runButtons = document.querySelectorAll("[data-runs]");
  const extraButtons = document.querySelectorAll("[data-extra]");
  const wicketButton = document.querySelector("[data-wicket]");
  const resetButton = document.querySelector("[data-reset]");

  const newInnings = () => ({
    total: 0,
    wickets: 0,
    legalBalls: 0,
    currentBatter: { name: "", runs: 0 },
    extras: { byes: 0, wides: 0, legByes: 0 },
    dismissed: [],
  });

  const loadInnings = () => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? { ...newInnings(), ...JSON.parse(saved) } : newInnings();
    } catch {
      return newInnings();
    }
  };

  let innings = loadInnings();

  const saveInnings = () => {
    localStorage.setItem(storageKey, JSON.stringify(innings));
    status.textContent = "Scorecard saved automatically.";
  };

  const renderDismissed = () => {
    dismissedList.textContent = "";
    if (innings.dismissed.length === 0) {
      dismissedList.innerHTML = '<tr><td class="empty-row" colspan="2">No wickets have fallen.</td></tr>';
      return;
    }

    innings.dismissed.forEach((player) => {
      const row = document.createElement("tr");
      const name = document.createElement("td");
      const runs = document.createElement("td");
      name.textContent = player.name;
      runs.textContent = player.runs;
      row.append(name, runs);
      dismissedList.append(row);
    });
  };

  const render = () => {
    totalScore.textContent = `${innings.total}/${innings.wickets}`;
    overs.textContent = `${Math.floor(innings.legalBalls / 6)}.${innings.legalBalls % 6} overs`;
    batterName.value = innings.currentBatter.name;
    batterScore.innerHTML = `<span>RUNS</span>${innings.currentBatter.runs}`;
    renderDismissed();
  };

  const requireBatter = () => {
    const name = batterName.value.trim();
    if (name) {
      innings.currentBatter.name = name;
      return true;
    }

    status.textContent = "Enter the current batter's name before scoring runs.";
    batterName.focus();
    return false;
  };

  const addRuns = (runs) => {
    if (!requireBatter()) return;
    innings.total += runs;
    innings.currentBatter.runs += runs;
    innings.legalBalls += 1;
    saveInnings();
    render();
  };

  const addExtra = (type) => {
    innings.total += 1;
    innings.extras[type] += 1;
    if (type !== "wides") innings.legalBalls += 1;
    saveInnings();
    render();
  };

  runButtons.forEach((button) => {
    button.addEventListener("click", () => addRuns(Number(button.dataset.runs)));
  });

  extraButtons.forEach((button) => {
    button.addEventListener("click", () => addExtra(button.dataset.extra));
  });

  wicketButton.addEventListener("click", () => {
    if (innings.wickets >= 10) {
      status.textContent = "All 10 wickets have already fallen.";
      return;
    }
    if (!requireBatter()) return;

    innings.dismissed.push({ ...innings.currentBatter });
    innings.wickets += 1;
    innings.legalBalls += 1;
    innings.currentBatter = { name: "", runs: 0 };
    saveInnings();
    render();
    batterName.focus();
  });

  batterName.addEventListener("change", () => {
    innings.currentBatter.name = batterName.value.trim();
    saveInnings();
  });

  resetButton.addEventListener("click", () => {
    if (!window.confirm("Reset this innings and remove the saved scorecard?")) return;
    innings = newInnings();
    localStorage.removeItem(storageKey);
    status.textContent = "Innings reset.";
    render();
  });

  render();
});
