(function () {
  "use strict";

  var DEFAULT_NAMES = [
    "陈嘉宁", "林知夏", "周予安", "苏晚晴",
    "顾明远", "沈星河", "许知意", "陆景行",
    "唐可欣", "宋清和", "叶芷晴", "程亦凡"
  ];

  var PRIZE_DEFS = [
    { id: "first", name: "一等奖", quota: 1 },
    { id: "second", name: "二等奖", quota: 2 },
    { id: "third", name: "三等奖", quota: 3 }
  ];

  var ROLL_INTERVAL = 70;
  var TOAST_DURATION = 2000;
  var AVATAR_CLASS_COUNT = 6;
  var THEME_KEY = "raffle-theme";

  var state = {
    allNames: DEFAULT_NAMES.slice(),
    pool: DEFAULT_NAMES.slice(),
    prizes: PRIZE_DEFS.map(function (prize) {
      return { id: prize.id, name: prize.name, quota: prize.quota };
    }),
    winners: {},
    excludeWinners: true,
    currentPrizeId: PRIZE_DEFS[0].id,
    timer: null,
    isRolling: false,
    lastRollCard: null,
    toastTimer: null
  };

  var el = {};
  var quotaInputs = [];

  function init() {
    cacheElements();
    initTheme();
    resetWinners();
    buildQuotaInputs();
    renderPrizeSelect();
    buildCards();
    bindEvents();
    setScreen("idle", "准备开始");
    updateStatus();
  }

  function cacheElements() {
    el.wall = document.getElementById("wall");
    el.bigName = document.getElementById("bigName");
    el.screenPrize = document.getElementById("screenPrize");
    el.screenHint = document.getElementById("screenHint");
    el.statQuota = document.getElementById("statQuota");
    el.statPool = document.getElementById("statPool");
    el.statDone = document.getElementById("statDone");
    el.dockTip = document.getElementById("dockTip");
    el.wallCount = document.getElementById("wallCount");
    el.prizeSelect = document.getElementById("prizeSelect");
    el.btnRoll = document.getElementById("btnRoll");
    el.btnTheme = document.getElementById("btnTheme");
    el.themeIcon = document.getElementById("themeIcon");
    el.btnConfig = document.getElementById("btnConfig");
    el.btnResults = document.getElementById("btnResults");
    el.configModal = document.getElementById("configModal");
    el.resultsModal = document.getElementById("resultsModal");
    el.namesInput = document.getElementById("namesInput");
    el.quotaGrid = document.getElementById("quotaGrid");
    el.excludeToggle = document.getElementById("excludeToggle");
    el.btnApplyConfig = document.getElementById("btnApplyConfig");
    el.resultsBody = document.getElementById("resultsBody");
    el.toast = document.getElementById("toast");
  }

  function getStoredTheme() {
    try {
      var value = localStorage.getItem(THEME_KEY);
      return value === "dark" || value === "light" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function getSystemTheme() {
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function getEffectiveTheme() {
    return document.documentElement.dataset.theme || getSystemTheme();
  }

  function applyTheme(theme, persist) {
    if (theme === "dark" || theme === "light") {
      document.documentElement.dataset.theme = theme;
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (error) {
      }
    }
    updateThemeButton();
  }

  function updateThemeButton() {
    var isDark = getEffectiveTheme() === "dark";
    el.themeIcon.textContent = isDark ? "☀" : "☾";
    var label = isDark ? "切换到浅色模式" : "切换到深色模式";
    el.btnTheme.setAttribute("aria-label", label);
    el.btnTheme.title = label;
  }

  function initTheme() {
    var stored = getStoredTheme();
    if (stored) {
      document.documentElement.dataset.theme = stored;
    }
    updateThemeButton();
    if (window.matchMedia) {
      var media = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function () {
        if (!document.documentElement.dataset.theme) updateThemeButton();
      };
      if (media.addEventListener) {
        media.addEventListener("change", onChange);
      } else if (media.addListener) {
        media.addListener(onChange);
      }
    }
  }

  function resetWinners() {
    state.winners = {};
    state.prizes.forEach(function (prize) {
      state.winners[prize.id] = [];
    });
  }

  function getPrize(prizeId) {
    for (var i = 0; i < state.prizes.length; i++) {
      if (state.prizes[i].id === prizeId) return state.prizes[i];
    }
    return null;
  }

  function buildQuotaInputs() {
    el.quotaGrid.innerHTML = "";
    quotaInputs = [];
    state.prizes.forEach(function (prize) {
      var item = document.createElement("div");
      item.className = "quota-item";

      var label = document.createElement("label");
      label.textContent = prize.name;

      var input = document.createElement("input");
      input.type = "number";
      input.min = "0";
      input.step = "1";
      input.className = "quota-input";
      input.dataset.prizeId = prize.id;
      input.value = prize.quota;
      input.setAttribute("aria-label", prize.name + "名额");

      item.appendChild(label);
      item.appendChild(input);
      el.quotaGrid.appendChild(item);
      quotaInputs.push(input);
    });
  }

  function renderPrizeSelect() {
    el.prizeSelect.innerHTML = "";
    state.prizes.forEach(function (prize) {
      var option = document.createElement("option");
      option.value = prize.id;
      option.textContent = prize.name + " · 名额 " + prize.quota;
      el.prizeSelect.appendChild(option);
    });
    if (!getPrize(state.currentPrizeId)) {
      state.currentPrizeId = state.prizes[0].id;
    }
    el.prizeSelect.value = state.currentPrizeId;
  }

  function avatarClassFor(name) {
    var hash = 0;
    for (var i = 0; i < name.length; i++) {
      hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    }
    return "c" + (hash % AVATAR_CLASS_COUNT + 1);
  }

  function buildCards() {
    el.wall.innerHTML = "";
    state.lastRollCard = null;
    el.wallCount.textContent = state.allNames.length + " 人";
    state.allNames.forEach(function (name, index) {
      var card = document.createElement("div");
      card.className = "card";
      card.dataset.name = name;

      var number = document.createElement("span");
      number.className = "card-index";
      number.textContent = (index + 1 < 10 ? "0" : "") + (index + 1);

      var avatar = document.createElement("div");
      avatar.className = "avatar " + avatarClassFor(name);
      avatar.textContent = name.charAt(0);

      var label = document.createElement("div");
      label.className = "name";
      label.textContent = name;

      card.appendChild(number);
      card.appendChild(avatar);
      card.appendChild(label);
      el.wall.appendChild(card);
    });
  }

  function setScreen(mode, text) {
    el.bigName.textContent = text;
    el.bigName.classList.remove("is-idle", "is-rolling", "is-win");
    el.bigName.classList.add("is-" + mode);

    var hints = {
      idle: "点击开始抽奖",
      rolling: "滚动中 · 按空格或点击暂停",
      win: "本轮中奖名单"
    };
    el.screenHint.textContent = hints[mode];
  }

  function updateStatus() {
    var prize = getPrize(state.currentPrizeId);
    var done = state.winners[prize.id].length;
    var remaining = Math.max(0, prize.quota - done);

    el.screenPrize.textContent = prize.name;
    el.statQuota.textContent = remaining;
    el.statPool.textContent = state.pool.length;
    el.statDone.textContent = done + " / " + prize.quota;
    el.dockTip.textContent = "「" + prize.name + "」名额 " + prize.quota + " 人 · 已抽 " + done + " 人";
  }

  function hasWon(name) {
    for (var i = 0; i < state.prizes.length; i++) {
      var list = state.winners[state.prizes[i].id];
      if (list.indexOf(name) !== -1) return true;
    }
    return false;
  }

  function syncCards() {
    var cards = el.wall.querySelectorAll(".card");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      card.classList.remove("rolling");
      if (hasWon(card.dataset.name)) {
        if (!card.classList.contains("win")) card.classList.add("win");
      } else {
        card.classList.remove("win");
      }
    }
    state.lastRollCard = null;
  }

  function startRoll() {
    if (state.isRolling) return;

    var prize = getPrize(state.currentPrizeId);
    var remaining = prize.quota - state.winners[prize.id].length;
    if (remaining <= 0) {
      showToast("「" + prize.name + "」名额已抽完，请选择其他奖项");
      return;
    }
    if (state.pool.length === 0) {
      showToast("抽奖池已空，请调整配置");
      return;
    }

    state.isRolling = true;
    el.btnRoll.textContent = "暂停";
    el.btnRoll.classList.add("is-pause");
    setScreen("rolling", "…");
    state.timer = setInterval(tickRoll, ROLL_INTERVAL);
    tickRoll();
  }

  function tickRoll() {
    if (state.pool.length === 0) return;

    var k = Math.floor(Math.random() * state.pool.length);
    setScreen("rolling", state.pool[k]);

    var cards = el.wall.querySelectorAll(".card");
    var eligible = [];
    for (var i = 0; i < cards.length; i++) {
      if (state.pool.indexOf(cards[i].dataset.name) !== -1) {
        eligible.push(cards[i]);
      }
    }
    if (eligible.length === 0) return;

    var pick = eligible[Math.floor(Math.random() * eligible.length)];
    if (eligible.length > 1 && pick === state.lastRollCard) {
      pick = eligible[(eligible.indexOf(pick) + 1) % eligible.length];
    }

    for (var j = 0; j < cards.length; j++) {
      cards[j].classList.remove("rolling");
    }
    pick.classList.add("rolling");
    state.lastRollCard = pick;
  }

  function pauseRoll() {
    if (!state.isRolling) return;

    clearInterval(state.timer);
    state.timer = null;
    state.isRolling = false;
    el.btnRoll.textContent = "开始抽奖";
    el.btnRoll.classList.remove("is-pause");

    var prize = getPrize(state.currentPrizeId);
    var remaining = prize.quota - state.winners[prize.id].length;
    var drawPool = state.pool.slice();
    var drawCount = Math.min(remaining, drawPool.length);
    var drawn = [];

    for (var i = 0; i < drawCount; i++) {
      var k = Math.floor(Math.random() * drawPool.length);
      var name = drawPool.splice(k, 1)[0];
      if (state.excludeWinners) {
        var poolIndex = state.pool.indexOf(name);
        if (poolIndex !== -1) state.pool.splice(poolIndex, 1);
      }
      state.winners[prize.id].push(name);
      drawn.push(name);
    }

    syncCards();
    if (drawn.length > 0) {
      setScreen("win", drawn.join("、"));
    } else {
      setScreen("idle", "准备开始");
    }
    updateStatus();

    if (drawn.length < remaining) {
      showToast("抽奖池人数不足，本轮只抽出 " + drawn.length + " 人");
    } else {
      showToast("「" + prize.name + "」已抽出 " + drawn.length + " 位中奖者");
    }
  }

  function stopRollSilently() {
    if (state.timer !== null) {
      clearInterval(state.timer);
      state.timer = null;
    }
    state.isRolling = false;
    el.btnRoll.textContent = "开始抽奖";
    el.btnRoll.classList.remove("is-pause");

    var cards = el.wall.querySelectorAll(".card");
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.remove("rolling");
    }
    state.lastRollCard = null;

    var prize = getPrize(state.currentPrizeId);
    var list = state.winners[prize.id];
    if (list.length > 0) {
      setScreen("win", list.join("、"));
    } else {
      setScreen("idle", "准备开始");
    }
  }

  function toggleRoll() {
    if (state.isRolling) {
      pauseRoll();
    } else {
      startRoll();
    }
  }

  function parseNames(text) {
    var parts = text.split(/[\s,，、;；]+/);
    var result = [];
    for (var i = 0; i < parts.length; i++) {
      var name = parts[i].trim();
      if (name !== "" && result.indexOf(name) === -1) {
        result.push(name);
      }
    }
    return result;
  }

  function fillConfigForm() {
    el.namesInput.value = state.allNames.join("\n");
    for (var i = 0; i < quotaInputs.length; i++) {
      var input = quotaInputs[i];
      var prize = getPrize(input.dataset.prizeId);
      input.value = prize.quota;
    }
    el.excludeToggle.checked = state.excludeWinners;
  }

  function applyConfig() {
    var names = parseNames(el.namesInput.value);
    if (names.length === 0) {
      showToast("名单不能为空，请至少输入一个名字");
      return;
    }

    var newQuotas = {};
    for (var i = 0; i < quotaInputs.length; i++) {
      var input = quotaInputs[i];
      var prizeId = input.dataset.prizeId;
      var raw = String(input.value).trim();
      var value = Number(raw);
      if (raw === "" || isNaN(value) || Math.floor(value) !== value || value < 0) {
        showToast("「" + getPrize(prizeId).name + "」名额需为不小于 0 的整数");
        return;
      }
      newQuotas[prizeId] = value;
    }

    stopRollSilently();
    state.allNames = names;
    state.pool = names.slice();
    state.prizes.forEach(function (prize) {
      prize.quota = newQuotas[prize.id];
    });
    resetWinners();
    state.excludeWinners = el.excludeToggle.checked;
    if (!getPrize(state.currentPrizeId)) {
      state.currentPrizeId = state.prizes[0].id;
    }

    buildCards();
    renderPrizeSelect();
    setScreen("idle", "准备开始");
    updateStatus();
    closeModal(el.configModal);
    showToast("配置已应用，抽奖已重置");
  }

  function renderResults() {
    el.resultsBody.innerHTML = "";
    state.prizes.forEach(function (prize) {
      var list = state.winners[prize.id];

      var group = document.createElement("div");
      group.className = "result-group";

      var head = document.createElement("div");
      head.className = "result-head";
      var title = document.createElement("span");
      title.className = "result-title";
      title.textContent = prize.name;
      var count = document.createElement("span");
      count.className = "result-count";
      count.textContent = "已抽 " + list.length + " / " + prize.quota;
      head.appendChild(title);
      head.appendChild(count);
      group.appendChild(head);

      var listWrap = document.createElement("div");
      listWrap.className = "result-list";
      if (list.length === 0) {
        var empty = document.createElement("span");
        empty.className = "result-empty";
        empty.textContent = "暂未抽奖";
        listWrap.appendChild(empty);
      } else {
        list.forEach(function (name) {
          var chip = document.createElement("button");
          chip.type = "button";
          chip.className = "winner-chip";
          chip.textContent = name;
          chip.title = "点击移除中奖资格";
          chip.addEventListener("click", makeRemoveHandler(prize.id, name));
          listWrap.appendChild(chip);
        });
      }
      group.appendChild(listWrap);
      el.resultsBody.appendChild(group);
    });
  }

  function makeRemoveHandler(prizeId, name) {
    return function () {
      removeWinner(prizeId, name);
    };
  }

  function removeWinner(prizeId, name) {
    var list = state.winners[prizeId];
    var index = list.indexOf(name);
    if (index === -1) return;
    list.splice(index, 1);

    if (state.pool.indexOf(name) === -1) {
      state.pool.push(name);
    }

    syncCards();
    if (!state.isRolling) {
      var prize = getPrize(state.currentPrizeId);
      var current = state.winners[prize.id];
      if (current.length > 0) {
        setScreen("win", current.join("、"));
      } else {
        setScreen("idle", "准备开始");
      }
    }
    updateStatus();
    renderResults();
    showToast("已移除「" + name + "」的中奖资格，已回到抽奖池");
  }

  function openModal(modal) {
    el.configModal.classList.add("hide");
    el.resultsModal.classList.add("hide");
    modal.classList.remove("hide");
  }

  function closeModal(modal) {
    modal.classList.add("hide");
  }

  function isAnyModalOpen() {
    return !el.configModal.classList.contains("hide") || !el.resultsModal.classList.contains("hide");
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");
    if (state.toastTimer !== null) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      el.toast.classList.remove("show");
      state.toastTimer = null;
    }, TOAST_DURATION);
  }

  function handleKeydown(event) {
    if (event.key === "Escape" || event.key === "Esc") {
      if (!el.configModal.classList.contains("hide")) {
        closeModal(el.configModal);
        return;
      }
      if (!el.resultsModal.classList.contains("hide")) {
        closeModal(el.resultsModal);
        return;
      }
    }

    if (event.code !== "Space" && event.key !== " " && event.key !== "Spacebar") return;
    if (isAnyModalOpen()) return;

    var target = event.target;
    var tag = target && target.tagName ? target.tagName : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON" || (target && target.isContentEditable)) {
      return;
    }

    event.preventDefault();
    toggleRoll();
  }

  function bindEvents() {
    el.btnRoll.addEventListener("click", toggleRoll);

    el.btnTheme.addEventListener("click", function () {
      applyTheme(getEffectiveTheme() === "dark" ? "light" : "dark", true);
    });

    el.prizeSelect.addEventListener("change", function () {
      if (state.isRolling) stopRollSilently();
      state.currentPrizeId = el.prizeSelect.value;
      var prize = getPrize(state.currentPrizeId);
      var list = state.winners[prize.id];
      if (list.length > 0) {
        setScreen("win", list.join("、"));
      } else {
        setScreen("idle", "准备开始");
      }
      updateStatus();
    });

    el.btnConfig.addEventListener("click", function () {
      if (state.isRolling) stopRollSilently();
      fillConfigForm();
      openModal(el.configModal);
    });

    el.btnResults.addEventListener("click", function () {
      if (state.isRolling) stopRollSilently();
      renderResults();
      openModal(el.resultsModal);
    });

    el.btnApplyConfig.addEventListener("click", applyConfig);

    var closeButtons = document.querySelectorAll("[data-close]");
    for (var i = 0; i < closeButtons.length; i++) {
      closeButtons[i].addEventListener("click", function () {
        closeModal(document.getElementById(this.dataset.close));
      });
    }

    [el.configModal, el.resultsModal].forEach(function (modal) {
      modal.addEventListener("click", function (event) {
        if (event.target === modal) closeModal(modal);
      });
    });

    document.addEventListener("keydown", handleKeydown);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
