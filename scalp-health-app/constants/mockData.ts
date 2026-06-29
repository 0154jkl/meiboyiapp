// 头皮健康管理APP - Mock数据层
// 模拟真实检测数据，支持完整功能演示

export interface ScalpReport {
  id: string;
  date: string;
  overallScore: number;
  grade: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  indicators: ScalpIndicator[];
  images: { zone: string; url: string }[];
  recommendations: Recommendation[];
  aiSummary: string;
}

export interface ScalpIndicator {
  key: string;
  label: string;
  value: number;
  unit: string;
  normalRange: [number, number];
  status: 'normal' | 'attention' | 'abnormal';
  description: string;
}

export interface Recommendation {
  id: string;
  type: 'immediate' | 'routine' | 'professional';
  title: string;
  description: string;
  products?: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  scalpType: '油性' | '干性' | '混合性' | '敏感性';
  mainConcerns: string[];
  checkFrequency: number; // days
  streak: number; // consecutive check days
  totalChecks: number;
}

// 用户画像数据（对应论文中的三类用户：护发预防型/问题改善型/形象管理型）
export const mockUser: UserProfile = {
  id: 'u001',
  name: '李明',
  age: 32,
  scalpType: '油性',
  mainConcerns: ['出油过多', '轻微脱发', '头屑'],
  checkFrequency: 7,
  streak: 5,
  totalChecks: 23,
};

// 近8周检测记录（用于趋势图）
export const mockTrendData = [
  { week: '第1周', score: 58, date: '2025-03-01' },
  { week: '第2周', score: 61, date: '2025-03-08' },
  { week: '第3周', score: 59, date: '2025-03-15' },
  { week: '第4周', score: 65, date: '2025-03-22' },
  { week: '第5周', score: 68, date: '2025-03-29' },
  { week: '第6周', score: 72, date: '2025-04-05' },
  { week: '第7周', score: 74, date: '2025-04-12' },
  { week: '第8周', score: 78, date: '2025-04-19' },
];

// 最新检测报告
export const mockLatestReport: ScalpReport = {
  id: 'r023',
  date: '2025-04-19',
  overallScore: 78,
  grade: 'good',
  indicators: [
    {
      key: 'sebum',
      label: '油脂覆盖率',
      value: 35,
      unit: '%',
      normalRange: [10, 25],
      status: 'abnormal',
      description: '毛囊油脂覆盖率偏高，建议使用控油洗发产品',
    },
    {
      key: 'follicle_density',
      label: '毛囊密度',
      value: 82,
      unit: '个/cm²',
      normalRange: [70, 100],
      status: 'normal',
      description: '毛囊密度处于正常范围，头发生长健康',
    },
    {
      key: 'dandruff',
      label: '头皮屑指数',
      value: 18,
      unit: '%',
      normalRange: [0, 15],
      status: 'attention',
      description: '发现轻微头皮屑症状，建议配合去屑产品',
    },
    {
      key: 'inflammation',
      label: '炎症指数',
      value: 5,
      unit: '%',
      normalRange: [0, 10],
      status: 'normal',
      description: '头皮无明显炎症，状态良好',
    },
    {
      key: 'moisture',
      label: '头皮水分',
      value: 62,
      unit: '%',
      normalRange: [55, 75],
      status: 'normal',
      description: '水分含量适中，保湿状态良好',
    },
    {
      key: 'hair_thickness',
      label: '发丝粗细均匀度',
      value: 71,
      unit: '%',
      normalRange: [75, 100],
      status: 'attention',
      description: '部分发丝有细化迹象，建议加强营养摄入',
    },
  ],
  images: [
    { zone: '头顶区', url: 'https://picsum.photos/200/200?random=1' },
    { zone: '前额区', url: 'https://picsum.photos/200/200?random=2' },
    { zone: '鬓角区', url: 'https://picsum.photos/200/200?random=3' },
  ],
  recommendations: [
    {
      id: 'rec1',
      type: 'immediate',
      title: '立即使用控油洗发水',
      description: '油脂覆盖率35%超出正常范围，建议本周内更换含水杨酸成分的控油洗发水',
      products: ['水杨酸控油洗发水', '清爽去屑双效洗发露'],
    },
    {
      id: 'rec2',
      type: 'routine',
      title: '调整洗发频率',
      description: '建议每1-2天洗发一次，避免油脂积累导致毛囊堵塞',
    },
    {
      id: 'rec3',
      type: 'routine',
      title: '增加头皮按摩',
      description: '每日睡前进行3-5分钟头皮按摩，促进血液循环，改善毛囊活力',
    },
    {
      id: 'rec4',
      type: 'professional',
      title: '建议专业咨询',
      description: '发丝细化迹象持续超过4周，建议预约皮肤科或毛发专科医生进行专业评估',
    },
  ],
  aiSummary:
    '根据本次检测，您的头皮整体评分78分（良好）。主要关注点是油脂分泌偏旺盛及轻度头皮屑，这与您的油性头皮类型相符。好消息是：与上周相比，头皮状态提升了4分，说明您近期的护理习惯正在起效！坚持目前的护理计划，预计4周后可见到明显改善。',
};

// 护理方案进度
export const mockCareProgress = {
  goal: '30天控油计划',
  startDate: '2025-03-20',
  targetDate: '2025-04-19',
  currentDay: 30,
  totalDays: 30,
  initialScore: 58,
  currentScore: 78,
  milestones: [
    { day: 7, score: 61, achieved: true, label: '第1周打卡' },
    { day: 14, score: 65, achieved: true, label: '第2周进步' },
    { day: 21, score: 72, achieved: true, label: '第3周突破' },
    { day: 30, score: 78, achieved: true, label: '计划达成✓' },
  ],
};

// 知识库文章
export const mockKnowledgeArticles = [
  {
    id: 'k1',
    title: '为什么你的头皮总是出油？',
    category: '头皮知识',
    readTime: 3,
    coverEmoji: '🔬',
    summary: '了解头皮皮脂腺的工作原理，从根本上解决出油问题',
  },
  {
    id: 'k2',
    title: '正确洗发的5个步骤',
    category: '护理技巧',
    readTime: 2,
    coverEmoji: '💧',
    summary: '错误的洗发方式可能加重头皮问题，掌握科学护理方法',
  },
  {
    id: 'k3',
    title: '头皮屑的真正成因',
    category: '问题解析',
    readTime: 4,
    coverEmoji: '❄️',
    summary: '头皮屑不只是清洁问题，深入了解背后的皮肤科学',
  },
  {
    id: 'k4',
    title: '饮食如何影响头皮健康',
    category: '生活习惯',
    readTime: 3,
    coverEmoji: '🥗',
    summary: '从营养学角度改善头皮状态，从内部滋养头皮',
  },
];

// 检测引导步骤（助推理论-默认流程）
export const detectionSteps = [
  {
    step: 1,
    zone: '头顶区',
    icon: '⬆️',
    instruction: '将检测仪垂直贴紧头顶中心区域，保持2-3cm距离',
    tip: '确保灯光充足，分开头发露出头皮',
    duration: 3,
  },
  {
    step: 2,
    zone: '前额发际线',
    icon: '👆',
    instruction: '沿发际线从左到右缓慢移动，重点检测出油区域',
    tip: '此区域最易出油，请放慢移动速度',
    duration: 3,
  },
  {
    step: 3,
    zone: '鬓角区域',
    icon: '↔️',
    instruction: '检测两侧鬓角，这是脱发最易发现的区域',
    tip: '若发现发际线后退，记得拍摄对比照',
    duration: 3,
  },
];

// 同龄人对比数据（助推理论-社会证明）
export const peerComparison = {
  ageGroup: '30-35岁',
  gender: '男性',
  averageScore: 71,
  userScore: 78,
  percentile: 72, // 超过72%同龄人
  topPercentScore: 88,
};
