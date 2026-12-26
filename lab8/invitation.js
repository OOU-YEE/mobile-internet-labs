(function () {
  'use strict';

  const W = 540;
  const H = 960;
  const DPR = 2;
  const GRID = 54;
  const MAX_STEP = 7;

  const FONT_SANS = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif';
  const FONT_LATIN = 'Arial, "Segoe UI", sans-serif';
  const FONT_MONO = '"Cascadia Code", Consolas, monospace';

  const CANVAS_PALETTES = {
    light: {
      ink: '#111827',
      cobalt: '#2F5BFF',
      violet: '#7C3AED',
      lime: '#D9F99D',
      muted: '#6B7280',
      white: '#FFFFFF',
      pillBg: '#111827',
      pillText: '#FFFFFF',
      backgroundStart: '#F6F6F2',
      backgroundMid: '#F2F5FF',
      backgroundEnd: '#F5F0FF',
      glowBlue: 'rgba(47, 91, 255, 0.16)',
      glowBlueEnd: 'rgba(47, 91, 255, 0)',
      glowLime: 'rgba(217, 249, 157, 0.34)',
      glowLimeEnd: 'rgba(217, 249, 157, 0)',
      limeBlockAlpha: 0.55,
      hero: '#2F5BFF',
      ctaStart: '#2F5BFF',
      ctaEnd: '#7C3AED',
      grid: 'rgba(17, 24, 39, 0.055)',
      gridTick: 'rgba(17, 24, 39, 0.15)',
      gridLabel: 'rgba(17, 24, 39, 0.28)',
      guide: 'rgba(47, 91, 255, 0.42)',
      guideLabel: 'rgba(47, 91, 255, 0.52)',
      hairline: 'rgba(17, 24, 39, 0.16)',
      divider: '#111827',
      infoFill: 'rgba(255, 255, 255, 0.70)',
      infoBorder: 'rgba(17, 24, 39, 0.09)',
      cardFill: 'rgba(255, 255, 255, 0.70)',
      cardBorder: 'rgba(255, 255, 255, 0.94)',
      cardShadow: 'rgba(17, 24, 39, 0.07)',
      miniCardFill: 'rgba(255, 255, 255, 0.86)',
      miniCardBorder: 'rgba(17, 24, 39, 0.06)',
      halo: 'rgba(217, 249, 157, 0.72)',
      haloInner: 'rgba(255, 255, 255, 0.92)',
      avatarBorder: 'rgba(255, 255, 255, 0.95)',
      themeText: '#374151',
      infoMainSub: 'rgba(255, 255, 255, 0.78)',
      titleStart: '#111827'
    },
    dark: {
      ink: '#F3F4F6',
      cobalt: '#7B96FF',
      violet: '#A18CFF',
      lime: '#D9F99D',
      muted: '#A7B0C4',
      white: '#FFFFFF',
      pillBg: '#F3F4F6',
      pillText: '#0B1020',
      backgroundStart: '#0B1020',
      backgroundMid: '#101936',
      backgroundEnd: '#16102B',
      glowBlue: 'rgba(91, 120, 255, 0.24)',
      glowBlueEnd: 'rgba(91, 120, 255, 0)',
      glowLime: 'rgba(217, 249, 157, 0.13)',
      glowLimeEnd: 'rgba(217, 249, 157, 0)',
      limeBlockAlpha: 0.16,
      hero: '#4F6DFF',
      ctaStart: '#4F6DFF',
      ctaEnd: '#7C5CE6',
      grid: 'rgba(255, 255, 255, 0.065)',
      gridTick: 'rgba(255, 255, 255, 0.16)',
      gridLabel: 'rgba(255, 255, 255, 0.3)',
      guide: 'rgba(123, 150, 255, 0.55)',
      guideLabel: 'rgba(160, 180, 255, 0.72)',
      hairline: 'rgba(255, 255, 255, 0.16)',
      divider: '#F3F4F6',
      infoFill: 'rgba(255, 255, 255, 0.06)',
      infoBorder: 'rgba(255, 255, 255, 0.12)',
      cardFill: 'rgba(24, 33, 62, 0.62)',
      cardBorder: 'rgba(255, 255, 255, 0.10)',
      cardShadow: 'rgba(0, 0, 0, 0.28)',
      miniCardFill: 'rgba(255, 255, 255, 0.065)',
      miniCardBorder: 'rgba(255, 255, 255, 0.09)',
      halo: 'rgba(217, 249, 157, 0.56)',
      haloInner: 'rgba(11, 16, 32, 0.92)',
      avatarBorder: 'rgba(255, 255, 255, 0.82)',
      themeText: '#D1D5DB',
      infoMainSub: 'rgba(255, 255, 255, 0.78)',
      titleStart: '#F3F4F6'
    }
  };

  const COLORS = Object.assign({}, CANVAS_PALETTES.light);

  const INFO_BLOCKS = [
    { x: 36, value: '12.26', label: '活动日期', main: true },
    { x: 198, value: '09:00', label: '活动开始', main: false },
    { x: 360, value: '报告厅', label: '活动地点', main: false }
  ];

  const TIMELINE = [
    { time: '09:00', label: '签到入场', y: 448 },
    { time: '10:00', label: '主题分享', y: 486 },
    { time: '12:00', label: '午休交流', y: 524 },
    { time: '14:00', label: '圆桌论坛', y: 562, highlight: true },
    { time: '16:00', label: '颁奖合影', y: 600 }
  ];

  const GUESTS = [
    {
      initial: '陈',
      name: '陈知远',
      role: 'AI 实验室负责人',
      x: 76,
      y: 710,
      colors: ['#2F5BFF', '#7C3AED']
    },
    {
      initial: '林',
      name: '林书妍',
      role: '设计学院副教授',
      x: 298,
      y: 710,
      colors: ['#FB7185', '#F97316']
    },
    {
      initial: '周',
      name: '周明哲',
      role: '青年创业者',
      x: 76,
      y: 760,
      colors: ['#14B8A6', '#2F5BFF']
    },
    {
      initial: '苏',
      name: '苏晚晴',
      role: '校园主持人',
      x: 298,
      y: 760,
      colors: ['#7C3AED', '#4338CA']
    }
  ];

  const STEP_INFO = {
    0: {
      eyebrow: 'READY',
      title: '准备开始',
      description: '画布已完成 2 倍屏初始化。选择左侧步骤，或按键盘 → 开始逐步绘制。',
      tags: ['Canvas 2D', 'DPR = 2', '540 × 960'],
      code: [
        'const W = 540, H = 960, DPR = 2;',
        'canvas.width = W * DPR;',
        'canvas.height = H * DPR;',
        'ctx.setTransform(DPR, 0, 0, DPR, 0, 0);'
      ].join('\n'),
      pitfall: 'canvas.width/height 是位图像素尺寸，CSS 宽高只决定显示大小，两者不要混用。'
    },
    1: {
      eyebrow: 'STEP 01 / 07',
      title: '背景与柔光',
      description: '先铺出暖白到蓝紫的线性渐变，再叠加径向柔光与扁平几何色块，建立整张邀请函的视觉基调。',
      tags: ['createLinearGradient', 'createRadialGradient', 'fillRect'],
      code: [
        'const bg = ctx.createLinearGradient(0, 0, W, H);',
        "bg.addColorStop(0, '#F6F6F2');",
        "bg.addColorStop(1, '#F5F0FF');",
        'ctx.fillStyle = bg;',
        'ctx.fillRect(0, 0, W, H);'
      ].join('\n'),
      pitfall: '渐变坐标使用逻辑坐标，不要手动再乘 DPR，否则会与 setTransform 的缩放叠加。'
    },
    2: {
      eyebrow: 'STEP 02 / 07',
      title: '坐标系与网格',
      description: '用 54px 网格、刻度数字和目标点虚线投影，直观看到 Canvas 左上角原点与坐标方向。',
      tags: ['54px 网格', 'setLineDash', 'arc'],
      code: [
        'ctx.strokeStyle = "rgba(17,24,39,.065)";',
        'ctx.beginPath();',
        'ctx.moveTo(x, 0);',
        'ctx.lineTo(x, H);',
        'ctx.stroke();'
      ].join('\n'),
      pitfall: 'Canvas 的 y 轴向下增长；圆弧角度使用弧度，整圆是 Math.PI * 2。'
    },
    3: {
      eyebrow: 'STEP 03 / 07',
      title: '直线与时间轴',
      description: '绘制顶部装饰线、卡片分割线和 4 段时间轴。午休段通过 setLineDash() 改为虚线。',
      tags: ['beginPath', 'moveTo', 'lineTo', 'stroke'],
      code: [
        'ctx.beginPath();',
        'ctx.moveTo(120, 524);',
        'ctx.lineTo(120, 562);',
        'ctx.setLineDash([5, 6]);',
        'ctx.stroke();',
        'ctx.setLineDash([]);'
      ].join('\n'),
      pitfall: '每段独立路径都要先 beginPath()；虚线用完及时清空，避免影响后续描边。'
    },
    4: {
      eyebrow: 'STEP 04 / 07',
      title: '矩形与卡片',
      description: '用 roundRect() 搭建胶囊标签、3 个信息块、3 张毛玻璃卡片、4 张嘉宾小卡和 RSVP 按钮。',
      tags: ['roundRect', 'fill', 'stroke'],
      code: [
        'ctx.beginPath();',
        'ctx.roundRect(36, 378, 468, 250, 24);',
        'ctx.fillStyle = "rgba(255,255,255,.70)";',
        'ctx.fill();',
        'ctx.stroke();'
      ].join('\n'),
      pitfall: '卡片先于时间轴圆点和光环绘制；后画的图形会覆盖先画的图形。'
    },
    5: {
      eyebrow: 'STEP 05 / 07',
      title: '弧形与图标',
      description: '绘制时间轴圆点、14:00 同心光环、4 个渐变圆形头像，以及日历、时钟、定位图标。',
      tags: ['arc', 'createLinearGradient', 'save / restore'],
      code: [
        'ctx.beginPath();',
        'ctx.arc(120, 562, 18, 0, Math.PI * 2);',
        'ctx.fillStyle = "rgba(217,249,157,.72)";',
        'ctx.fill();'
      ].join('\n'),
      pitfall: '同心圆要按“大圆到小圆”的顺序绘制；阴影、裁切和透明度使用 save()/restore() 隔离。'
    },
    6: {
      eyebrow: 'STEP 06 / 07',
      title: '文本排版',
      description: '绘制两行主标题、英文与中文副标题、主题行、议程时间、嘉宾信息、RSVP 文案和页脚。',
      tags: ['fillText', 'measureText', 'textBaseline'],
      code: [
        'ctx.font = "800 46px Microsoft YaHei";',
        'ctx.textAlign = "left";',
        'ctx.textBaseline = "alphabetic";',
        "ctx.fillText('青春有约', 36, 128);"
      ].join('\n'),
      pitfall: 'fillText() 的 y 默认是文字基线位置；居中排版时应先设置 textBaseline，再按中心点绘制。'
    },
    7: {
      eyebrow: 'STEP 07 / 07',
      title: '头像与颗粒图像',
      description: '用离屏 Canvas 生成头像小图，经 clip() 裁圆后 drawImage() 画入头像；颗粒纹理经 createPattern() 平铺整页。',
      tags: ['clip', 'drawImage', 'createPattern'],
      code: [
        'ctx.save();',
        'ctx.beginPath();',
        'ctx.arc(x, y, 15.5, 0, Math.PI * 2);',
        'ctx.clip();',
        'ctx.drawImage(avatarImage, x - 16, y - 16, 32, 32);',
        'ctx.restore();'
      ].join('\n'),
      pitfall: '离屏头像与颗粒纹理应在初始化时生成并缓存，避免每次重绘随机变化造成闪烁。'
    }
  };

  const canvas = document.querySelector('#scene');
  const ctx = canvas.getContext('2d');

  canvas.width = W * DPR;
  canvas.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  const stepButtons = Array.from(document.querySelectorAll('.step-btn'));
  const prevBtn = document.querySelector('#prevBtn');
  const nextBtn = document.querySelector('#nextBtn');
  const allBtn = document.querySelector('#allBtn');
  const resetBtn = document.querySelector('#resetBtn');
  const stepCounter = document.querySelector('#stepCounter');
  const stepHint = document.querySelector('#stepHint');
  const panelEyebrow = document.querySelector('#panelEyebrow');
  const panelTitle = document.querySelector('#panelTitle');
  const panelDescription = document.querySelector('#panelDescription');
  const panelTags = document.querySelector('#panelTags');
  const panelCode = document.querySelector('#panelCode');
  const panelPitfall = document.querySelector('#panelPitfall');
  const themeToggle = document.querySelector('#themeToggle');
  const themeToggleText = document.querySelector('#themeToggleText');
  const colorSchemeQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;
  const THEME_STORAGE_KEY = 'invitation-theme';

  let currentStep = 0;
  let currentTheme = 'light';

  const avatarImages = GUESTS.map(createAvatarImage);
  const grainPattern = createGrainPattern();

  function createAvatarImage(guest) {
    const offscreen = document.createElement('canvas');
    offscreen.width = 64;
    offscreen.height = 64;
    const offscreenCtx = offscreen.getContext('2d');

    offscreenCtx.fillStyle = 'rgba(255,255,255,.22)';
    offscreenCtx.beginPath();
    offscreenCtx.arc(48, 14, 30, 0, Math.PI * 2);
    offscreenCtx.fill();

    offscreenCtx.fillStyle = 'rgba(255,255,255,.16)';
    offscreenCtx.beginPath();
    offscreenCtx.arc(12, 58, 26, 0, Math.PI * 2);
    offscreenCtx.fill();

    offscreenCtx.fillStyle = COLORS.white;
    offscreenCtx.font = '700 30px ' + FONT_SANS;
    offscreenCtx.textAlign = 'center';
    offscreenCtx.textBaseline = 'middle';
    offscreenCtx.fillText(guest.initial, 32, 33);

    return offscreen;
  }

  function createGrainPattern() {
    const size = 64;
    const offscreen = document.createElement('canvas');
    offscreen.width = size;
    offscreen.height = size;
    const offscreenCtx = offscreen.getContext('2d');
    const imageData = offscreenCtx.createImageData(size, size);
    let seed = 20261226;

    function random() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    for (let index = 0; index < imageData.data.length; index += 4) {
      const value = random() > 0.5 ? 17 : 255;
      imageData.data[index] = value;
      imageData.data[index + 1] = value;
      imageData.data[index + 2] = value;
      imageData.data[index + 3] = Math.floor(random() * 24);
    }

    offscreenCtx.putImageData(imageData, 0, 0);
    return ctx.createPattern(offscreen, 'repeat');
  }

  function setFont(weight, size, family) {
    ctx.font = weight + ' ' + size + 'px ' + (family || FONT_SANS);
  }

  function drawTrackedText(text, x, y, tracking, align) {
    const characters = Array.from(text);
    const widths = characters.map(function (character) {
      return ctx.measureText(character).width;
    });
    const totalWidth =
      widths.reduce(function (sum, width) {
        return sum + width;
      }, 0) +
      tracking * (characters.length - 1);

    let cursor = x;
    if (align === 'right') {
      cursor = x - totalWidth;
    } else if (align === 'center') {
      cursor = x - totalWidth / 2;
    }

    characters.forEach(function (character, index) {
      ctx.fillText(character, cursor, y);
      cursor += widths[index] + tracking;
    });
  }

  function drawBackground() {
    ctx.save();

    const background = ctx.createLinearGradient(0, 0, W, H);
    background.addColorStop(0, COLORS.backgroundStart);
    background.addColorStop(0.55, COLORS.backgroundMid);
    background.addColorStop(1, COLORS.backgroundEnd);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, W, H);

    const topGlow = ctx.createRadialGradient(430, 130, 0, 430, 130, 340);
    topGlow.addColorStop(0, COLORS.glowBlue);
    topGlow.addColorStop(1, COLORS.glowBlueEnd);
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, W, H);

    const bottomGlow = ctx.createRadialGradient(80, 850, 0, 80, 850, 280);
    bottomGlow.addColorStop(0, COLORS.glowLime);
    bottomGlow.addColorStop(1, COLORS.glowLimeEnd);
    ctx.fillStyle = bottomGlow;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = COLORS.hero;
    ctx.beginPath();
    ctx.arc(545, 95, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(28, 900);
    ctx.rotate(-0.16);
    ctx.globalAlpha = COLORS.limeBlockAlpha;
    ctx.fillStyle = COLORS.lime;
    ctx.beginPath();
    ctx.roundRect(-90, -120, 190, 210, 34);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawCoordinateGuide() {
    ctx.save();

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.7;
    for (let x = GRID; x < W; x += GRID) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = GRID; y < H; y += GRID) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    ctx.strokeStyle = COLORS.gridTick;
    ctx.lineWidth = 1;
    for (let x = GRID; x < W; x += GRID) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 5);
      ctx.stroke();
    }
    for (let y = GRID; y < H; y += GRID) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(5, y);
      ctx.stroke();
    }

    ctx.fillStyle = COLORS.gridLabel;
    setFont(600, 8, FONT_MONO);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let x = 108; x < W; x += 108) {
      ctx.fillText(String(x), x, 7);
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let y = 108; y < H; y += 108) {
      ctx.fillText(String(y), 7, y);
    }

    const targetX = 36;
    const targetY = 294;

    ctx.strokeStyle = COLORS.guide;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(targetX, targetY);
    ctx.lineTo(targetX, 0);
    ctx.moveTo(targetX, targetY);
    ctx.lineTo(0, targetY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = COLORS.cobalt;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(targetX, targetY, 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = COLORS.cobalt;
    ctx.beginPath();
    ctx.arc(targetX, targetY, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = COLORS.guideLabel;
    setFont(600, 9, FONT_MONO);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('(36, 294)', 44, 290);

    ctx.restore();
  }

  function drawLineLayer() {
    ctx.save();

    ctx.strokeStyle = COLORS.hairline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(36, 276);
    ctx.lineTo(504, 276);
    ctx.stroke();

    ctx.strokeStyle = COLORS.cobalt;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(36, 276);
    ctx.lineTo(104, 276);
    ctx.stroke();

    ctx.strokeStyle = COLORS.divider;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(54, 422);
    ctx.lineTo(486, 422);
    ctx.moveTo(54, 684);
    ctx.lineTo(486, 684);
    ctx.stroke();

    ctx.strokeStyle = COLORS.cobalt;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (let index = 0; index < TIMELINE.length - 1; index += 1) {
      ctx.setLineDash(index === 2 ? [5, 6] : []);
      ctx.beginPath();
      ctx.moveTo(120, TIMELINE[index].y);
      ctx.lineTo(120, TIMELINE[index + 1].y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.restore();
  }

  function drawRectLayer() {
    ctx.save();

    ctx.fillStyle = COLORS.pillBg;
    ctx.beginPath();
    ctx.roundRect(36, 36, 184, 30, 15);
    ctx.fill();

    ctx.fillStyle = COLORS.lime;
    ctx.beginPath();
    ctx.roundRect(36, 252, 8, 8, 2);
    ctx.fill();

    INFO_BLOCKS.forEach(function (block) {
      ctx.beginPath();
      ctx.roundRect(block.x, 294, 144, 68, 16);
      if (block.main) {
        ctx.fillStyle = COLORS.hero;
        ctx.fill();
      } else {
        ctx.fillStyle = COLORS.infoFill;
        ctx.fill();
        ctx.strokeStyle = COLORS.infoBorder;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    const cards = [
      { x: 36, y: 378, w: 468, h: 250, r: 24 },
      { x: 36, y: 644, w: 468, h: 150, r: 24 },
      { x: 36, y: 810, w: 468, h: 114, r: 24 }
    ];

    cards.forEach(function (card) {
      ctx.save();
      ctx.shadowColor = COLORS.cardShadow;
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 8;
      ctx.beginPath();
      ctx.roundRect(card.x, card.y, card.w, card.h, card.r);
      ctx.fillStyle = COLORS.cardFill;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.roundRect(card.x, card.y, card.w, card.h, card.r);
      ctx.strokeStyle = COLORS.cardBorder;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    for (let row = 0; row < 2; row += 1) {
      for (let column = 0; column < 2; column += 1) {
        const x = column === 0 ? 54 : 276;
        const y = row === 0 ? 688 : 738;
        ctx.beginPath();
        ctx.roundRect(x, y, 210, 44, 14);
        ctx.fillStyle = COLORS.miniCardFill;
        ctx.fill();
        ctx.strokeStyle = COLORS.miniCardBorder;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    const ctaGradient = ctx.createLinearGradient(370, 846, 486, 886);
    ctaGradient.addColorStop(0, COLORS.ctaStart);
    ctaGradient.addColorStop(1, COLORS.ctaEnd);
    ctx.beginPath();
    ctx.roundRect(370, 846, 116, 40, 20);
    ctx.fillStyle = ctaGradient;
    ctx.fill();

    ctx.restore();
  }

  function drawCalendarIcon(cx, cy, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.roundRect(cx - 9, cy - 8, 18, 17, 4);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 3);
    ctx.lineTo(cx + 9, cy - 3);
    ctx.moveTo(cx - 4, cy - 11);
    ctx.lineTo(cx - 4, cy - 6);
    ctx.moveTo(cx + 4, cy - 11);
    ctx.lineTo(cx + 4, cy - 6);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy + 3, 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawClockIcon(cx, cy, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + 4, cy + 2.5);
    ctx.stroke();

    ctx.restore();
  }

  function drawPinIcon(cx, cy, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.arc(cx, cy - 3, 6.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 4.8, cy + 1.5);
    ctx.lineTo(cx, cy + 9);
    ctx.lineTo(cx + 4.8, cy + 1.5);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy - 3, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawArcLayer() {
    ctx.save();

    ctx.beginPath();
    ctx.arc(545, 95, 170, Math.PI * 0.62, Math.PI * 1.38);
    ctx.strokeStyle = COLORS.lime;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(112, 276, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.lime;
    ctx.fill();

    drawCalendarIcon(58, 328, COLORS.white);
    drawClockIcon(220, 328, COLORS.ink);
    drawPinIcon(382, 328, COLORS.ink);

    TIMELINE.forEach(function (item) {
      if (item.highlight) {
        ctx.beginPath();
        ctx.arc(120, item.y, 18, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.halo;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(120, item.y, 11, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.haloInner;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(120, item.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.cobalt;
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(120, item.y, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.cobalt;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(120, item.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.white;
        ctx.fill();
      }
    });

    GUESTS.forEach(function (guest) {
      const avatarGradient = ctx.createLinearGradient(
        guest.x - 16,
        guest.y - 16,
        guest.x + 16,
        guest.y + 16
      );
      avatarGradient.addColorStop(0, guest.colors[0]);
      avatarGradient.addColorStop(1, guest.colors[1]);

      ctx.beginPath();
      ctx.arc(guest.x, guest.y, 15.5, 0, Math.PI * 2);
      ctx.fillStyle = avatarGradient;
      ctx.fill();
      ctx.strokeStyle = COLORS.avatarBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    ctx.restore();
  }

  function drawTextLayer() {
    ctx.save();

    ctx.fillStyle = COLORS.pillText;
    setFont(700, 11, FONT_LATIN);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('2026 / INVITATION', 52, 51);

    ctx.fillStyle = COLORS.white;
    ctx.textAlign = 'right';
    drawTrackedText('VOL.01', 504, 51, 1.2, 'right');

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = COLORS.ink;
    setFont(800, 48, FONT_SANS);
    const firstTitleGradient = ctx.createLinearGradient(36, 90, 270, 132);
    firstTitleGradient.addColorStop(0, COLORS.titleStart);
    firstTitleGradient.addColorStop(1, COLORS.cobalt);
    ctx.fillStyle = firstTitleGradient;
    ctx.fillText('青春有约', 36, 128);

    const titleGradient = ctx.createLinearGradient(36, 140, 310, 184);
    titleGradient.addColorStop(0, COLORS.cobalt);
    titleGradient.addColorStop(1, COLORS.violet);
    ctx.fillStyle = titleGradient;
    ctx.fillText('创想未来', 36, 180);

    ctx.fillStyle = COLORS.muted;
    setFont(700, 11, FONT_LATIN);
    drawTrackedText('CAMPUS TECH & CULTURE FESTIVAL', 36, 206, 1.45);

    ctx.fillStyle = COLORS.ink;
    setFont(700, 21, FONT_SANS);
    ctx.fillText('2026 校园科技文化节', 36, 234);

    ctx.fillStyle = COLORS.themeText;
    setFont(600, 14, FONT_SANS);
    ctx.fillText('创新 / 实践 / 共享', 52, 261);

    ctx.textBaseline = 'middle';
    INFO_BLOCKS.forEach(function (block) {
      ctx.fillStyle = block.main ? COLORS.white : COLORS.ink;
      setFont(800, 17, FONT_SANS);
      ctx.fillText(block.value, block.x + 44, 319);

      ctx.fillStyle = block.main ? COLORS.infoMainSub : COLORS.muted;
      setFont(600, 11, FONT_SANS);
      ctx.fillText(block.label, block.x + 44, 339);
    });

    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = COLORS.ink;
    setFont(800, 17, FONT_SANS);
    ctx.fillText('01 / 活动议程', 54, 408);

    ctx.fillStyle = COLORS.muted;
    setFont(700, 10, FONT_LATIN);
    drawTrackedText('AGENDA', 486, 408, 1.4, 'right');

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    TIMELINE.forEach(function (item) {
      ctx.fillStyle = item.highlight ? COLORS.ink : COLORS.muted;
      setFont(700, 13, FONT_LATIN);
      ctx.fillText(item.time, 54, item.y + 1);

      ctx.fillStyle = COLORS.ink;
      setFont(600, 15, FONT_SANS);
      ctx.fillText(item.label, 142, item.y + 1);
    });

    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = COLORS.ink;
    setFont(800, 17, FONT_SANS);
    ctx.fillText('02 / 特邀嘉宾', 54, 674);

    ctx.fillStyle = COLORS.muted;
    setFont(700, 10, FONT_LATIN);
    drawTrackedText('GUESTS', 486, 674, 1.4, 'right');

    GUESTS.forEach(function (guest, index) {
      const column = index % 2;
      const row = Math.floor(index / 2);
      const cardX = column === 0 ? 54 : 276;
      const cardY = row === 0 ? 688 : 738;

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = COLORS.ink;
      setFont(700, 14, FONT_SANS);
      ctx.fillText(guest.name, cardX + 42, cardY + 15);

      ctx.fillStyle = COLORS.muted;
      setFont(500, 11, FONT_SANS);
      ctx.fillText(guest.role, cardX + 42, cardY + 31);
    });

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = COLORS.ink;
    setFont(800, 17, FONT_SANS);
    ctx.fillText('03 / RSVP · 敬请回复', 54, 838);

    ctx.fillStyle = COLORS.muted;
    setFont(500, 13, FONT_SANS);
    ctx.fillText('请于 12 月 24 日前回复确认席位', 54, 864);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.white;
    setFont(700, 14, FONT_SANS);
    ctx.fillText('确认出席', 428, 866);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = COLORS.muted;
    setFont(500, 11, FONT_SANS);
    ctx.fillText('主办：校学生会 · 创新创业协会', 36, 946);

    ctx.textAlign = 'right';
    setFont(700, 11, FONT_LATIN);
    ctx.fillText('2026.12.26', 504, 946);

    ctx.restore();
  }

  function drawImageLayer() {
    ctx.save();

    GUESTS.forEach(function (guest, index) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(guest.x, guest.y, 15.5, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(avatarImages[index], guest.x - 16, guest.y - 16, 32, 32);
      ctx.restore();
    });

    if (grainPattern) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = grainPattern;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    ctx.restore();
  }

  function renderScene(step) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.setLineDash([]);
    ctx.clearRect(0, 0, W, H);

    if (step >= 1) {
      drawBackground();
    }
    if (step >= 2) {
      drawCoordinateGuide();
    }
    if (step >= 3) {
      drawLineLayer();
    }
    if (step >= 4) {
      drawRectLayer();
    }
    if (step >= 5) {
      drawArcLayer();
    }
    if (step >= 6) {
      drawTextLayer();
    }
    if (step >= 7) {
      drawImageLayer();
    }
  }

  function clampStep(value) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      return 0;
    }
    return Math.max(0, Math.min(MAX_STEP, Math.trunc(parsed)));
  }

  function updatePanel(step) {
    const info = STEP_INFO[step];
    panelEyebrow.textContent = info.eyebrow;
    panelTitle.textContent = info.title;
    panelDescription.textContent = info.description;
    panelCode.textContent = info.code;
    panelPitfall.textContent = info.pitfall;

    panelTags.replaceChildren();
    info.tags.forEach(function (tagText) {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = tagText;
      panelTags.appendChild(tag);
    });
  }

  function updateControls(step) {
    stepButtons.forEach(function (button) {
      const buttonStep = Number(button.dataset.step);
      button.classList.toggle('is-active', buttonStep === step);
      button.classList.toggle('is-done', buttonStep < step);

      if (buttonStep === step) {
        button.setAttribute('aria-current', 'step');
      } else {
        button.removeAttribute('aria-current');
      }
    });

    prevBtn.disabled = step <= 1;
    nextBtn.disabled = step >= MAX_STEP;
    allBtn.disabled = step >= MAX_STEP;
    resetBtn.disabled = step === 0;

    stepCounter.textContent = String(step).padStart(2, '0') + ' / 07';
    stepHint.textContent =
      step === 0
        ? '尚未开始 · 点击步骤按钮或按 → 开始绘制'
        : '当前步骤：' + step + ' / 7 · ' + STEP_INFO[step].title;
  }

  function goStep(step) {
    currentStep = clampStep(step);
    renderScene(currentStep);
    updateControls(currentStep);
    updatePanel(currentStep);
  }

  function readStoredTheme() {
    try {
      const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      return storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : null;
    } catch (error) {
      return null;
    }
  }

  function getInitialTheme() {
    const storedTheme = readStoredTheme();
    if (storedTheme) {
      return storedTheme;
    }
    return colorSchemeQuery && colorSchemeQuery.matches ? 'dark' : 'light';
  }

  function updateThemeControl(theme) {
    const isDark = theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? '切换到浅色模式' : '切换到深色模式');
    themeToggle.title = isDark ? '切换到浅色模式' : '切换到深色模式';
    themeToggleText.textContent = isDark ? '浅色模式' : '深色模式';
  }

  function applyTheme(theme, persist) {
    const resolvedTheme = theme === 'dark' ? 'dark' : 'light';
    currentTheme = resolvedTheme;
    document.documentElement.dataset.theme = resolvedTheme;
    Object.assign(COLORS, CANVAS_PALETTES[resolvedTheme]);

    if (persist) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, resolvedTheme);
      } catch (error) {
        // Storage can be unavailable when the page is opened in a restricted context.
      }
    }

    updateThemeControl(resolvedTheme);
    renderScene(currentStep);
  }

  stepButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      goStep(Number(button.dataset.step));
    });
  });

  prevBtn.addEventListener('click', function () {
    goStep(currentStep - 1);
  });

  nextBtn.addEventListener('click', function () {
    goStep(currentStep + 1);
  });

  allBtn.addEventListener('click', function () {
    goStep(MAX_STEP);
  });

  resetBtn.addEventListener('click', function () {
    goStep(0);
  });

  themeToggle.addEventListener('click', function () {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
  });

  if (colorSchemeQuery) {
    const handleSystemThemeChange = function (event) {
      if (!readStoredTheme()) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    };

    if (typeof colorSchemeQuery.addEventListener === 'function') {
      colorSchemeQuery.addEventListener('change', handleSystemThemeChange);
    } else if (typeof colorSchemeQuery.addListener === 'function') {
      colorSchemeQuery.addListener(handleSystemThemeChange);
    }
  }

  document.addEventListener('keydown', function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goStep(currentStep - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goStep(currentStep + 1);
    }
  });

  applyTheme(getInitialTheme(), false);
  goStep(0);
})();
