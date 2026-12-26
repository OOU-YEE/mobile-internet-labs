(function () {
  'use strict'

  const { saveList, loadList, saveSession, loadSession } = window.WorkbenchStore

  const CALENDAR_KEY = 'workbench.calendar.v1'
  const FOCUS_KEY = 'workbench.focus.v1'
  const SESSION_MODULE_KEY = 'workbench.session.module.v1'
  const SESSION_COLLAPSED_KEY = 'workbench.session.collapsed.v1'
  const THEME_KEY = 'workbench.theme.v1'

  const COURSE_DATA = window.COURSE_DATA || {
    termName: '2026-2027 学年第一学期',
    termStart: '2026-09-07',
    byDate: {},
  }

  const MODULE_DEFS = {
    homework: {
      name: '作业与实验',
      group: '学习',
      key: 'workbench.homework.v1',
      hint: '课程作业、上机实验与课设进度',
    },
    review: {
      name: '复习考试',
      group: '学习',
      key: 'workbench.review.v1',
      hint: '复习计划、错题记录与考前待办',
    },
    contest: {
      name: '竞赛实践',
      group: '学习',
      key: 'workbench.contest.v1',
      hint: '竞赛项目、实践任务与阶段复盘',
    },
    fitness: {
      name: '健身打卡',
      group: '生活',
      key: 'workbench.fitness.v1',
      hint: '训练计划、打卡记录与每日待办',
    },
    finance: {
      name: '记账',
      group: '生活',
      key: 'workbench.finance.v1',
      hint: '月度预算、收支记录与待办',
    },
    memo: {
      name: '备忘录',
      group: '生活',
      key: 'workbench.memo.v1',
      hint: '随手记、灵感与提醒事项',
    },
  }

  const MODULE_IDS = Object.keys(MODULE_DEFS)
  const VALID_VIEWS = ['overview', 'calendar', ...MODULE_IDS]
  const FIELD_LABELS = { plans: '计划', records: '记录', todos: '待办' }

  const dom = {
    sidebar: document.getElementById('sidebar'),
    nav: document.getElementById('nav'),
    sidebarToggle: document.getElementById('sidebarToggle'),
    menuBtn: document.getElementById('menuBtn'),
    overlay: document.getElementById('overlay'),
    topbarDate: document.getElementById('topbarDate'),
    focusChip: document.getElementById('focusChip'),
    focusText: document.getElementById('focusText'),
    content: document.getElementById('content'),
    toast: document.getElementById('toast'),
    exportBtn: document.getElementById('exportBtn'),
    importBtn: document.getElementById('importBtn'),
    importFile: document.getElementById('importFile'),
    themeToggle: document.getElementById('themeToggle'),
    themeLabel: document.getElementById('themeLabel'),
  }

  const savedView = loadSession(SESSION_MODULE_KEY, 'overview')
  const state = {
    view: VALID_VIEWS.includes(savedView) ? savedView : 'overview',
    collapsed: loadSession(SESSION_COLLAPSED_KEY, false) === true,
    drawerOpen: false,
    weekStart: startOfWeek(new Date()),
    calendarDate: toDateKey(new Date()),
  }

  let toastTimer = null
  let renderedDay = todayKey()
  let drawerWasOpen = false

  function pad(value) {
    return String(value).padStart(2, '0')
  }

  function toDateKey(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  }

  function parseDateKey(key) {
    const parts = key.split('-').map(Number)
    return new Date(parts[0], parts[1] - 1, parts[2])
  }

  function isValidDateKey(key) {
    if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false
    const date = parseDateKey(key)
    return !Number.isNaN(date.getTime()) && toDateKey(date) === key
  }

  function startOfWeek(date) {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    const offset = (result.getDay() + 6) % 7
    result.setDate(result.getDate() - offset)
    return result
  }

  function addDays(date, days) {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    result.setDate(result.getDate() + days)
    return result
  }

  function diffDays(later, earlier) {
    const a = Date.UTC(later.getFullYear(), later.getMonth(), later.getDate())
    const b = Date.UTC(earlier.getFullYear(), earlier.getMonth(), earlier.getDate())
    return Math.round((a - b) / 86400000)
  }

  function todayKey() {
    return toDateKey(new Date())
  }

  function weekdayName(date) {
    return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()]
  }

  function formatFullDate(date) {
    const week = '日一二三四五六'[date.getDay()]
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 星期${week}`
  }

  function getWeekNumber(date) {
    const termStart = isValidDateKey(COURSE_DATA.termStart)
      ? parseDateKey(COURSE_DATA.termStart)
      : new Date(2026, 8, 7)
    const termWeekStart = startOfWeek(termStart)
    return Math.floor(diffDays(startOfWeek(date), termWeekStart) / 7) + 1
  }

  function weekNumberLabel(weekNumber) {
    return weekNumber >= 1 ? `第 ${weekNumber} 周` : '开学前'
  }

  function formatWeekRange(start, end) {
    if (start.getFullYear() !== end.getFullYear()) {
      return `${start.getFullYear()}年${start.getMonth() + 1}月${start.getDate()}日 - ${end.getFullYear()}年${end.getMonth() + 1}月${end.getDate()}日`
    }
    return `${start.getMonth() + 1}月${start.getDate()}日 - ${end.getMonth() + 1}月${end.getDate()}日`
  }

  function formatCreatedAt(iso) {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return ''
    return `${date.getMonth() + 1}月${date.getDate()}日 ${pad(date.getHours())}:${pad(date.getMinutes())}`
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
  }

  function el(tag, options, children) {
    const node = document.createElement(tag)
    if (options) {
      for (const [key, value] of Object.entries(options)) {
        if (value === undefined || value === null) continue
        if (key === 'class') node.className = value
        else if (key === 'text') node.textContent = value
        else if (key === 'dataset') Object.assign(node.dataset, value)
        else if (key === 'attrs') {
          for (const [name, attrValue] of Object.entries(value)) {
            node.setAttribute(name, attrValue)
          }
        } else {
          node[key] = value
        }
      }
    }
    if (children !== undefined && children !== null) {
      const list = Array.isArray(children) ? children : [children]
      for (const child of list) {
        if (child === null || child === undefined || child === false) continue
        node.append(child instanceof Node ? child : document.createTextNode(String(child)))
      }
    }
    return node
  }

  function emptyModule() {
    return { plans: [], records: [], todos: [] }
  }

  function normalizeModule(raw) {
    const result = emptyModule()
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return result
    const now = new Date().toISOString()
    for (const field of ['plans', 'records']) {
      if (!Array.isArray(raw[field])) continue
      result[field] = raw[field]
        .filter((item) => item && typeof item === 'object' && typeof item.text === 'string' && item.text.trim())
        .map((item) => ({
          id: typeof item.id === 'string' && item.id ? item.id : newId(),
          text: item.text.trim(),
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
        }))
    }
    if (Array.isArray(raw.todos)) {
      result.todos = raw.todos
        .filter((item) => item && typeof item === 'object' && typeof item.text === 'string' && item.text.trim())
        .map((item) => ({
          id: typeof item.id === 'string' && item.id ? item.id : newId(),
          text: item.text.trim(),
          done: Boolean(item.done),
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
        }))
    }
    return result
  }

  function loadModule(moduleId) {
    return normalizeModule(loadList(MODULE_DEFS[moduleId].key, emptyModule()))
  }

  function saveModule(moduleId, data) {
    saveList(MODULE_DEFS[moduleId].key, data)
  }

  function loadCalendar() {
    const raw = loadList(CALENDAR_KEY, [])
    if (!Array.isArray(raw)) return []
    return raw
      .filter((item) => item && isValidDateKey(item.date) && typeof item.title === 'string' && item.title.trim())
      .map((item) => ({ date: item.date, title: item.title.trim() }))
  }

  function saveCalendar(events) {
    saveList(CALENDAR_KEY, events)
  }

  function loadFocus() {
    const raw = loadList(FOCUS_KEY, { date: '', text: '' })
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { date: '', text: '' }
    return {
      date: typeof raw.date === 'string' ? raw.date : '',
      text: typeof raw.text === 'string' ? raw.text : '',
    }
  }

  function getTodayFocus() {
    const focus = loadFocus()
    return focus.date === todayKey() ? focus.text : ''
  }

  function saveFocus(text) {
    saveList(FOCUS_KEY, { date: todayKey(), text: text.trim() })
  }

  function showToast(message) {
    dom.toast.textContent = message
    dom.toast.classList.add('show')
    window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => dom.toast.classList.remove('show'), 2200)
  }

  function getStoredTheme() {
    const value = loadList(THEME_KEY, null)
    return value === 'light' || value === 'dark' ? value : null
  }

  function getSystemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  }

  function getEffectiveTheme() {
    return getStoredTheme() || document.documentElement.dataset.theme || getSystemTheme()
  }

  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light'
    document.documentElement.dataset.theme = next
    const label = next === 'dark' ? '浅色模式' : '深色模式'
    if (dom.themeLabel) dom.themeLabel.textContent = label
    if (dom.themeToggle) {
      dom.themeToggle.title = `切换为${label}`
      dom.themeToggle.setAttribute('aria-label', `切换为${label}`)
    }
  }

  function toggleTheme() {
    const next = getEffectiveTheme() === 'dark' ? 'light' : 'dark'
    saveList(THEME_KEY, next)
    applyTheme(next)
    showToast(`已切换为${next === 'dark' ? '深色' : '浅色'}模式`)
  }

  function isMobile() {
    return window.matchMedia('(max-width: 767px)').matches
  }

  function applySidebar() {
    const mobile = isMobile()
    const drawerVisible = mobile && state.drawerOpen
    dom.sidebar.classList.toggle('collapsed', state.collapsed && !mobile)
    dom.sidebar.classList.toggle('open', drawerVisible)
    dom.sidebar.inert = mobile && !state.drawerOpen
    dom.overlay.hidden = !drawerVisible
    dom.menuBtn.setAttribute('aria-expanded', String(drawerVisible))
    document.body.classList.toggle('drawer-open', drawerVisible)
    dom.sidebarToggle.setAttribute('aria-expanded', String(!state.collapsed))
    const toggleLabel = state.collapsed ? '展开侧边栏' : '折叠侧边栏'
    dom.sidebarToggle.setAttribute('aria-label', toggleLabel)
    dom.sidebarToggle.title = toggleLabel

    if (drawerVisible && !drawerWasOpen) {
      const active = dom.nav.querySelector('.nav-item.is-active') || dom.nav.querySelector('.nav-item')
      if (active) active.focus()
    } else if (!drawerVisible && drawerWasOpen && mobile) {
      dom.menuBtn.focus()
    }
    drawerWasOpen = drawerVisible
  }

  function updateNav() {
    dom.nav.querySelectorAll('.nav-item').forEach((button) => {
      const active = button.dataset.module === state.view
      button.classList.toggle('is-active', active)
      if (active) button.setAttribute('aria-current', 'page')
      else button.removeAttribute('aria-current')
    })
  }

  function renderTopbar() {
    dom.topbarDate.textContent = formatFullDate(new Date())
    const focus = getTodayFocus()
    dom.focusText.textContent = focus || '未设置'
  }

  function render() {
    updateNav()
    applySidebar()
    renderTopbar()
    dom.content.replaceChildren()
    if (state.view === 'overview') renderOverview()
    else if (state.view === 'calendar') renderCalendar()
    else renderModule(state.view)
  }

  function syncToday() {
    const nextToday = todayKey()
    if (nextToday === renderedDay) return
    const previousToday = renderedDay
    renderedDay = nextToday
    const wasFollowingCurrentWeek =
      state.view === 'calendar' &&
      toDateKey(state.weekStart) === toDateKey(startOfWeek(parseDateKey(previousToday)))
    if (wasFollowingCurrentWeek) {
      state.weekStart = startOfWeek(new Date())
      state.calendarDate = nextToday
    }
    renderTopbar()
    if (state.view === 'overview' || state.view === 'calendar') render()
  }

  function setView(view) {
    if (!VALID_VIEWS.includes(view)) return
    state.view = view
    saveSession(SESSION_MODULE_KEY, view)
    if (isMobile()) state.drawerOpen = false
    render()
    window.scrollTo(0, 0)
  }

  function renderOverview() {
    const now = new Date()
    const weekStart = startOfWeek(now)
    const weekEnd = addDays(weekStart, 6)
    const weekNumber = getWeekNumber(now)
    const focus = getTodayFocus()

    const hero = el('section', { class: 'panel hero' }, [
      el('div', {}, [
        el('h1', { text: '我的总览' }),
        el('div', {
          class: 'hero-meta',
          text: `${formatFullDate(now)} · ${weekNumberLabel(weekNumber)}`,
        }),
      ]),
      el('div', { class: 'focus-form' }, [
        el('label', { attrs: { for: 'focusInput' }, text: '今日焦点' }),
        el('div', { class: 'focus-input-row' }, [
          el('input', {
            id: 'focusInput',
            type: 'text',
            maxLength: 80,
            placeholder: '今天最重要的一件事',
            value: focus,
            attrs: { autocomplete: 'off' },
          }),
          el('span', { class: 'auto-save', text: '自动保存' }),
        ]),
      ]),
    ])
    dom.content.append(hero)

    const statGrid = el('div', { class: 'stat-grid' })
    for (const moduleId of MODULE_IDS) {
      const def = MODULE_DEFS[moduleId]
      const data = loadModule(moduleId)
      const doneCount = data.todos.filter((todo) => todo.done).length
      const total = data.todos.length
      const percent = total ? Math.round((doneCount / total) * 100) : 0
      const card = el(
        'button',
        {
          class: 'stat-card',
          type: 'button',
          dataset: { action: 'switch-view', view: moduleId },
        },
        [
          el('div', { class: 'stat-top' }, [
            el('span', { class: 'stat-name', text: def.name }),
            el('span', { class: 'stat-group', text: def.group }),
          ]),
          el('div', { class: 'stat-metrics' }, [
            el('div', { class: 'stat-metric' }, [
              el('span', { class: 'stat-number', text: String(data.plans.length) }),
              el('span', { class: 'stat-label', text: '计划' }),
            ]),
            el('div', { class: 'stat-metric' }, [
              el('span', { class: 'stat-number', text: String(data.records.length) }),
              el('span', { class: 'stat-label', text: '记录' }),
            ]),
            el('div', { class: 'stat-metric' }, [
              el('span', { class: 'stat-number', text: `${doneCount}/${total}` }),
              el('span', { class: 'stat-label', text: '待办完成' }),
            ]),
          ]),
          el('progress', {
            max: 100,
            value: percent,
            attrs: { 'aria-label': `${def.name}待办完成率 ${percent}%` },
          }),
        ]
      )
      statGrid.append(card)
    }
    dom.content.append(statGrid)

    const scheduleItems = getWeekSchedule(weekStart)
    const schedulePanel = el('section', { class: 'panel' }, [
      el('div', { class: 'panel-head' }, [
        el('h2', { text: `本周日程 · ${weekNumberLabel(weekNumber)}（${formatWeekRange(weekStart, weekEnd)}）` }),
        el('button', {
          class: 'btn btn-small',
          type: 'button',
          dataset: { action: 'switch-view', view: 'calendar' },
          text: '打开学习日历',
        }),
      ]),
    ])
    if (!scheduleItems.length) {
      schedulePanel.append(el('div', { class: 'empty', text: '本周暂无课程或事件' }))
    } else {
      const list = el('ul', { class: 'schedule-list' })
      for (const item of scheduleItems) {
        const tags = []
        if (item.kind === 'exam') tags.push(el('span', { class: 'tag is-exam', text: '考试' }))
        if (item.kind === 'event') tags.push(el('span', { class: 'tag is-event', text: '事件' }))
        const metaParts = []
        if (item.time) metaParts.push(item.time)
        if (item.period && item.period !== '—') metaParts.push(`${item.period} 节`)
        if (item.room) metaParts.push(item.room)
        if (item.kind === 'event') metaParts.push('用户事件')
        list.append(
          el('li', { class: 'schedule-item' }, [
            el('span', {
              class: 'schedule-date',
              text: `${item.date.getMonth() + 1}/${item.date.getDate()} ${weekdayName(item.date)}`,
            }),
            el('div', { class: 'schedule-body' }, [
              el('div', { class: 'schedule-title' }, [item.title, ...tags]),
              el('div', { class: 'schedule-meta', text: metaParts.join(' · ') || '全天' }),
            ]),
          ])
        )
      }
      schedulePanel.append(list)
    }
    dom.content.append(schedulePanel)
  }

  function getWeekSchedule(weekStart) {
    const events = loadCalendar()
    const items = []
    for (let index = 0; index < 7; index += 1) {
      const date = addDays(weekStart, index)
      const dateKey = toDateKey(date)
      const courses = COURSE_DATA.byDate[dateKey] || []
      for (const course of courses) {
        items.push({
          date,
          dateKey,
          time: course.time || '',
          period: course.period || '',
          title: course.title,
          room: course.room || '',
          kind: course.type === 'exam' ? 'exam' : 'course',
        })
      }
      for (const event of events) {
        if (event.date === dateKey) {
          items.push({
            date,
            dateKey,
            time: '',
            period: '',
            title: event.title,
            room: '',
            kind: 'event',
          })
        }
      }
    }
    items.sort((a, b) => {
      if (a.dateKey !== b.dateKey) return a.dateKey.localeCompare(b.dateKey)
      if (!a.time && b.time) return 1
      if (a.time && !b.time) return -1
      if (a.time !== b.time) return a.time.localeCompare(b.time)
      return a.title.localeCompare(b.title, 'zh-Hans-CN')
    })
    return items
  }

  function renderModule(moduleId) {
    const def = MODULE_DEFS[moduleId]
    const data = loadModule(moduleId)
    const head = el('div', { class: 'page-head' }, [
      el('div', {}, [
        el('h1', { text: def.name }),
        el('p', { text: `${def.group} · ${def.hint}` }),
      ]),
      el('button', {
        class: 'btn',
        type: 'button',
        dataset: { action: 'switch-view', view: 'overview' },
        text: '返回总览',
      }),
    ])
    dom.content.append(head)

    const grid = el('div', { class: 'quad-grid' })
    grid.append(
      renderListCard(moduleId, 'plans', '计划', '添加一条计划，例如：完成实验五报告', data.plans, false),
      renderListCard(moduleId, 'records', '记录', '记录进展或复盘，例如：完成 2 道算法题', data.records, false),
      renderListCard(moduleId, 'todos', '待办', '添加一条待办，例如：整理实验报告截图', data.todos, true),
      renderDoneCard(moduleId, data.todos)
    )
    dom.content.append(grid)
  }

  function renderListCard(moduleId, field, title, placeholder, items, isTodo) {
    const cardClass = field === 'records' ? 'quad-card is-record' : field === 'todos' ? 'quad-card is-todo' : 'quad-card'
    const card = el('section', { class: cardClass }, [
      el('h2', { text: `${title}（${items.length}）` }),
      el('form', { class: 'inline-form', dataset: { form: field, module: moduleId } }, [
        el('input', {
          type: 'text',
          name: 'text',
          placeholder,
          maxLength: 120,
          attrs: { autocomplete: 'off', 'aria-label': `${title}内容` },
        }),
        el('button', { class: 'btn btn-primary', type: 'submit', text: '添加' }),
      ]),
      renderItemList(moduleId, field, items, isTodo),
    ])
    return card
  }

  function renderItemList(moduleId, field, items, isTodo) {
    if (!items.length) {
      return el('div', { class: 'empty', text: `还没有${FIELD_LABELS[field]}，添加第一条。` })
    }
    const list = el('ul', { class: 'item-list' })
    for (const item of items) {
      const row = el('li', { class: 'item-row' })
      if (isTodo) {
        row.append(
          el('input', {
            class: 'checkbox',
            type: 'checkbox',
            checked: Boolean(item.done),
            attrs: { 'aria-label': `完成：${item.text}` },
            dataset: { action: 'todo-toggle', module: moduleId, id: item.id },
          })
        )
      }
      row.append(
        el('div', { class: 'item-main' }, [
          el('div', { class: 'item-text', text: item.text }),
          el('div', { class: 'item-meta', text: formatCreatedAt(item.createdAt) }),
        ]),
        el('div', { class: 'item-actions' }, [
          el('button', {
            class: 'link-btn',
            type: 'button',
            text: '编辑',
            dataset: { action: 'item-edit', module: moduleId, field, id: item.id },
          }),
          el('button', {
            class: 'link-btn is-danger',
            type: 'button',
            text: '删除',
            dataset: { action: 'item-delete', module: moduleId, field, id: item.id },
          }),
        ])
      )
      list.append(row)
    }
    return list
  }

  function renderDoneCard(moduleId, todos) {
    const done = todos.filter((todo) => todo.done)
    const percent = todos.length ? Math.round((done.length / todos.length) * 100) : 0
    const card = el('section', { class: 'quad-card is-done' }, [
      el('h2', { text: '完成状态' }),
      el('div', { class: 'item-meta', text: `已完成 ${done.length} / ${todos.length}（${percent}%）` }),
      el('progress', {
        max: 100,
        value: percent,
        attrs: { 'aria-label': `待办完成率 ${percent}%` },
      }),
    ])
    if (!done.length) {
      card.append(el('div', { class: 'empty', text: '还没有已完成的待办，勾选后会自动出现在这里。' }))
      return card
    }
    const list = renderItemList(moduleId, 'todos', done, true)
    list.classList.add('done-list')
    card.append(list)
    return card
  }

  function renderCalendar() {
    const events = loadCalendar()
    const weekStart = state.weekStart
    const weekEnd = addDays(weekStart, 6)
    const weekNumber = getWeekNumber(weekStart)
    const today = todayKey()
    const termName = String(COURSE_DATA.termName || '本学期').replace(/\s*·\s*课表$/, '')
    const eventsByDate = new Map()
    events.forEach((event, index) => {
      const entry = { ...event, index }
      const list = eventsByDate.get(event.date)
      if (list) list.push(entry)
      else eventsByDate.set(event.date, [entry])
    })

    dom.content.append(
      el('div', { class: 'page-head' }, [
        el('div', {}, [
          el('h1', { text: '学习日历' }),
          el('p', { text: `${termName} · 课表自动填充，事件保存在本地` }),
        ]),
      ])
    )

    const panel = el('section', { class: 'panel' })
    panel.append(
      el('div', { class: 'calendar-toolbar' }, [
        el('div', { class: 'week-nav' }, [
          el('button', { class: 'btn btn-small', type: 'button', dataset: { action: 'week-prev' }, text: '上一周' }),
          el('span', {
            class: 'week-title',
            text: `${weekNumberLabel(weekNumber)} · ${formatWeekRange(weekStart, weekEnd)}`,
          }),
          el('button', { class: 'btn btn-small', type: 'button', dataset: { action: 'week-next' }, text: '下一周' }),
          el('button', { class: 'btn btn-small', type: 'button', dataset: { action: 'week-today' }, text: '本周' }),
        ]),
        el('span', { class: 'panel-hint', text: '删除事件前会二次确认' }),
      ])
    )

    const defaultDate = isDateInWeek(state.calendarDate, weekStart)
      ? state.calendarDate
      : toDateKey(weekStart)
    const form = el('form', { class: 'calendar-form', dataset: { form: 'calendar' } }, [
      el('input', {
        type: 'date',
        name: 'date',
        value: defaultDate,
        required: true,
        attrs: { 'aria-label': '事件日期' },
      }),
      el('input', {
        type: 'text',
        name: 'title',
        placeholder: '添加事件，例如：复习大学物理第 9 章',
        maxLength: 80,
        required: true,
        attrs: { 'aria-label': '事件标题', autocomplete: 'off' },
      }),
      el('button', { class: 'btn btn-primary', type: 'submit', text: '添加事件' }),
    ])
    panel.append(form)

    const scroll = el('div', { class: 'calendar-scroll' })
    const grid = el('div', { class: 'calendar-grid' })
    for (let index = 0; index < 7; index += 1) {
      const date = addDays(weekStart, index)
      const dateKey = toDateKey(date)
      const courses = COURSE_DATA.byDate[dateKey] || []
      const dayEvents = eventsByDate.get(dateKey) || []
      const column = el('section', {
        class: `day-column${dateKey === today ? ' is-today' : ''}`,
      })
      const dayHead = el('div', { class: 'day-head' }, [
        el('span', { text: weekdayName(date) }),
        el('span', { class: 'day-date', text: `${date.getMonth() + 1}/${date.getDate()}` }),
      ])
      if (dateKey === today) dayHead.append(el('span', { class: 'today-badge', text: '今天' }))
      column.append(dayHead)

      for (const course of courses) {
        const isExam = course.type === 'exam'
        const meta = [
          course.time,
          course.period && course.period !== '—' ? `${course.period} 节` : '',
          course.room,
        ]
          .filter(Boolean)
          .join(' · ')
        column.append(
          el('div', { class: `course-item${isExam ? ' is-exam' : ''}` }, [
            el('div', { class: 'course-title', text: course.title }),
            el('div', { class: 'course-meta', text: meta || '时间待定' }),
          ])
        )
      }

      for (const event of dayEvents) {
        column.append(
          el('div', { class: 'event-item', dataset: { index: String(event.index) } }, [
            el('span', { class: 'event-title', text: event.title }),
            el('button', {
              class: 'event-del',
              type: 'button',
              text: '删除',
              dataset: { action: 'event-delete' },
              attrs: { 'aria-label': `删除事件：${event.title}` },
            }),
          ])
        )
      }

      if (!courses.length && !dayEvents.length) {
        column.append(el('div', { class: 'empty', text: '无安排' }))
      }
      grid.append(column)
    }
    scroll.append(grid)
    panel.append(scroll)
    dom.content.append(panel)
  }

  function isDateInWeek(dateKey, weekStart) {
    if (!isValidDateKey(dateKey)) return false
    const startKey = toDateKey(weekStart)
    const endKey = toDateKey(addDays(weekStart, 6))
    return dateKey >= startKey && dateKey <= endKey
  }

  function addEvent(date, title) {
    if (!isValidDateKey(date) || !title) return false
    const events = loadCalendar()
    if (events.some((event) => event.date === date && event.title === title)) return false
    events.push({ date, title })
    saveCalendar(events)
    return true
  }

  function deleteEvent(index) {
    const events = loadCalendar()
    if (!Number.isInteger(index) || index < 0 || index >= events.length) return
    const target = events[index]
    if (!window.confirm(`删除事件“${target.title}”？`)) return
    events.splice(index, 1)
    saveCalendar(events)
    render()
    showToast('事件已删除')
  }

  function editItem(moduleId, field, id) {
    if (!MODULE_DEFS[moduleId] || !FIELD_LABELS[field]) return
    const data = loadModule(moduleId)
    const item = data[field].find((entry) => entry.id === id)
    if (!item) return
    const next = window.prompt(`修改${FIELD_LABELS[field]}内容：`, item.text)
    if (next === null) return
    const text = next.trim()
    if (!text) {
      showToast('内容不能为空')
      return
    }
    item.text = text
    saveModule(moduleId, data)
    render()
    showToast('已保存')
  }

  function deleteItem(moduleId, field, id) {
    if (!MODULE_DEFS[moduleId] || !FIELD_LABELS[field]) return
    const data = loadModule(moduleId)
    const item = data[field].find((entry) => entry.id === id)
    if (!item) return
    if (!window.confirm(`删除“${item.text}”？`)) return
    data[field] = data[field].filter((entry) => entry.id !== id)
    saveModule(moduleId, data)
    render()
    showToast('已删除')
  }

  function collectBackup() {
    const modules = {}
    for (const moduleId of MODULE_IDS) modules[moduleId] = loadModule(moduleId)
    return {
      app: 'workbench',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        modules,
        calendar: loadCalendar(),
        focus: loadFocus(),
      },
    }
  }

  function exportData() {
    const backup = collectBackup()
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = el('a', {
      href: url,
      download: `workbench-backup-${todayKey()}.json`,
    })
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    showToast('已导出 JSON 备份')
  }

  function importData(file) {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          Array.isArray(parsed) ||
          parsed.app !== 'workbench' ||
          !parsed.data ||
          typeof parsed.data !== 'object'
        ) {
          throw new Error('格式不正确')
        }
        const payload = parsed.data
        if (!payload.modules || typeof payload.modules !== 'object' || Array.isArray(payload.modules)) {
          throw new Error('缺少模块数据')
        }
        if (!Array.isArray(payload.calendar)) throw new Error('缺少日历数据')
        const calendar = payload.calendar
          .filter(
            (item) =>
              item &&
              isValidDateKey(item.date) &&
              typeof item.title === 'string' &&
              item.title.trim()
          )
          .map((item) => ({ date: item.date, title: item.title.trim() }))
        if (!window.confirm('导入会覆盖当前模块与日历数据，继续？')) return
        for (const moduleId of MODULE_IDS) {
          if (payload.modules[moduleId] !== undefined) {
            saveModule(moduleId, normalizeModule(payload.modules[moduleId]))
          }
        }
        saveCalendar(calendar)
        if (
          payload.focus &&
          typeof payload.focus === 'object' &&
          typeof payload.focus.date === 'string' &&
          typeof payload.focus.text === 'string'
        ) {
          saveList(FOCUS_KEY, { date: payload.focus.date, text: payload.focus.text.trim() })
        } else {
          saveList(FOCUS_KEY, { date: '', text: '' })
        }
        render()
        showToast('导入成功')
      } catch (err) {
        console.warn('导入失败', err)
        showToast('导入失败：文件格式不正确')
      }
    }
    reader.onerror = () => showToast('导入失败：无法读取文件')
    reader.readAsText(file, 'utf-8')
  }

  dom.nav.addEventListener('click', (event) => {
    const button = event.target.closest('.nav-item')
    if (!button) return
    setView(button.dataset.module)
  })

  dom.sidebarToggle.addEventListener('click', () => {
    state.collapsed = !state.collapsed
    saveSession(SESSION_COLLAPSED_KEY, state.collapsed)
    applySidebar()
  })

  dom.menuBtn.addEventListener('click', () => {
    state.drawerOpen = !state.drawerOpen
    applySidebar()
  })

  dom.overlay.addEventListener('click', () => {
    state.drawerOpen = false
    applySidebar()
  })

  dom.focusChip.addEventListener('click', () => {
    if (state.view !== 'overview') setView('overview')
    const input = document.getElementById('focusInput')
    if (input) {
      input.focus()
      input.select()
    }
  })

  dom.exportBtn.addEventListener('click', exportData)

  dom.themeToggle.addEventListener('click', toggleTheme)

  if (window.matchMedia) {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemTheme = () => {
      if (!getStoredTheme()) applyTheme(media.matches ? 'dark' : 'light')
    }
    if (media.addEventListener) media.addEventListener('change', handleSystemTheme)
    else if (media.addListener) media.addListener(handleSystemTheme)
  }

  dom.importBtn.addEventListener('click', () => {
    dom.importFile.click()
  })

  dom.importFile.addEventListener('change', () => {
    const file = dom.importFile.files && dom.importFile.files[0]
    if (file) importData(file)
    dom.importFile.value = ''
  })

  dom.content.addEventListener('click', (event) => {
    const actionEl = event.target.closest('[data-action]')
    if (!actionEl) return
    const action = actionEl.dataset.action

    if (action === 'switch-view') {
      setView(actionEl.dataset.view)
      return
    }
    if (action === 'item-edit') {
      editItem(actionEl.dataset.module, actionEl.dataset.field, actionEl.dataset.id)
      return
    }
    if (action === 'item-delete') {
      deleteItem(actionEl.dataset.module, actionEl.dataset.field, actionEl.dataset.id)
      return
    }
    if (action === 'event-delete') {
      const item = actionEl.closest('.event-item')
      if (!item) return
      deleteEvent(Number(item.dataset.index))
      return
    }
    if (action === 'week-prev') {
      state.weekStart = addDays(state.weekStart, -7)
      state.calendarDate = toDateKey(state.weekStart)
      render()
      return
    }
    if (action === 'week-next') {
      state.weekStart = addDays(state.weekStart, 7)
      state.calendarDate = toDateKey(state.weekStart)
      render()
      return
    }
    if (action === 'week-today') {
      const now = new Date()
      state.weekStart = startOfWeek(now)
      state.calendarDate = toDateKey(now)
      render()
    }
  })

  dom.content.addEventListener('submit', (event) => {
    const form = event.target.closest('form[data-form]')
    if (!form) return
    event.preventDefault()
    const formType = form.dataset.form

    if (formType === 'calendar') {
      const date = form.elements.date.value
      const title = form.elements.title.value.trim()
      if (!isValidDateKey(date)) {
        showToast('请选择有效日期')
        return
      }
      if (!title) {
        showToast('请填写事件标题')
        form.elements.title.focus()
        return
      }
      if (!addEvent(date, title)) {
        showToast('同一天已有相同事件')
        return
      }
      state.calendarDate = date
      if (!isDateInWeek(date, state.weekStart)) {
        state.weekStart = startOfWeek(parseDateKey(date))
      }
      render()
      showToast('事件已添加')
      return
    }

    const moduleId = form.dataset.module
    const field = formType
    if (!MODULE_DEFS[moduleId] || !FIELD_LABELS[field]) return
    const input = form.elements.text
    const text = input.value.trim()
    if (!text) {
      showToast('请填写内容')
      input.focus()
      return
    }
    const data = loadModule(moduleId)
    const item = { id: newId(), text, createdAt: new Date().toISOString() }
    if (field === 'todos') item.done = false
    data[field].push(item)
    saveModule(moduleId, data)
    render()
    showToast(`${FIELD_LABELS[field]}已添加`)
    const newInput = dom.content.querySelector(
      `form[data-form="${field}"][data-module="${moduleId}"] input[name="text"]`
    )
    if (newInput) newInput.focus()
  })

  dom.content.addEventListener('change', (event) => {
    const target = event.target
    if (!(target instanceof HTMLInputElement)) return
    if (target.dataset.action !== 'todo-toggle') return
    const moduleId = target.dataset.module
    const id = target.dataset.id
    if (!MODULE_DEFS[moduleId]) return
    const data = loadModule(moduleId)
    const todo = data.todos.find((item) => item.id === id)
    if (!todo) return
    todo.done = target.checked
    saveModule(moduleId, data)
    render()
    showToast(todo.done ? '已完成' : '已恢复为未完成')
  })

  dom.content.addEventListener('input', (event) => {
    if (event.target && event.target.id === 'focusInput') {
      const text = event.target.value
      saveFocus(text)
      dom.focusText.textContent = text.trim() || '未设置'
    }
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.drawerOpen) {
      state.drawerOpen = false
      applySidebar()
    }
  })

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncToday()
  })

  window.setInterval(syncToday, 60000)

  window.addEventListener('resize', () => {
    if (!isMobile() && state.drawerOpen) state.drawerOpen = false
    applySidebar()
  })

  applyTheme(getEffectiveTheme())
  render()
})()
