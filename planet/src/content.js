/**
 * 站点内容 —— 唯一真源
 *
 * 口径来自原站 personal-homepage/src/data/content.ts，事实、数字、单位一律沿用：
 * 数字可以被追问，所以只写能核对的。三维只是换了摆放方式，内容的真实性不跟着换。
 * 链接同样沿用原站给出的地址。
 */

export const PROFILE = {
  name: '宋建豪',
  latin: 'SONG JIANHAO',
  headline: '法律专业能力 × AI Agent 工程实践',
  intro:
    '在红圈与精品所的证券、IPO 项目里做检索与文书；同时把这条工作流拆开、重建成可复用的 AI Agent 系统。',
  location: '北京',
  email: '1829260561@qq.com',
  resumeLabel: '简历 PDF',
  resumePath: 'resume/宋建豪-简历.pdf',
}

const PROJECTS = [
  {
    title: '多智能体协作手记',
    tagline: '什么任务值得开蜂巢？从一次投递状态不同步的问题，谈并行排查和独立复核。',
    metrics: [
      { value: '3', label: '款协作工具' },
      { value: '2', label: '种蜂巢用法' },
      { value: '4', label: '类协作开销' },
    ],
    tech: ['DSH Go 蜂巢', 'Orca', 'DS Bot'],
    contributions: [
      '排查岗位卡与投递记录不一致时，可以让两个席位独立查证。一个沿代码追踪状态变化，另一个从界面复现，再对照两份证据。',
      '要交付补丁和回归用例时，用蜂巢共享看板标明谁负责写入、谁负责验证。并行试不同实现可以用 Orca 的工作树，反复处理同类任务可以用 DS Bot 保留角色。',
      '我通常先让一个主执行者推进，需要时再请一个独立复核者。重复读取上下文、同步进度、准备环境和合并验收，都要算进协作成本。',
    ],
    links: [
      { href: 'https://github.com/xiaobuqiao710-cmd/xiaobuqiao710-cmd/blob/main/notes/multi-agent-collaboration.md', label: '阅读手记' },
    ],
  },
  {
    title: '四智能体法律检索工作流',
    tagline: '四个职责单一的 Agent，每一步都过门禁；质检拥有否决权，否决会打回上一环节',
    metrics: [
      { value: '4', label: '个专职 Agent' },
      { value: '52', label: '项测试全绿' },
      { value: '9', label: '项注入式门禁测试' },
      { value: '26', label: '条可核验法条' },
    ],
    tech: ['Node.js ESM', '多智能体编排', '结构化消息协议', '对抗式审计', 'DSH Agent Preset'],
    contributions: [
      '把工作流拆成检索 / IRAC 分析 / 文书撰写 / 交叉质检四个 Agent，上下文刻意不对称：分析拿不到相关性分数，写作拿不到检索原文，质检反而拿全量——因为它要交叉核对',
      'Agent 之间传带字段的中间产物，每条材料强制携带「出处 + 条款号 + 原文摘录」，locator 为空即协议校验失败——把「不许编造」做成结构保证，而不是提示词里的叮嘱',
      '每一步之间设门禁：引用不存在的材料 ID、文书漏写争点，都会在进下一步之前失败；结构性错误硬抛，内容质量问题交质检裁决',
      '四道门禁每一道都配了「故意注入的错误」用例——共 52 项测试里，23 项断言的是「坏输入必须被拦下或被打回」，而不是「好输入能通过」',
      '引注核验做成独立能力：LLM 只负责抽出「《法名》第X条」，判断由确定性代码完成；发现疑似编造时退出码为 1，可直接接进 CI',
    ],
    links: [{ href: 'https://github.com/xiaobuqiao710-cmd/legal-agent', label: '查看源码' }],
  },
  {
    title: 'ResumeSelf · 求职工作台',
    tagline: '从核实一条招聘公告到比较多份 Offer，把岗位、投递和日程串起来。',
    metrics: [
      { value: '12', label: '类网申资料' },
      { value: '7', label: '天安排预览' },
      { value: '4', label: '档助手权限' },
    ],
    tech: ['React', 'TypeScript', 'Supabase', 'DeepSeek', 'OpenAI', 'PWA'],
    contributions: [
      '行动中心保留公告原文和不同来源的截止日期。核实后再入库，按偏好、截止时间和申请成本排优先级。',
      '投递记录按类别进入，状态变更同步到岗位卡。总览汇集近期截止和跟进，日历集中显示笔试、面试和 Offer 安排。',
      '求职助手支持资料查证、任务续接和历史上下文估算。站内操作可从仅聊天逐级调整到当前对话的完全权限。',
      '通过 Supabase 隔离和同步账号数据。可选的本地邮件桥辅助识别通知，核对岗位和日期后再写入投递进度。',
    ],
    links: [
      { href: 'https://resumeself.vercel.app/', label: '访问站点' },
      { href: 'https://resumeself.vercel.app/?demo=1#/workspace', label: '体验行动中心' },
      { href: 'https://github.com/xiaobuqiao710-cmd/resumeself', label: '源码' },
    ],
  },
  {
    title: '马克一号 · 智能体工单系统',
    tagline: '把长任务交给独立会话，随时从看板查看进度、核对来源、追加指令。',
    metrics: [
      { value: '3', label: '个角色预设' },
      { value: '4', label: '个工单工具' },
    ],
    tech: ['DeepSeek Harness', 'JavaScript', '文件黑板', 'Watchdog'],
    contributions: [
      '常驻路由器负责分派与合稿，每张工单使用独立会话和目录，计划、来源、报告和状态都写入文件。',
      '看板展示进度与交付物，支持中途补充指令。巡检会话把异常写入独立记录，并发数和自动续推轮次均可限制。',
    ],
    links: [{ href: 'https://github.com/xiaobuqiao710-cmd/mark-one', label: '查看源码' }],
  },
  {
    title: '秋招岗位信息自动化链路',
    tagline: '从定时采集到邮件推送再到看板更新，五段链路每天自动跑完',
    metrics: [
      { value: '5', label: '段自动化链路' },
      { value: '4', label: '个每日定点' },
      { value: '0', label: '人工点击' },
    ],
    tech: ['Node.js ESM', 'launchd', 'Web 抓取与解析', '邮件桥', '数据归一化'],
    contributions: [
      '搭起「采集 → 清洗去重 → 结构化入库 → 邮件推送 → 看板刷新」五段链路，在 macOS 上用 launchd 托管，全程无需人工点击',
      '采集端按来源分别适配解析策略，清洗端做公司名与岗位名归一化，解决同一岗位在多渠道重复出现',
      '推送端把当日新增与临近截止项合并成一封邮件，按截止日期倒序排列，最紧急的排最上面',
      '产出物直接落到网站的岗位库，网站与邮件看到同一份数据，不需要二次录入',
    ],
    links: [],
  },
  {
    title: '笔试英语冲刺系统',
    tagline: '按考情反推排期，每日任务自动生成并推送到邮箱',
    metrics: [
      { value: '312', label: '条词汇全覆盖' },
      { value: '139', label: '道自建题目' },
      { value: '15', label: '天精确排期' },
      { value: '16', label: '讲语法' },
    ],
    tech: ['Python', '静态站点生成', '数据驱动排期', 'SMTP 推送', '离线优先'],
    contributions: [
      '先把目标单位的考情地图做出来（题型、题量、分值占比），据此反推 15 天排期，而不是先有材料再找地方塞',
      '按「每日 21 词 + 1 篇阅读」的节奏精确覆盖全部 312 条词汇，无重复无遗漏；阅读占比最高，因此每天必做',
      '自建题库（阅读 13 篇 / 选词填空 30 / 完形 3 篇 / 翻译 8 / 改错 6）与 16 讲语法，题面与答案分离',
      '每日任务自动生成并推送到邮箱，配套离线可用的单页作战台（双击即开，无需联网）',
    ],
    links: [],
  },
  {
    title: 'Daily Brief 个人知识库日报',
    tagline: '把 Obsidian 知识库接进自动化报告流水线，每天早间自动生成',
    metrics: [
      { value: '每日', label: '08:30 定时生成' },
      { value: '15', label: '个行情标的' },
      { value: '0', label: '个 API Key 依赖' },
    ],
    tech: ['Python', 'Obsidian', 'launchd', '公开行情接口', 'GitHub Search API'],
    contributions: [
      '自建免授权行情数据源，直连公开接口取 A 股 / 港股 / 美股指数与 ETF 报价；接口返回 GBK 编码，需显式解码否则中文全乱码',
      '计算 MA5/MA20/MA60 与近 5/20 日涨跌，据此给出可逐项验算的趋势判读——判据只用均线位置关系，不掺主观判断',
      '用 launchd 每天 08:30 定时生成，日志留存最近 60 份；修掉三类静默失败：桌面目录读取被系统拒绝、系统 Python 缺依赖导致空跑、BSD 版 xargs 不认 GNU 参数',
      '为「不编造」定边界：只写脚本从接口直接取到的数字；新闻摘要与研报观点没有可靠免费数据源，就不做',
    ],
    links: [],
  },
]

const EXPERIENCES = [
  {
    org: '北京汉坤律师事务所',
    role: '商事争议解决 · 实习生',
    period: '2026.05 — 2026.07',
    highlights: [
      '围绕证监会与富途证券行政处罚案，梳理境内外证券监管规则与同类执法、司法案例，完成检索 80 余次，归纳处罚认定的裁量因素',
      '独立完成证券行政执法当事人承诺制度研究报告，比较境内外承诺制度的适用条件与操作流程',
      '撰写法律意见、案件分析备忘等文书 20 余份，承担事实梳理、法规检索与论证段落起草',
    ],
  },
  {
    org: '北京德和衡律师事务所',
    role: '非诉 · 实习生',
    period: '2024.11 — 2025.07',
    highlights: [
      '深度参与 1 家军工企业 IPO 全流程，完成尽调访谈 15 场、问询回复 3 轮',
      '参与上市公司发债、PPN 及境内外 IPO 项目 2 单，熟悉申报节奏',
      '撰写法律意见书、尽调报告、律师函等 60 余份；整理三会及股权激励底稿，穿透关联方 400 余家',
      '针对证券监管、国企治理、信息披露等领域疑难问题出具研究报告 200 余次',
    ],
  },
]

const EDUCATION = [
  {
    school: '北京大学',
    degree: '北京大学 2027 届法律硕士（金融法方向）',
    period: '2025.09 — 至今',
    notes: [
      '获北京大学「闳材奖学金」，综测成绩前 30%',
      '课程：证券法专题 99、金融法 95、公司财务与法律 90、信托法 90、国际金融法 90',
    ],
  },
  {
    school: '北京大学',
    degree: '法学学士',
    period: '2021.09 — 2025.07',
    notes: [
      'GPA 排名前 30%',
      '获「实践公益奖」（校级三等奖学金）、国家励志奖学金',
      '通过保研推免考试，继续攻读法律硕士',
    ],
  },
]

const HONORS = [
  '法律职业资格证书（A 类）',
  '证券行业专业人员水平评价测试 · 已通过',
  '大学英语六级（CET-6）',
  '北京大学「闳材奖学金」',
  '国家励志奖学金',
  '北京大学「实践公益奖」',
  '年利达奖学金',
]

const CAMPUS = [
  '2024.11 — 2025.02 任法学院团委秘书处副秘书长，组织 4 次团校精品课程，策划 129 合唱比赛及君合、环球等红圈所参访',
  '2022 — 2026 三次担任北大河南、宁夏招生志愿者；参与「赤燕衔知」支教，赴内蒙古赤峰开展普法讲座 4 场，覆盖 500 余名中小学生',
  '2025.09 — 2025.12 任法学院民法案例研习课程助教，讲解案例并批改作业',
]

const SKILLS = {
  legal: ['证券法与金融监管', 'IPO 与非诉尽职调查', '法律检索与案例研究', '法律意见书与尽调报告撰写'],
  technical: [
    'Claude Code / Codex 多智能体编排',
    'React + TypeScript 前端开发',
    'Supabase（Auth / RLS / Postgres）',
    'Python 自动化与数据处理',
    'Web 抓取、定时任务与数据链路',
  ],
}

export const chapters = [
  { id: 'home', name: '序章', english: 'Prologue' },
  { id: 'work', name: 'AI 项目', english: 'Selected projects', items: PROJECTS },
  { id: 'experience', name: '法律实践', english: 'Legal practice', items: EXPERIENCES },
  { id: 'education', name: '教育与荣誉', english: 'Education', items: EDUCATION, honors: HONORS, campus: CAMPUS },
  { id: 'contact', name: '联系我', english: 'Correspondence', skills: SKILLS },
]
