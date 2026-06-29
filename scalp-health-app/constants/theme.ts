// 头皮健康管理APP - 设计主题系统
// 基于产品服务系统理论，采用家居化设计语言

export const Colors = {
  // 主色调：自然清新绿
  primary: '#3D7D62',
  primaryLight: '#5AA882',
  primaryDark: '#2A5B47',
  primarySoft: '#E8F4F0',

  // 辅助色：温暖米白
  secondary: '#F5ECD7',
  secondaryDark: '#E8D5B0',

  // 强调色：活力橙（用于CTA与进度）
  accent: '#F4845F',
  accentLight: '#FAB99E',

  // 状态色
  success: '#4CAF82',
  warning: '#F5A623',
  error: '#E05C5C',
  info: '#5B9BD5',

  // 中性色
  text: '#1A2B2B',
  textSecondary: '#5C7070',
  textTertiary: '#9AB0B0',
  border: '#D8E8E5',
  borderLight: '#EEF5F3',
  background: '#F7FAFA',
  surface: '#FFFFFF',
  surfaceGray: '#F2F6F5',

  // 头皮状态色（检测报告用）
  scalp: {
    excellent: '#4CAF82',
    good: '#8BC34A',
    fair: '#FFC107',
    poor: '#FF7043',
    critical: '#E53935',
  },

  // 渐变
  gradients: {
    primary: ['#3D7D62', '#5AA882'],
    warm: ['#F5ECD7', '#FDF8F0'],
    accent: ['#F4845F', '#F5A623'],
    dark: ['#1A2B2B', '#2A5B47'],
  },
};

export const Typography = {
  // 字体大小
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 19,
    xl: 22,
    '2xl': 26,
    '3xl': 32,
    '4xl': 40,
  },
  // 字重
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
  },
  // 行高
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 999,
};

export const Shadows = {
  sm: {
    shadowColor: '#1A2B2B',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#1A2B2B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#1A2B2B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
};
