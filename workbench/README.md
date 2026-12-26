# 个人工作台（实验五）

纯前端个人工作台，使用 HTML + CSS + 原生 JavaScript 实现，无后端、无构建依赖。业务数据保存在 `localStorage`，当前模块与侧边栏折叠状态保存在 `sessionStorage`。

## 功能清单

- 我的总览：日期、当前周次、今日焦点、六个模块统计、本周课程与事件日程
- 学习组：作业与实验、复习考试、竞赛实践、学习日历
- 生活组：健身打卡、记账、备忘录
- 业务模块按「计划 / 记录 / 待办 / 完成状态」组织，支持新增、编辑、删除、勾选
- 学习日历：按周显示 7 天与日期，自动填入课表课程和考试；支持添加事件、删除前二次确认
- 侧边栏桌面端 `240px ↔ 64px` 折叠，手机端（`<768px`）改为抽屉
- 手机抽屉打开时锁定页面滚动、关闭时侧栏 `inert`，支持 Esc / 遮罩关闭并归还焦点
- 深色模式：默认跟随系统，支持手动切换并记住选择
- 支持导出全部数据为 `.json`，并可从 `.json` 备份导入恢复
- 页面跨天保持打开时自动刷新日期、今日焦点与今天高亮

## 运行

直接打开 `index.html`，或在项目根目录启动静态服务器：

```powershell
python -m http.server 8765
```

浏览器访问 `http://127.0.0.1:8765/`。

## 目录结构

```text
workbench/
├── index.html
├── favicon.svg
├── css/
│   └── style.css
├── js/
│   ├── store.js
│   ├── theme-init.js
│   ├── course-data.js
│   └── app.js
├── scripts/
│   └── build-course-data.mjs
├── screenshots/
│   ├── overview.png
│   ├── module.png
│   └── calendar.png
├── docs/
│   └── 实验过程记录.md
└── README.md
```

## 存储设计

| 数据 | 存储位置 | key |
|---|---|---|
| 作业与实验 | localStorage | `workbench.homework.v1` |
| 复习考试 | localStorage | `workbench.review.v1` |
| 竞赛实践 | localStorage | `workbench.contest.v1` |
| 健身打卡 | localStorage | `workbench.fitness.v1` |
| 记账 | localStorage | `workbench.finance.v1` |
| 备忘录 | localStorage | `workbench.memo.v1` |
| 学习日历事件 | localStorage | `workbench.calendar.v1` |
| 今日焦点 | localStorage | `workbench.focus.v1` |
| 主题偏好 | localStorage | `workbench.theme.v1` |
| 当前模块 | sessionStorage | `workbench.session.module.v1` |
| 侧边栏折叠状态 | sessionStorage | `workbench.session.collapsed.v1` |

每个业务模块的数据结构为：

```js
{
  plans: [{ id, text, createdAt }],
  records: [{ id, text, createdAt }],
  todos: [{ id, text, done, createdAt }]
}
```

完成状态由 `todos[].done` 派生，不重复存储，避免两处状态不一致。

## 课表数据

课表来源为私有库 `OOU-YEE/obsidian-vault` 中的 `05-学期/2026秋-课表.md`，学期为 `2026-2027-1`，开学第 1 周周一为 `2026-09-07`。

课表包含 187 次课和 4 场考试，存在停课、调课、加课、课设周和单次实验，因此没有使用固定「每周几」规则，而是解析为逐日课表 `COURSES_BY_DATE`（`js/course-data.js` 中的 `window.COURSE_DATA.byDate`）。周视图直接按日期取当天课程，避免显示不存在的课。

重新生成课表数据：

```powershell
node scripts/build-course-data.mjs <2026秋-课表.md 的本地路径>
```

脚本只提取日期、节次、时间、课程名、教室和类型（课程 / 考试），不会把源文件中的姓名、学号写入页面或数据文件。

## 验证结果

- 课表解析：80 天、187 次课、4 场考试，与源文件说明一致
- 桌面端：侧边栏 `240px ↔ 64px`，折叠状态经 `sessionStorage` 刷新保留
- 手机端：`390 × 844` 下侧栏默认隐藏为抽屉，菜单打开、遮罩关闭、Esc 关闭、切换模块自动收起
- 手机抽屉可访问性：打开时锁定滚动并聚焦当前导航，关闭后侧栏 `inert`、焦点回到菜单按钮
- 深色模式：默认跟随系统，手动切换、刷新保留通过
- 模块：新增、编辑、删除、勾选与刷新持久化通过
- 存储：模块独立 key、`sessionStorage` 当前模块与折叠状态通过
- 存储异常：坏 JSON、类型不匹配、循环引用、存储被禁用时均安全降级，不中断操作
- 日历：本周课程自动填充、添加事件、取消删除、确认删除、非本周事件自动跳周通过
- 跨天刷新：顶栏与总览日期变化后自动重绘，今天高亮同步更新
- 备份：导出 JSON、导入恢复模块与日历数据通过
- 异常数据：坏 JSON、数组/对象类型不匹配均回退默认值，页面不白屏
- 控制台：上述流程 0 error，仅坏数据场景出现预期 warning

## 隐私与上线

- 页面与 `js/course-data.js` 不包含姓名、学号；源 Markdown 不放进项目目录。
- 上线到 GitHub Pages 时，建议新建公开仓库并只推送本项目文件，不推送源课表 Markdown。
- 部署步骤：新建仓库 → 推送本项目 → 仓库 `Settings → Pages` → 选择 `Deploy from a branch` → 分支 `main`、目录 `/ (root)`。
- 部署后打开线上链接，检查控制台 0 报错、刷新数据保留、导出导入可用。

当前状态：本地功能与验证已完成，线上链接待发布后补充。
