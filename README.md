# 移动互联网开发课程实验

本仓库包含四个纯前端课程实验项目，统一部署在 GitHub Pages：

- 在线导航页：https://oou-yee.github.io/mobile-internet-labs/
- 工作台提示词生成器：https://oou-yee.github.io/mobile-internet-labs/prompt-generator/
- 个人工作台：https://oou-yee.github.io/mobile-internet-labs/workbench/
- 年会抽奖：https://oou-yee.github.io/mobile-internet-labs/lab7/
- 邀请函分步绘制器：https://oou-yee.github.io/mobile-internet-labs/lab8/

## 项目结构

```text
.
├── index.html              导航页
├── landing.css             导航页样式
├── prompt-generator/       工作台提示词生成器
│   ├── index.html
│   ├── app.js
│   ├── data.js
│   └── style.css
├── workbench/              个人工作台
│   ├── index.html
│   ├── css/style.css
│   ├── js/store.js
│   ├── js/app.js
│   ├── js/course-data.js
│   ├── js/theme-init.js
│   └── docs/
├── lab7/                   年会抽奖
│   ├── index.html
│   ├── raffle.css
│   └── raffle.js
└── lab8/                   邀请函分步绘制器
    ├── index.html
    ├── invitation.css
    └── invitation.js
```

## 项目说明

### 工作台提示词生成器

按五步向导选择岗位与功能模块，生成可直接使用的个人工作台提示词，支持一键复制与导出。覆盖 23 个岗位、每岗 50 个功能模块，带深色模式。

### 个人工作台

包含我的总览、学习与生活分组、计划 / 记录 / 待办 / 完成状态四件套、学习日历、localStorage 持久化、sessionStorage 界面状态、深色模式与 JSON 导入导出。详细说明见 `workbench/README.md`。

### 年会抽奖

支持自定义人员名单、各奖项名额配置、排除已中奖人员、滚动抽奖、抽奖结果查看、Space 键开始 / 暂停、响应式布局与可持久化深色模式。

### 邀请函分步绘制器

使用 Canvas 2D 按背景、坐标系、直线、矩形、弧形、文本、图像七个步骤绘制活动邀请函。支持步骤按钮与键盘方向键切换、面板说明联动、清空重绘、边界禁用、响应式布局，以及可持久化的深色模式。

## 本地运行

在仓库根目录启动静态服务器：

```powershell
python -m http.server 8765
```

浏览器访问 `http://127.0.0.1:8765/`，从导航页进入四个项目。

## 说明

- 四个项目均为 HTML + CSS + 原生 JavaScript，无后端、无构建依赖。
- 个人工作台的数据保存在浏览器 localStorage / sessionStorage，不会上传服务器。
- 页面与数据文件不包含姓名、学号等个人信息。
