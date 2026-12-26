const state = {
  step: 1,
  roleId: null,
  selectedModules: new Set(),
  moduleQuery: "",
  ui: { ...DEFAULT_CONFIG.ui },
  params: { ...DEFAULT_CONFIG.params },
  prompt: ""
};

const STEP_TITLES = {
  1: "选择岗位",
  2: "功能模块",
  3: "UI 设计",
  4: "参数与后端",
  5: "生成提示词"
};

const STEP_HINTS = {
  1: "先确定工作台面向的岗位",
  2: "勾选需要包含的功能模块",
  3: "设置整体风格、主题色与布局",
  4: "补充数据存储与后端参数",
  5: "复制或下载生成的提示词"
};

const THEME_STORAGE_KEY = "workbench-prompt-theme";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const els = {
  themeToggle: $("#themeToggle"),
  stepper: $("#stepper"),
  steps: $$(".step"),
  panels: $$(".panel"),
  roleGrid: $("#roleGrid"),
  roleCountBadge: $("#roleCountBadge"),
  moduleContext: $("#moduleContext"),
  moduleSearch: $("#moduleSearch"),
  moduleCount: $("#moduleCount"),
  selectAllModulesBtn: $("#selectAllModulesBtn"),
  clearModulesBtn: $("#clearModulesBtn"),
  moduleProgressBar: $("#moduleProgressBar"),
  moduleCategories: $("#moduleCategories"),
  styleGrid: $("#styleGrid"),
  styleSelectedHint: $("#styleSelectedHint"),
  colorSwatches: $("#colorSwatches"),
  customThemeColor: $("#customThemeColor"),
  themeColorHex: $("#themeColorHex"),
  layoutGrid: $("#layoutGrid"),
  layoutSelectedHint: $("#layoutSelectedHint"),
  uiPreview: $("#uiPreview"),
  uiPreviewCaption: $("#uiPreviewCaption"),
  storageSelect: $("#storageSelect"),
  sampleCount: $("#sampleCount"),
  sampleCountError: $("#sampleCountError"),
  pageCount: $("#pageCount"),
  pageCountError: $("#pageCountError"),
  enableCharts: $("#enableCharts"),
  notes: $("#notes"),
  notesCount: $("#notesCount"),
  paramsSummary: $("#paramsSummary"),
  promptOutput: $("#promptOutput"),
  resultMeta: $("#resultMeta"),
  copyPromptBtn: $("#copyPromptBtn"),
  downloadPromptBtn: $("#downloadPromptBtn"),
  copyStatus: $("#copyStatus"),
  prevBtn: $("#prevBtn"),
  nextBtn: $("#nextBtn"),
  stepHint: $("#stepHint"),
  toast: $("#toast")
};

let toastTimer = null;
let copyStatusTimer = null;
let resizeTimer = null;

function createEl(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    els.toast.classList.remove("show");
  }, 2200);
}

function getStoredTheme() {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch (error) {
    return null;
  }
}

function getPreferredTheme() {
  const stored = getStoredTheme();
  if (stored) return stored;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme, persist = false) {
  const normalized = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = normalized;
  els.themeToggle.setAttribute("aria-pressed", String(normalized === "dark"));

  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch (error) {}
  }
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next, true);
  showToast(next === "dark" ? "已切换到深色模式" : "已切换到浅色模式");
}

function initTheme() {
  applyTheme(getPreferredTheme(), false);
  if (!window.matchMedia) return;

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleSystemThemeChange = (event) => {
    if (!getStoredTheme()) {
      applyTheme(event.matches ? "dark" : "light", false);
    }
  };

  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", handleSystemThemeChange);
  } else if (typeof mediaQuery.addListener === "function") {
    mediaQuery.addListener(handleSystemThemeChange);
  }
}

function getCurrentRole() {
  return getRoleById(state.roleId);
}

function getCurrentModule(moduleId) {
  const role = getCurrentRole();
  return role ? role.modules.find((module) => module.id === moduleId) || null : null;
}

/* Step 1: roles */

function renderRoles() {
  els.roleGrid.replaceChildren();

  ROLE_DATA.forEach((role) => {
    const selected = state.roleId === role.id;
    const card = createEl("button", `role-card${selected ? " selected" : ""}`);
    card.type = "button";
    card.dataset.roleId = role.id;
    card.setAttribute("aria-pressed", String(selected));

    const badge = createEl("span", "role-badge", role.code);
    badge.setAttribute("aria-hidden", "true");

    const info = createEl("span", "role-info");
    info.append(
      createEl("span", "role-name", role.name),
      createEl("span", "role-summary", role.summary),
      createEl("span", "role-meta", `${role.groups.length} 类 · ${role.moduleCount} 个模块`)
    );

    card.append(badge, info);
    els.roleGrid.append(card);
  });

  els.roleCountBadge.textContent = `${ROLE_DATA.length} 个岗位`;
}

function selectRole(roleId) {
  if (!getRoleById(roleId) || state.roleId === roleId) return;

  const hadSelection = state.selectedModules.size > 0;
  state.roleId = roleId;
  state.selectedModules.clear();
  state.moduleQuery = "";
  state.prompt = "";
  els.moduleSearch.value = "";

  renderRoles();
  renderModuleStep();
  renderParamsSummary();

  if (hadSelection) {
    showToast("已切换岗位，原已选模块已清空");
  }
}

/* Step 2: modules */

function renderModuleStep() {
  const role = getCurrentRole();
  els.moduleContext.replaceChildren();

  if (!role) {
    const empty = createEl("div", "empty-state");
    empty.append(
      createEl("strong", "", "尚未选择岗位"),
      createEl("span", "", "选择岗位后，这里会展示对应的 5 类 50 个功能模块。")
    );
    els.moduleCategories.replaceChildren(empty);
    syncModuleUI();
    return;
  }

  const badge = createEl("span", "module-context-badge", role.code);
  badge.setAttribute("aria-hidden", "true");
  const copy = createEl("div", "module-context-copy");
  copy.append(
    createEl("strong", "", `${role.name} · ${role.moduleCount} 个功能模块`),
    createEl("span", "", role.summary)
  );
  els.moduleContext.append(badge, copy);

  renderModuleCategories();
}

function renderModuleCategories() {
  const role = getCurrentRole();
  els.moduleCategories.replaceChildren();
  if (!role) return;

  const query = state.moduleQuery.trim().toLowerCase();
  let matchCount = 0;

  role.groups.forEach((group) => {
    const groupMatchesQuery = Boolean(query) && group.name.toLowerCase().includes(query);
    const visibleModules = group.modules.filter((module) => {
      if (!query) return true;
      return groupMatchesQuery || module.name.toLowerCase().includes(query);
    });

    matchCount += visibleModules.length;
    if (query && visibleModules.length === 0) return;

    const card = createEl("section", "category-card");
    card.dataset.categoryId = group.id;

    const head = createEl("div", "category-head");
    const title = createEl("div", "category-title");
    title.append(
      createEl("span", "category-name", group.name),
      createEl("span", "category-count")
    );
    const countEl = $(".category-count", title);
    countEl.dataset.categoryCount = group.id;

    const toggleBtn = createEl("button", "btn btn-secondary btn-sm", "全选本类");
    toggleBtn.type = "button";
    toggleBtn.dataset.action = "toggle-category";
    toggleBtn.dataset.categoryId = group.id;
    toggleBtn.title = "选择该分类全部 10 个模块";

    head.append(title, toggleBtn);

    const body = createEl("div", "category-body");
    const chipGrid = createEl("div", "chip-grid");

    visibleModules.forEach((module) => {
      const chip = createEl("button", "module-chip");
      chip.type = "button";
      chip.dataset.moduleId = module.id;

      const check = createEl("span", "chip-check");
      check.setAttribute("aria-hidden", "true");
      chip.append(check, document.createTextNode(module.name));
      chipGrid.append(chip);
    });

    body.append(chipGrid);
    card.append(head, body);
    els.moduleCategories.append(card);
  });

  if (query && matchCount === 0) {
    const empty = createEl("div", "empty-state");
    empty.append(
      createEl("strong", "", "没有找到匹配的模块"),
      createEl("span", "", `未找到包含“${state.moduleQuery.trim()}”的功能模块，换个关键词试试。`)
    );
    const clearSearchBtn = createEl("button", "btn btn-secondary btn-sm", "清空搜索");
    clearSearchBtn.type = "button";
    clearSearchBtn.dataset.action = "clear-search";
    empty.append(clearSearchBtn);
    els.moduleCategories.append(empty);
  }

  syncModuleUI();
}

function syncModuleUI() {
  const role = getCurrentRole();
  const total = role ? role.moduleCount : 50;
  const selectedCount = state.selectedModules.size;
  const query = state.moduleQuery.trim().toLowerCase();

  els.moduleCount.textContent = `已选 ${selectedCount} / ${total}`;
  els.moduleProgressBar.style.width = `${total ? (selectedCount / total) * 100 : 0}%`;

  $$(".module-chip", els.moduleCategories).forEach((chip) => {
    const selected = state.selectedModules.has(chip.dataset.moduleId);
    chip.classList.toggle("selected", selected);
    chip.setAttribute("aria-pressed", String(selected));
  });

  if (!role) return;

  role.groups.forEach((group) => {
    const ids = group.modules.map((module) => module.id);
    const selectedInGroup = ids.filter((id) => state.selectedModules.has(id)).length;
    const groupMatchesQuery = Boolean(query) && group.name.toLowerCase().includes(query);
    const visibleCount = query
      ? groupMatchesQuery
        ? group.modules.length
        : group.modules.filter((module) => module.name.toLowerCase().includes(query)).length
      : group.modules.length;

    const countEl = $(`[data-category-count="${group.id}"]`, els.moduleCategories);
    if (countEl) {
      countEl.textContent = query
        ? `已选 ${selectedInGroup}/${group.modules.length} · 显示 ${visibleCount} 个`
        : `已选 ${selectedInGroup}/${group.modules.length}`;
    }

    const toggleBtn = $(
      `[data-action="toggle-category"][data-category-id="${group.id}"]`,
      els.moduleCategories
    );
    if (toggleBtn) {
      const allSelected = selectedInGroup === group.modules.length;
      toggleBtn.textContent = allSelected ? "取消本类" : "全选本类";
      toggleBtn.setAttribute("aria-pressed", String(allSelected));
    }
  });
}

function toggleModule(moduleId) {
  if (!getCurrentModule(moduleId)) return;

  if (state.selectedModules.has(moduleId)) {
    state.selectedModules.delete(moduleId);
  } else {
    state.selectedModules.add(moduleId);
  }
  state.prompt = "";
  syncModuleUI();
  renderParamsSummary();
}

function toggleCategory(categoryId) {
  const role = getCurrentRole();
  if (!role) return;

  const group = role.groups.find((item) => item.id === categoryId);
  if (!group) return;

  const ids = group.modules.map((module) => module.id);
  const allSelected = ids.every((id) => state.selectedModules.has(id));

  if (allSelected) {
    ids.forEach((id) => state.selectedModules.delete(id));
  } else {
    ids.forEach((id) => state.selectedModules.add(id));
  }
  state.prompt = "";
  syncModuleUI();
  renderParamsSummary();
}

function selectAllModules() {
  const role = getCurrentRole();
  if (!role) return;
  role.modules.forEach((module) => state.selectedModules.add(module.id));
  state.prompt = "";
  syncModuleUI();
  renderParamsSummary();
  showToast(`已选择全部 ${role.moduleCount} 个模块`);
}

function clearModules() {
  if (state.selectedModules.size === 0) return;
  state.selectedModules.clear();
  state.prompt = "";
  syncModuleUI();
  renderParamsSummary();
  showToast("已清空已选模块");
}

/* Step 3: UI design */

function renderStyleOptions() {
  els.styleGrid.replaceChildren();

  STYLE_OPTIONS.forEach((style) => {
    const selected = state.ui.styleId === style.id;
    const card = createEl("button", `style-card${selected ? " selected" : ""}`);
    card.type = "button";
    card.dataset.styleId = style.id;
    card.setAttribute("aria-pressed", String(selected));

    const preview = createEl("span", "style-preview");
    preview.dataset.style = style.id;
    preview.setAttribute("aria-hidden", "true");
    preview.append(document.createElement("span"), document.createElement("span"), document.createElement("span"));

    card.append(
      preview,
      createEl("span", "style-name", style.name),
      createEl("span", "style-desc", style.description)
    );
    els.styleGrid.append(card);
  });
}

function selectStyle(styleId) {
  if (!STYLE_OPTIONS.some((style) => style.id === styleId)) return;
  state.ui.styleId = styleId;
  state.prompt = "";
  renderStyleOptions();
  updateUiPreview();
  renderParamsSummary();
}

function renderColorSwatches() {
  els.colorSwatches.replaceChildren();

  THEME_PRESETS.forEach((preset) => {
    const selected = state.ui.themeColor.toLowerCase() === preset.color.toLowerCase();
    const swatch = createEl("button", `color-swatch${selected ? " selected" : ""}`);
    swatch.type = "button";
    swatch.dataset.color = preset.color;
    swatch.style.backgroundColor = preset.color;
    swatch.title = `${preset.name} ${preset.color}`;
    swatch.setAttribute("aria-label", `${preset.name} ${preset.color}`);
    swatch.setAttribute("aria-pressed", String(selected));
    els.colorSwatches.append(swatch);
  });

  els.customThemeColor.value = state.ui.themeColor;
  els.themeColorHex.textContent = state.ui.themeColor.toUpperCase();
}

function selectThemeColor(color, fromCustom = false) {
  const normalized = String(color || "").trim().toLowerCase();
  if (!/^#[0-9a-f]{6}$/.test(normalized)) return;

  state.ui.themeColor = normalized;
  state.prompt = "";
  if (fromCustom) {
    els.customThemeColor.value = normalized;
  }
  renderColorSwatches();
  updateUiPreview();
  renderParamsSummary();
}

function renderLayoutOptions() {
  els.layoutGrid.replaceChildren();

  LAYOUT_OPTIONS.forEach((layout) => {
    const selected = state.ui.layoutId === layout.id;
    const card = createEl("button", `layout-card${selected ? " selected" : ""}`);
    card.type = "button";
    card.dataset.layoutId = layout.id;
    card.setAttribute("aria-pressed", String(selected));

    const preview = createEl("span", "layout-preview");
    preview.dataset.layout = layout.id;
    preview.setAttribute("aria-hidden", "true");
    preview.append(
      createEl("span", "lp-top"),
      createEl("span", "lp-side"),
      createEl("span", "lp-main"),
      createEl("span", "lp-extra")
    );

    card.append(
      preview,
      createEl("span", "layout-name", layout.name),
      createEl("span", "layout-desc", layout.description)
    );
    els.layoutGrid.append(card);
  });
}

function selectLayout(layoutId) {
  if (!LAYOUT_OPTIONS.some((layout) => layout.id === layoutId)) return;
  state.ui.layoutId = layoutId;
  state.prompt = "";
  renderLayoutOptions();
  updateUiPreview();
  renderParamsSummary();
}

function updateUiPreview() {
  const style = getStyleById(state.ui.styleId);
  const layout = getLayoutById(state.ui.layoutId);
  const color = state.ui.themeColor.toUpperCase();

  els.uiPreview.dataset.style = style.id;
  els.uiPreview.dataset.layout = layout.id;
  els.uiPreview.style.setProperty("--preview-accent", state.ui.themeColor);
  els.uiPreviewCaption.textContent = `${style.name} · ${color} · ${layout.name}`;
  els.styleSelectedHint.textContent = style.name;
  els.layoutSelectedHint.textContent = layout.name;
  els.themeColorHex.textContent = color;
}

/* Step 4: parameters */

function initParamsForm() {
  els.storageSelect.replaceChildren();
  STORAGE_OPTIONS.forEach((option) => {
    const optionEl = document.createElement("option");
    optionEl.value = option.value;
    optionEl.textContent = option.label;
    els.storageSelect.append(optionEl);
  });

  els.storageSelect.value = state.params.storage;
  $$('input[name="needLogin"]').forEach((input) => {
    input.checked = (input.value === "yes") === state.params.needLogin;
  });
  els.sampleCount.value = state.params.sampleCount;
  els.pageCount.value = state.params.pageCount;
  els.enableCharts.checked = state.params.enableCharts;
  els.notes.value = state.params.notes;
  els.notesCount.textContent = String(state.params.notes.length);

  els.sampleCountError.textContent = "";
  els.pageCountError.textContent = "";
  els.sampleCount.classList.remove("invalid");
  els.pageCount.classList.remove("invalid");
  els.sampleCount.removeAttribute("aria-invalid");
  els.pageCount.removeAttribute("aria-invalid");
}

function parseIntegerInput(value) {
  const trimmed = String(value).trim();
  if (trimmed === "") return null;
  if (!/^-?\d+$/.test(trimmed)) return Number.NaN;
  return Number(trimmed);
}

function validateParams(showErrors = true) {
  const sample = state.params.sampleCount;
  const page = state.params.pageCount;
  let sampleMessage = "";
  let pageMessage = "";

  if (sample === null || Number.isNaN(sample)) {
    sampleMessage = "请输入示例数据条数。";
  } else if (!Number.isInteger(sample)) {
    sampleMessage = "示例数据条数必须是整数。";
  } else if (sample < 0 || sample > 1000) {
    sampleMessage = "请输入 0–1000 之间的整数。";
  }

  if (page === null || Number.isNaN(page)) {
    pageMessage = "请输入页面数量。";
  } else if (!Number.isInteger(page)) {
    pageMessage = "页面数量必须是整数。";
  } else if (page < 1 || page > 30) {
    pageMessage = "请输入 1–30 之间的整数。";
  }

  if (showErrors) {
    els.sampleCountError.textContent = sampleMessage;
    els.pageCountError.textContent = pageMessage;
    els.sampleCount.classList.toggle("invalid", Boolean(sampleMessage));
    els.pageCount.classList.toggle("invalid", Boolean(pageMessage));
    els.sampleCount.setAttribute("aria-invalid", String(Boolean(sampleMessage)));
    els.pageCount.setAttribute("aria-invalid", String(Boolean(pageMessage)));
  }

  return {
    valid: !sampleMessage && !pageMessage,
    sampleMessage,
    pageMessage
  };
}

function syncParamsFromForm() {
  const loginInput = $('input[name="needLogin"]:checked');
  state.params.storage = els.storageSelect.value;
  state.params.needLogin = loginInput ? loginInput.value === "yes" : true;
  state.params.sampleCount = parseIntegerInput(els.sampleCount.value);
  state.params.pageCount = parseIntegerInput(els.pageCount.value);
  state.params.enableCharts = els.enableCharts.checked;
  state.params.notes = els.notes.value;
  state.prompt = "";

  els.notesCount.textContent = String(state.params.notes.length);
  validateParams(true);
  renderParamsSummary();
}

function validateStep4() {
  syncParamsFromForm();
  const result = validateParams(true);
  if (result.sampleMessage) {
    els.sampleCount.focus();
    return result.sampleMessage;
  }
  if (result.pageMessage) {
    els.pageCount.focus();
    return result.pageMessage;
  }
  return "";
}

function appendSummaryRow(label, value) {
  els.paramsSummary.append(
    createEl("dt", "", label),
    createEl("dd", "", value)
  );
}

function renderParamsSummary() {
  const role = getCurrentRole();
  const style = getStyleById(state.ui.styleId);
  const layout = getLayoutById(state.ui.layoutId);
  const notes = state.params.notes.trim();
  const notesSummary = notes
    ? notes.length > 16
      ? `${notes.slice(0, 16)}…`
      : notes
    : "无";

  els.paramsSummary.replaceChildren();

  appendSummaryRow("岗位", role ? role.name : "未选择");
  appendSummaryRow("功能模块", `${state.selectedModules.size} / ${role ? role.moduleCount : 50} 个`);
  appendSummaryRow("整体风格", style.name);

  const colorRow = createEl("dd", "");
  const colorWrap = createEl("span", "summary-color");
  const colorDot = createEl("i");
  colorDot.style.backgroundColor = state.ui.themeColor;
  colorWrap.append(colorDot, document.createTextNode(state.ui.themeColor.toUpperCase()));
  colorRow.append(colorWrap);
  els.paramsSummary.append(createEl("dt", "", "主题色"), colorRow);

  appendSummaryRow("页面布局", layout.name);
  appendSummaryRow("数据存储", getStorageLabel(state.params.storage));
  appendSummaryRow("用户登录", state.params.needLogin ? "需要登录" : "无需登录");
  appendSummaryRow("示例数据", `${state.params.sampleCount === null || Number.isNaN(state.params.sampleCount) ? "未填写" : state.params.sampleCount} 条`);
  appendSummaryRow("统计图表", state.params.enableCharts ? "生成" : "不生成");
  appendSummaryRow("页面数量", `${state.params.pageCount === null || Number.isNaN(state.params.pageCount) ? "未填写" : state.params.pageCount} 页`);
  appendSummaryRow("补充说明", notesSummary);
}

/* Step 5: prompt */

function buildPrompt() {
  const role = getCurrentRole();
  if (!role) return "";

  const style = getStyleById(state.ui.styleId);
  const layout = getLayoutById(state.ui.layoutId);
  const selectedGroups = role.groups
    .map((group) => ({
      name: group.name,
      modules: group.modules.filter((module) => state.selectedModules.has(module.id))
    }))
    .filter((group) => group.modules.length > 0);
  const selectedCount = state.selectedModules.size;
  const params = state.params;
  const notes = params.notes.trim() || "无";

  const lines = [];
  lines.push("你是一名资深前端工程师兼产品设计师。请根据以下配置，设计并实现一个可直接运行的工作台 Web 应用。");
  lines.push("");
  lines.push("## 一、岗位与业务场景");
  lines.push(`- 目标岗位：${role.name}`);
  lines.push(`- 业务定位：${role.summary}`);
  lines.push(`- 页面主题：${role.name}工作台`);
  lines.push("");
  lines.push(`## 二、功能模块（已选 ${selectedCount} / ${role.moduleCount} 个）`);
  selectedGroups.forEach((group, index) => {
    lines.push(`${index + 1}. ${group.name}（${group.modules.length} 个）`);
    group.modules.forEach((module) => {
      lines.push(`   - ${module.name}`);
    });
  });
  lines.push("");
  lines.push("## 三、UI 与视觉设计");
  lines.push(`- 整体风格：${style.name}（${style.description}）`);
  lines.push(`- 主题色：${state.ui.themeColor.toUpperCase()}`);
  lines.push(`- 页面布局：${layout.name}（${layout.description}）`);
  lines.push("- 设计要求：使用语义化 HTML5、CSS3 Flexbox/Grid、CSS 变量与响应式布局；建立清晰的视觉层级、选中态、悬停态与空状态；同时适配桌面端与移动端。");
  lines.push("");
  lines.push("## 四、数据与后端参数");
  lines.push(`- 数据存储方式：${getStorageLabel(params.storage)}`);
  lines.push(`- 用户登录：${params.needLogin ? "需要登录" : "无需登录"}`);
  lines.push(`- 示例数据条数：${params.sampleCount} 条`);
  lines.push(`- 统计图表：${params.enableCharts ? "需要生成统计图表" : "不需要生成统计图表"}`);
  lines.push(`- 页面数量：${params.pageCount} 页`);
  lines.push(`- 其他补充说明：${notes}`);
  lines.push("");
  lines.push("## 五、交付要求");
  lines.push("1. 输出结构清晰、可直接运行的 HTML、CSS、JavaScript 代码；如无特别说明，优先使用原生技术，不依赖构建工具。");
  lines.push("2. 已选功能模块需完整体现在导航、页面或功能入口中，并按分类保持信息架构清晰。");
  lines.push("3. 实现必要的前置校验、操作反馈、空状态、加载状态与错误提示，保证交互闭环。");
  lines.push("4. 代码命名见名知意，核心状态与交互逻辑保持一致，关键部分给出简短注释。");
  lines.push("5. 若补充说明与默认设计存在冲突，以补充说明中的要求为准。");
  lines.push("");
  lines.push("请先给出信息架构与页面规划，再给出完整代码实现。");

  return lines.join("\n");
}

function renderResultMeta() {
  const role = getCurrentRole();
  els.resultMeta.replaceChildren();
  if (!role) return;

  const style = getStyleById(state.ui.styleId);
  const layout = getLayoutById(state.ui.layoutId);
  const tags = [
    `岗位：${role.name}`,
    `模块：${state.selectedModules.size} 个`,
    `风格：${style.name}`,
    `布局：${layout.name}`
  ];

  tags.forEach((text) => {
    els.resultMeta.append(createEl("span", "meta-tag", text));
  });

  const colorTag = createEl("span", "meta-tag");
  const colorDot = createEl("i");
  colorDot.style.backgroundColor = state.ui.themeColor;
  colorTag.append(colorDot, document.createTextNode(`主题色 ${state.ui.themeColor.toUpperCase()}`));
  els.resultMeta.append(colorTag);
}

function fallbackCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let success = false;
  try {
    success = document.execCommand("copy");
  } catch (error) {
    success = false;
  }
  textarea.remove();
  return success;
}

async function copyPrompt() {
  const text = els.promptOutput.value || state.prompt;
  if (!text) return;

  let copied = false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (error) {
      copied = false;
    }
  }
  if (!copied) {
    copied = fallbackCopy(text);
  }

  window.clearTimeout(copyStatusTimer);
  if (copied) {
    els.copyStatus.textContent = "已复制到剪贴板";
    els.copyPromptBtn.textContent = "已复制";
    showToast("提示词已复制");
    copyStatusTimer = window.setTimeout(() => {
      els.copyPromptBtn.textContent = "复制提示词";
      els.copyStatus.textContent = "";
    }, 2200);
  } else {
    els.copyStatus.textContent = "复制失败，请手动全选复制";
    showToast("复制失败，请手动全选复制");
  }
}

function downloadPrompt() {
  const text = els.promptOutput.value || state.prompt;
  if (!text) return;

  const role = getCurrentRole();
  const safeRoleName = (role ? role.name : "工作台").replace(/[\\/:*?"<>|]/g, "-");
  const filename = `工作台提示词-${safeRoleName}.txt`;
  const blob = new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  els.copyStatus.textContent = `已开始下载：${filename}`;
  showToast("提示词文件已开始下载");
  window.clearTimeout(copyStatusTimer);
  copyStatusTimer = window.setTimeout(() => {
    if (els.copyStatus.textContent.startsWith("已开始下载")) {
      els.copyStatus.textContent = "";
    }
  }, 2600);
}

/* Step navigation */

function scrollActiveStepIntoView() {
  const activeStep = els.steps.find((step) => step.classList.contains("active"));
  if (!activeStep || els.stepper.scrollWidth <= els.stepper.clientWidth) return;

  const stepRect = activeStep.getBoundingClientRect();
  const stepperRect = els.stepper.getBoundingClientRect();
  if (stepRect.left >= stepperRect.left && stepRect.right <= stepperRect.right) return;

  const targetLeft =
    els.stepper.scrollLeft +
    stepRect.left -
    stepperRect.left -
    (stepperRect.width - stepRect.width) / 2;
  els.stepper.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
}

function goStep(n) {
  if (!Number.isInteger(n) || n < 1 || n > 5) return;

  if (n >= 2 && !state.roleId) {
    alert("请先选择岗位。");
    return;
  }

  if (n >= 5 && state.selectedModules.size === 0) {
    alert("请至少选择 1 个功能模块。");
    return;
  }

  if (n >= 5) {
    const paramError = validateStep4();
    if (paramError) {
      alert(paramError);
      n = 4;
    }
  }

  state.step = n;

  els.panels.forEach((panel) => {
    panel.classList.toggle("active", Number(panel.dataset.panel) === n);
  });

  els.steps.forEach((step) => {
    const stepNumber = Number(step.dataset.step);
    const isActive = stepNumber === n;
    const isDone = stepNumber < n;
    step.classList.toggle("active", isActive);
    step.classList.toggle("done", isDone);
    if (isActive) {
      step.setAttribute("aria-current", "step");
    } else {
      step.removeAttribute("aria-current");
    }
    const numberEl = $(".step-number", step);
    if (numberEl) {
      numberEl.textContent = isDone ? "✓" : String(stepNumber);
    }
  });

  scrollActiveStepIntoView();

  els.prevBtn.disabled = n === 1;
  els.nextBtn.textContent =
    n === 5 ? "重新开始" : n === 4 ? "生成提示词" : `下一步：${STEP_TITLES[n + 1]}`;
  els.stepHint.textContent = `步骤 ${n} / 5 · ${STEP_HINTS[n]}`;

  if (n === 5) {
    state.prompt = buildPrompt();
    els.promptOutput.value = state.prompt;
    els.copyStatus.textContent = "";
    renderResultMeta();
  }

  renderParamsSummary();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetWizard() {
  state.step = 1;
  state.roleId = null;
  state.selectedModules = new Set();
  state.moduleQuery = "";
  state.ui = { ...DEFAULT_CONFIG.ui };
  state.params = { ...DEFAULT_CONFIG.params };
  state.prompt = "";

  els.moduleSearch.value = "";
  els.promptOutput.value = "";
  els.copyStatus.textContent = "";
  els.copyPromptBtn.textContent = "复制提示词";

  initParamsForm();
  renderRoles();
  renderModuleStep();
  renderStyleOptions();
  renderColorSwatches();
  renderLayoutOptions();
  updateUiPreview();
  renderParamsSummary();
  goStep(1);
  showToast("已重新开始配置");
}

/* Events and initialization */

function bindEvents() {
  els.themeToggle.addEventListener("click", toggleTheme);

  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(scrollActiveStepIntoView, 120);
  });

  els.stepper.addEventListener("click", (event) => {
    const stepBtn = event.target.closest(".step");
    if (stepBtn) goStep(Number(stepBtn.dataset.step));
  });

  els.roleGrid.addEventListener("click", (event) => {
    const card = event.target.closest(".role-card");
    if (card) selectRole(card.dataset.roleId);
  });

  els.moduleSearch.addEventListener("input", () => {
    state.moduleQuery = els.moduleSearch.value;
    renderModuleCategories();
  });

  els.moduleCategories.addEventListener("click", (event) => {
    const chip = event.target.closest(".module-chip");
    if (chip) {
      toggleModule(chip.dataset.moduleId);
      return;
    }

    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) return;

    if (actionBtn.dataset.action === "toggle-category") {
      toggleCategory(actionBtn.dataset.categoryId);
    } else if (actionBtn.dataset.action === "clear-search") {
      state.moduleQuery = "";
      els.moduleSearch.value = "";
      renderModuleCategories();
      els.moduleSearch.focus();
    }
  });

  els.selectAllModulesBtn.addEventListener("click", selectAllModules);
  els.clearModulesBtn.addEventListener("click", clearModules);

  els.styleGrid.addEventListener("click", (event) => {
    const card = event.target.closest(".style-card");
    if (card) selectStyle(card.dataset.styleId);
  });

  els.colorSwatches.addEventListener("click", (event) => {
    const swatch = event.target.closest(".color-swatch");
    if (swatch) selectThemeColor(swatch.dataset.color);
  });

  els.customThemeColor.addEventListener("input", () => {
    selectThemeColor(els.customThemeColor.value, true);
  });

  els.layoutGrid.addEventListener("click", (event) => {
    const card = event.target.closest(".layout-card");
    if (card) selectLayout(card.dataset.layoutId);
  });

  els.storageSelect.addEventListener("change", syncParamsFromForm);
  $$('input[name="needLogin"]').forEach((input) => {
    input.addEventListener("change", syncParamsFromForm);
  });
  els.sampleCount.addEventListener("input", syncParamsFromForm);
  els.pageCount.addEventListener("input", syncParamsFromForm);
  els.enableCharts.addEventListener("change", syncParamsFromForm);
  els.notes.addEventListener("input", syncParamsFromForm);

  els.copyPromptBtn.addEventListener("click", copyPrompt);
  els.downloadPromptBtn.addEventListener("click", downloadPrompt);

  els.prevBtn.addEventListener("click", () => {
    if (state.step > 1) goStep(state.step - 1);
  });

  els.nextBtn.addEventListener("click", () => {
    if (state.step < 5) {
      goStep(state.step + 1);
    } else {
      resetWizard();
    }
  });
}

function init() {
  initTheme();
  initParamsForm();
  renderRoles();
  renderModuleStep();
  renderStyleOptions();
  renderColorSwatches();
  renderLayoutOptions();
  updateUiPreview();
  renderParamsSummary();
  bindEvents();
  goStep(1);
}

init();
