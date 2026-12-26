const MODULE_CATEGORIES = [
  { id: "core", name: "核心业务" },
  { id: "data", name: "数据与统计" },
  { id: "access", name: "权限与安全" },
  { id: "collab", name: "协作与流程" },
  { id: "system", name: "系统与集成" }
];

const COMMON_MODULES = {
  core: [
    "工作台首页",
    "待办任务中心",
    "基础档案管理",
    "状态流转看板",
    "批量导入导出",
    "操作日志查询"
  ],
  data: [
    "数据概览看板",
    "趋势对比分析",
    "自定义筛选器",
    "明细报表导出",
    "异常数据提醒",
    "统计图表组件"
  ],
  access: [
    "角色权限管理",
    "登录与身份验证",
    "操作权限分级",
    "敏感字段脱敏",
    "登录审计日志",
    "数据备份恢复"
  ],
  collab: [
    "消息通知中心",
    "评论与@提醒",
    "审批流程配置",
    "任务分配与跟进",
    "共享文档空间",
    "团队协作日历"
  ],
  system: [
    "响应式页面适配",
    "全局搜索",
    "主题与布局设置",
    "接口集成管理",
    "系统参数配置",
    "帮助与使用引导"
  ]
};

const RAW_ROLES = [
  {
    id: "ecommerce",
    code: "EC",
    name: "电商运营",
    summary: "面向商品、订单、库存与营销活动的运营工作台",
    specialties: {
      core: ["商品上架管理", "订单发货跟踪", "库存预警补货", "售后工单处理"],
      data: ["销售额趋势分析", "商品转化漏斗", "店铺流量来源", "促销活动效果"],
      access: ["店铺权限隔离", "价格修改审批", "退款权限控制", "客户信息脱敏"],
      collab: ["供应商协同跟进", "活动排期协作", "客服交接记录", "仓库补货通知"],
      system: ["电商平台接口", "物流查询集成", "支付渠道配置", "优惠券规则配置"]
    }
  },
  {
    id: "content",
    code: "CE",
    name: "内容编辑",
    summary: "面向选题、稿件、审核与发布流程的内容工作台",
    specialties: {
      core: ["选题池管理", "稿件编辑与版本", "内容审核队列", "发布计划排期"],
      data: ["阅读量趋势分析", "内容互动统计", "热门选题排行", "渠道分发效果"],
      access: ["稿件权限分级", "发布审批控制", "草稿隐私保护", "审核记录审计"],
      collab: ["作者协作空间", "编辑批注与回复", "审核意见流转", "选题会日历"],
      system: ["素材库集成", "多平台发布接口", "排版模板配置", "SEO 字段配置"]
    }
  },
  {
    id: "project",
    code: "PM",
    name: "项目管理",
    summary: "面向项目计划、任务、里程碑与风险跟踪的管理工作台",
    specialties: {
      core: ["项目立项管理", "里程碑跟踪", "任务拆解与看板", "风险问题台账"],
      data: ["项目进度总览", "工时统计分析", "延期风险预警", "项目成本对比"],
      access: ["项目成员权限", "里程碑审批", "敏感合同脱敏", "变更操作审计"],
      collab: ["项目群组协作", "会议纪要与行动项", "跨团队任务流转", "资源排期日历"],
      system: ["甘特图组件配置", "第三方日历集成", "项目模板配置", "通知规则设置"]
    }
  },
  {
    id: "hr",
    code: "HR",
    name: "人力资源",
    summary: "面向招聘、员工档案、考勤与绩效的人事工作台",
    specialties: {
      core: ["招聘职位管理", "候选人跟进", "员工档案管理", "入离职流程"],
      data: ["招聘漏斗分析", "人员结构统计", "考勤异常统计", "绩效分布分析"],
      access: ["薪酬字段脱敏", "员工档案权限", "招聘审批控制", "敏感操作审计"],
      collab: ["面试官日程协作", "用人部门反馈", "入职任务协同", "绩效面谈安排"],
      system: ["招聘网站接口", "考勤机数据同步", "组织架构配置", "消息模板配置"]
    }
  },
  {
    id: "finance",
    code: "FA",
    name: "财务分析",
    summary: "面向收支、预算、报表与经营分析的财务工作台",
    specialties: {
      core: ["收支流水管理", "预算编制与执行", "发票台账管理", "费用报销审批"],
      data: ["利润趋势分析", "预算执行对比", "费用结构统计", "现金流预测"],
      access: ["财务数据权限", "报销审批分级", "银行账号脱敏", "凭证操作审计"],
      collab: ["预算填报协作", "报销进度通知", "财务复核流转", "月结任务日历"],
      system: ["银行流水接口", "财务软件集成", "税目参数配置", "报表模板配置"]
    }
  },
  {
    id: "service",
    code: "CS",
    name: "客户服务",
    summary: "面向工单、客户档案、知识库与服务质检的客服工作台",
    specialties: {
      core: ["工单受理与分配", "客户档案管理", "知识库维护", "服务质检记录"],
      data: ["工单量趋势分析", "响应时长统计", "客户满意度分析", "问题类型分布"],
      access: ["客户信息脱敏", "工单权限分级", "退款审批控制", "服务记录审计"],
      collab: ["坐席协作交接", "升级工单流转", "班次排班日历", "内部知识共建"],
      system: ["在线客服接口", "电话呼叫集成", "快捷回复配置", "工单规则配置"]
    }
  },
  {
    id: "education",
    code: "ED",
    name: "教育教务",
    summary: "面向课程、班级、学员与教务安排的教学工作台",
    specialties: {
      core: ["课程排期管理", "班级学员管理", "课表与教室安排", "作业考试管理"],
      data: ["学员成绩分析", "课程出勤统计", "续报率趋势分析", "教师课时统计"],
      access: ["学员信息脱敏", "成绩修改审批", "教务权限分级", "成绩操作审计"],
      collab: ["教师备课协作", "家长通知中心", "调课审批流转", "教研活动日历"],
      system: ["在线课堂接口", "题库系统集成", "课程模板配置", "通知规则设置"]
    }
  },
  {
    id: "health",
    code: "HM",
    name: "医疗健康管理",
    summary: "面向预约、随访、健康档案与运营统计的管理工作台",
    specialties: {
      core: ["预约挂号管理", "患者随访计划", "健康档案管理", "体检报告归档"],
      data: ["就诊量趋势分析", "随访完成率统计", "异常指标提醒", "科室运营统计"],
      access: ["患者隐私脱敏", "病历访问权限", "处方审核控制", "访问操作审计"],
      collab: ["医护交接记录", "多学科会诊安排", "随访任务协同", "排班协作日历"],
      system: ["院内系统接口", "检查设备数据同步", "随访模板配置", "提醒规则设置"]
    }
  },
  {
    id: "logistics",
    code: "LD",
    name: "物流调度",
    summary: "面向运单、车辆、路线与异常处理的调度工作台",
    specialties: {
      core: ["运单创建与跟踪", "车辆资源管理", "路线规划调度", "异常件处理"],
      data: ["运输时效分析", "车辆利用率统计", "延误原因分析", "运费成本对比"],
      access: ["司机信息脱敏", "调度权限分级", "运单改派审批", "调度操作审计"],
      collab: ["司机任务通知", "仓库装卸协同", "异常升级流转", "值班调度日历"],
      system: ["地图路线接口", "车载定位集成", "运费规则配置", "签收模板配置"]
    }
  },
  {
    id: "restaurant",
    code: "RS",
    name: "餐饮门店",
    summary: "面向菜品、订单、库存与门店运营的餐饮工作台",
    specialties: {
      core: ["菜品与套餐管理", "堂食外卖订单", "门店库存管理", "桌台预约管理"],
      data: ["营业额趋势分析", "菜品销量排行", "时段客流统计", "门店毛利分析"],
      access: ["收银权限分级", "退单折扣审批", "会员信息脱敏", "收银操作审计"],
      collab: ["后厨前厅协作", "门店交接班记录", "采购补货流转", "门店排班日历"],
      system: ["外卖平台接口", "收银系统集成", "菜品规格配置", "打印小票模板"]
    }
  },
  {
    id: "realestate",
    code: "RE",
    name: "房产经纪",
    summary: "面向房源、客源、带看与成交跟进的房产工作台",
    specialties: {
      core: ["房源档案管理", "客源需求管理", "带看预约安排", "成交合同跟进"],
      data: ["房源成交分析", "带看转化统计", "区域价格趋势", "经纪人业绩排行"],
      access: ["客户电话脱敏", "房源权限分级", "合同审批控制", "带看记录审计"],
      collab: ["经纪团队协作", "带看任务分配", "合同审核流转", "带看日程日历"],
      system: ["房源网站接口", "电子合同集成", "佣金规则配置", "房源标签配置"]
    }
  },
  {
    id: "travel",
    code: "TO",
    name: "旅游运营",
    summary: "面向线路、团期、订单与游客服务的旅游工作台",
    specialties: {
      core: ["旅游线路管理", "团期与库存管理", "游客订单管理", "行程单管理"],
      data: ["线路销量分析", "团期上座率统计", "渠道获客分析", "游客评价统计"],
      access: ["游客信息脱敏", "退改审批控制", "供应商权限分级", "订单操作审计"],
      collab: ["导游任务协同", "供应商对接流转", "行前通知中心", "出团排期日历"],
      system: ["票务系统接口", "支付渠道集成", "线路模板配置", "退改规则配置"]
    }
  },
  {
    id: "analyst",
    code: "DA",
    name: "数据分析师",
    summary: "面向数据接入、指标、分析与报告交付的数据工作台",
    specialties: {
      core: ["数据源管理", "数据集管理", "指标口径管理", "分析项目台账"],
      data: ["自助分析画布", "多维透视分析", "同环比计算", "分析报告生成"],
      access: ["数据行级权限", "分析结果脱敏", "查询权限分级", "导出操作审计"],
      collab: ["分析需求池", "数据评论与标注", "报告评审流转", "分析排期日历"],
      system: ["数据库连接配置", "BI 工具集成", "指标模板配置", "查询缓存设置"]
    }
  },
  {
    id: "marketing",
    code: "MK",
    name: "市场营销",
    summary: "面向活动、渠道、线索与投放复盘的营销工作台",
    specialties: {
      core: ["营销活动管理", "渠道投放管理", "线索池管理", "物料素材管理"],
      data: ["活动转化分析", "渠道 ROI 统计", "线索质量分析", "投放效果对比"],
      access: ["客户线索脱敏", "预算审批控制", "渠道权限分级", "投放操作审计"],
      collab: ["创意评审协作", "渠道对接流转", "活动执行日历", "素材共享空间"],
      system: ["广告平台接口", "营销自动化集成", "活动模板配置", "归因规则配置"]
    }
  },
  {
    id: "sales",
    code: "SM",
    name: "销售管理",
    summary: "面向客户、商机、报价与销售预测的销售工作台",
    specialties: {
      core: ["客户档案管理", "商机阶段跟进", "报价单管理", "合同回款跟踪"],
      data: ["销售漏斗分析", "业绩目标达成", "客户转化统计", "回款趋势分析"],
      access: ["客户信息脱敏", "折扣审批控制", "销售权限分级", "合同操作审计"],
      collab: ["销售团队协作", "商机交接流转", "报价审核协同", "客户拜访日历"],
      system: ["CRM 接口集成", "电子签章集成", "销售阶段配置", "报价模板配置"]
    }
  },
  {
    id: "rd",
    code: "RD",
    name: "研发团队",
    summary: "面向需求、迭代、缺陷与发布流程的研发工作台",
    specialties: {
      core: ["需求池管理", "迭代计划管理", "缺陷跟踪", "发布单管理"],
      data: ["迭代燃尽分析", "缺陷趋势统计", "代码提交统计", "发布质量分析"],
      access: ["代码仓库权限", "发布审批控制", "密钥信息脱敏", "操作审计日志"],
      collab: ["代码评审协作", "站会与任务看板", "跨端联调流转", "迭代日历"],
      system: ["Git 仓库集成", "CI/CD 流水线集成", "环境参数配置", "通知机器人配置"]
    }
  },
  {
    id: "product",
    code: "PD",
    name: "产品经理",
    summary: "面向需求、原型、版本与用户反馈的产品工作台",
    specialties: {
      core: ["需求收集与分级", "产品路线图", "版本规划管理", "用户反馈管理"],
      data: ["功能使用分析", "用户留存统计", "反馈类型分布", "版本效果对比"],
      access: ["需求权限分级", "版本发布审批", "用户数据脱敏", "需求变更审计"],
      collab: ["需求评审协作", "设计研发协同", "用户访谈安排", "版本发布日历"],
      system: ["原型工具集成", "反馈渠道接口", "需求模板配置", "埋点方案配置"]
    }
  },
  {
    id: "design",
    code: "DS",
    name: "设计团队",
    summary: "面向设计需求、素材、评审与交付的设计工作台",
    specialties: {
      core: ["设计需求管理", "项目文件归档", "素材资产管理", "设计规范管理"],
      data: ["需求完成统计", "设计工时分析", "评审通过率统计", "素材使用分析"],
      access: ["素材权限分级", "外部交付审批", "客户资料脱敏", "下载操作审计"],
      collab: ["设计评审协作", "批注与版本对比", "跨团队交付流转", "评审排期日历"],
      system: ["设计工具接口", "素材云存储集成", "命名规范配置", "交付模板配置"]
    }
  },
  {
    id: "admin",
    code: "AD",
    name: "行政办公",
    summary: "面向资产、会议、用印与日常事务的行政工作台",
    specialties: {
      core: ["资产台账管理", "会议室预约", "用印申请管理", "访客登记管理"],
      data: ["资产盘点统计", "会议室使用率", "费用支出统计", "审批时效分析"],
      access: ["资产权限分级", "用印审批控制", "员工信息脱敏", "审批操作审计"],
      collab: ["会议通知协作", "行政事项流转", "公告发布中心", "值班安排日历"],
      system: ["门禁系统接口", "邮件通知集成", "审批表单配置", "会议室规则配置"]
    }
  },
  {
    id: "legal",
    code: "LC",
    name: "法务合规",
    summary: "面向合同、案件、合规审查与风险跟踪的法务工作台",
    specialties: {
      core: ["合同审查管理", "案件台账管理", "合规检查任务", "法律法规库"],
      data: ["合同风险统计", "案件进度分析", "合规问题分布", "审查时效分析"],
      access: ["合同内容脱敏", "法务权限分级", "用印审批控制", "审查记录审计"],
      collab: ["业务部门协同", "外部律师对接", "审查意见流转", "合规培训日历"],
      system: ["电子签章接口", "法规库同步", "合同模板配置", "风险规则配置"]
    }
  },
  {
    id: "manufacturing",
    code: "MF",
    name: "生产制造",
    summary: "面向工单、设备、质量与库存的生产工作台",
    specialties: {
      core: ["生产工单管理", "设备台账管理", "质量检验记录", "原料库存管理"],
      data: ["产量趋势分析", "设备稼动率统计", "质量合格率分析", "能耗成本统计"],
      access: ["工艺参数权限", "质检审批控制", "供应商信息脱敏", "生产操作审计"],
      collab: ["班组任务协同", "设备维修流转", "质量异常升级", "生产排班日历"],
      system: ["MES 系统接口", "设备数据采集", "工艺模板配置", "质检规则配置"]
    }
  },
  {
    id: "community",
    code: "CO",
    name: "社群运营",
    summary: "面向社群、成员、活动与内容触达的运营工作台",
    specialties: {
      core: ["社群档案管理", "成员标签管理", "社群活动管理", "内容推送计划"],
      data: ["社群活跃分析", "成员增长统计", "活动参与分析", "内容打开率统计"],
      access: ["成员信息脱敏", "推送审批控制", "社群权限分级", "运营操作审计"],
      collab: ["群主协作空间", "活动执行流转", "用户反馈收集", "活动排期日历"],
      system: ["社群平台接口", "消息推送集成", "标签规则配置", "欢迎语模板配置"]
    }
  },
  {
    id: "personal",
    code: "PE",
    name: "个人效率",
    summary: "面向任务、日程、笔记与习惯养成的个人工作台",
    specialties: {
      core: ["任务清单管理", "日程安排", "笔记与知识库", "习惯打卡"],
      data: ["时间投入统计", "任务完成趋势", "习惯坚持分析", "周报自动汇总"],
      access: ["本地数据加密", "应用锁设置", "隐私内容隐藏", "导出操作确认"],
      collab: ["共享清单协作", "日程邀请流转", "好友任务分配", "家庭共享日历"],
      system: ["日历同步接口", "云盘备份集成", "快捷命令配置", "提醒规则设置"]
    }
  }
];

function buildRoleModules(roleId, specialties) {
  return MODULE_CATEGORIES.map((category) => {
    const names = [
      ...(specialties[category.id] || []),
      ...(COMMON_MODULES[category.id] || [])
    ];

    return {
      id: category.id,
      name: category.name,
      modules: names.map((name, index) => ({
        id: `${roleId}-${category.id}-${String(index + 1).padStart(2, "0")}`,
        name,
        categoryId: category.id,
        categoryName: category.name
      }))
    };
  });
}

const ROLE_DATA = RAW_ROLES.map((role) => {
  const groups = buildRoleModules(role.id, role.specialties);
  const modules = groups.flatMap((group) => group.modules);

  return {
    ...role,
    groups,
    modules,
    moduleCount: modules.length
  };
});

const STYLE_OPTIONS = [
  {
    id: "minimal",
    name: "极简现代",
    description: "留白充足，低饱和配色，层级清晰"
  },
  {
    id: "tech",
    name: "科技深色",
    description: "深色基底，高对比强调色，数据感强"
  },
  {
    id: "fresh",
    name: "清新自然",
    description: "柔和绿色与圆角，轻松亲和"
  },
  {
    id: "business",
    name: "商务专业",
    description: "稳重蓝灰，信息密度适中"
  },
  {
    id: "bento",
    name: "卡片便当",
    description: "模块化卡片，强网格秩序"
  },
  {
    id: "glass",
    name: "玻璃拟态",
    description: "半透明层次，柔和光感"
  },
  {
    id: "warm",
    name: "温暖手作",
    description: "米色暖调，圆润亲切"
  }
];

const LAYOUT_OPTIONS = [
  {
    id: "sidebar",
    name: "左侧导航",
    description: "侧边栏承载导航，主区域聚焦内容"
  },
  {
    id: "topbar",
    name: "顶部导航",
    description: "横向导航置顶，内容单栏展开"
  },
  {
    id: "split",
    name: "双栏工作台",
    description: "主内容与辅助面板并列，适合高频操作"
  }
];

const THEME_PRESETS = [
  { name: "靛蓝", color: "#2563eb" },
  { name: "青绿", color: "#0f766e" },
  { name: "紫罗兰", color: "#7c3aed" },
  { name: "橙红", color: "#ea580c" },
  { name: "玫红", color: "#db2777" },
  { name: "石墨", color: "#334155" }
];

const STORAGE_OPTIONS = [
  { value: "local", label: "浏览器本地存储（localStorage）" },
  { value: "indexeddb", label: "浏览器数据库（IndexedDB）" },
  { value: "mysql", label: "MySQL 数据库" },
  { value: "postgres", label: "PostgreSQL 数据库" },
  { value: "api", label: "远程 API 服务" },
  { value: "file", label: "JSON 文件导入导出" }
];

const DEFAULT_CONFIG = {
  ui: {
    styleId: "minimal",
    themeColor: "#2563eb",
    layoutId: "sidebar"
  },
  params: {
    storage: "local",
    needLogin: true,
    sampleCount: 20,
    enableCharts: true,
    pageCount: 6,
    notes: ""
  }
};

function getRoleById(roleId) {
  return ROLE_DATA.find((role) => role.id === roleId) || null;
}

function getStyleById(styleId) {
  return STYLE_OPTIONS.find((style) => style.id === styleId) || STYLE_OPTIONS[0];
}

function getLayoutById(layoutId) {
  return LAYOUT_OPTIONS.find((layout) => layout.id === layoutId) || LAYOUT_OPTIONS[0];
}

function getStorageLabel(value) {
  const option = STORAGE_OPTIONS.find((item) => item.value === value);
  return option ? option.label : "浏览器本地存储（localStorage）";
}
