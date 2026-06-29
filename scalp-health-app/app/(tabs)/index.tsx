import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Colors,
  Typography,
  Spacing,
  Radius,
  Shadows,
} from '../../constants/theme';
import {
  mockUser,
  mockLatestReport,
  mockTrendData,
  mockCareProgress,
  mockKnowledgeArticles,
  peerComparison,
} from '../../constants/mockData';

const { width } = Dimensions.get('window');

// 评分环形组件
function ScoreRing({
  score,
  size = 120,
}: {
  score: number;
  size?: number;
}) {
  const getGradeInfo = (s: number) => {
    if (s >= 85) return { label: '优秀', color: Colors.scalp.excellent };
    if (s >= 70) return { label: '良好', color: Colors.scalp.good };
    if (s >= 55) return { label: '一般', color: Colors.scalp.fair };
    if (s >= 40) return { label: '较差', color: Colors.scalp.poor };
    return { label: '需关注', color: Colors.scalp.critical };
  };
  const { label, color } = getGradeInfo(score);
  return (
    <View style={[styles.scoreRingContainer, { width: size, height: size }]}>
      <View style={[styles.scoreRingOuter, { borderColor: color }]}>
        <View style={styles.scoreRingInner}>
          <Text style={[styles.scoreNumber, { color }]}>{score}</Text>
          <Text style={styles.scoreUnit}>分</Text>
          <Text style={[styles.scoreGrade, { color }]}>{label}</Text>
        </View>
      </View>
    </View>
  );
}

// 简单折线趋势图（纯RN实现，无外部图表库）
function TrendChart() {
  const data = mockTrendData;
  const maxScore = 100;
  const chartH = 80;
  const chartW = width - Spacing.base * 2 - Spacing.xl * 2;
  const pts = data.map((d, i) => ({
    x: (i / (data.length - 1)) * chartW,
    y: chartH - (d.score / maxScore) * chartH,
    score: d.score,
    week: d.week,
  }));

  return (
    <View style={styles.trendChart}>
      {/* Y轴参考线 */}
      {[60, 75, 90].map((v) => (
        <View
          key={v}
          style={[
            styles.trendGridLine,
            { bottom: (v / maxScore) * chartH - 1 },
          ]}
        />
      ))}
      {/* 数据点 */}
      {pts.map((p, i) => (
        <View key={i} style={{ position: 'absolute', left: p.x - 4, bottom: chartH - p.y - 4 }}>
          <View
            style={[
              styles.trendDot,
              i === pts.length - 1 && styles.trendDotActive,
            ]}
          />
          {i === pts.length - 1 && (
            <Text style={styles.trendDotLabel}>{p.score}</Text>
          )}
        </View>
      ))}
      {/* X轴标签 */}
      <View style={[styles.trendXLabels, { top: chartH + 6 }]}>
        {data.map((d, i) =>
          i % 2 === 0 ? (
            <Text key={i} style={styles.trendXLabel}>
              {d.week.replace('第', '').replace('周', 'W')}
            </Text>
          ) : null
        )}
      </View>
    </View>
  );
}

// 指标卡片
function IndicatorBadge({
  label,
  status,
}: {
  label: string;
  status: 'normal' | 'attention' | 'abnormal';
}) {
  const colorMap = {
    normal: { bg: '#E8F5EE', text: Colors.scalp.good },
    attention: { bg: '#FFF8E7', text: Colors.warning },
    abnormal: { bg: '#FFF0EE', text: Colors.scalp.poor },
  };
  const iconMap = {
    normal: 'checkmark-circle',
    attention: 'warning',
    abnormal: 'alert-circle',
  };
  const c = colorMap[status];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Ionicons name={iconMap[status] as any} size={12} color={c.text} />
      <Text style={[styles.badgeText, { color: c.text }]}>{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const report = mockLatestReport;
  const abnormalCount = report.indicators.filter((i) => i.status === 'abnormal').length;
  const attentionCount = report.indicators.filter((i) => i.status === 'attention').length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* ── 顶部问候 Header ── */}
        <LinearGradient
          colors={['#2A5B47', '#3D7D62']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>早安，{mockUser.name} 👋</Text>
              <Text style={styles.subGreeting}>今天是保持检测习惯的第 {mockUser.streak} 天</Text>
            </View>
            <TouchableOpacity style={styles.notifBtn}>
              <Ionicons name="notifications-outline" size={22} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* 健康评分卡 */}
          <View style={styles.scoreCard}>
            <View style={styles.scoreLeft}>
              <ScoreRing score={report.overallScore} size={110} />
              <Text style={styles.scoreDate}>上次检测 04/19</Text>
            </View>
            <View style={styles.scoreRight}>
              <Text style={styles.scoreTitle}>头皮健康评分</Text>
              {/* 同龄人对比（助推-社会证明） */}
              <View style={styles.peerRow}>
                <Ionicons name="people-outline" size={14} color="rgba(255,255,255,0.7)" />
                <Text style={styles.peerText}>
                  超过同龄 {peerComparison.percentile}% 的人
                </Text>
              </View>
              <View style={styles.scoreDelta}>
                <Ionicons name="trending-up" size={16} color={Colors.accentLight} />
                <Text style={styles.scoreDeltaText}>较上次 +4分</Text>
              </View>
              {/* 异常指标摘要 */}
              <View style={{ marginTop: Spacing.sm, gap: 4 }}>
                {abnormalCount > 0 && (
                  <View style={styles.alertRow}>
                    <Ionicons name="alert-circle" size={13} color={Colors.scalp.poor} />
                    <Text style={styles.alertText}>{abnormalCount} 项需关注</Text>
                  </View>
                )}
                {attentionCount > 0 && (
                  <View style={styles.alertRow}>
                    <Ionicons name="warning-outline" size={13} color={Colors.warning} />
                    <Text style={styles.alertWarnText}>{attentionCount} 项略偏高</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* ── 快捷操作区 ── */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.detectBtn}
            onPress={() => router.push('/detect')}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[Colors.accent, '#F5A623']}
              style={styles.detectBtnGrad}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="scan" size={20} color="#fff" />
              <Text style={styles.detectBtnText}>开始检测</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.reportBtn}
            onPress={() => router.push('/reports')}
            activeOpacity={0.85}
          >
            <Ionicons name="document-text-outline" size={20} color={Colors.primary} />
            <Text style={styles.reportBtnText}>查看报告</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          {/* ── 趋势图模块 ── */}
          <View style={[styles.card, { marginBottom: Spacing.base }]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>📈 近8周健康趋势</Text>
              <TouchableOpacity>
                <Text style={styles.cardMore}>详情</Text>
              </TouchableOpacity>
            </View>
            <View style={{ height: 110, marginTop: Spacing.sm }}>
              <TrendChart />
            </View>
            {/* 趋势描述 */}
            <View style={styles.trendDesc}>
              <Ionicons name="trending-up" size={14} color={Colors.success} />
              <Text style={styles.trendDescText}>
                8周内评分从 58 → 78，提升了 20 分 🎉
              </Text>
            </View>
          </View>

          {/* ── 当前护理计划进度（助推-反馈） ── */}
          <View style={[styles.card, { marginBottom: Spacing.base }]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>🎯 {mockCareProgress.goal}</Text>
              <Text style={[styles.cardBadge, { color: Colors.success }]}>已完成</Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${(mockCareProgress.currentDay / mockCareProgress.totalDays) * 100}%`,
                  },
                ]}
              />
            </View>
            <Text style={styles.progressLabel}>
              第 {mockCareProgress.currentDay} / {mockCareProgress.totalDays} 天 · 评分提升
              {mockCareProgress.currentScore - mockCareProgress.initialScore}分
            </Text>
            <View style={styles.milestoneRow}>
              {mockCareProgress.milestones.map((m, i) => (
                <View key={i} style={styles.milestone}>
                  <View
                    style={[
                      styles.milestoneDot,
                      { backgroundColor: m.achieved ? Colors.success : Colors.border },
                    ]}
                  >
                    {m.achieved && (
                      <Ionicons name="checkmark" size={9} color="#fff" />
                    )}
                  </View>
                  <Text style={styles.milestoneLabel}>{m.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── 指标状态一览（助推-理解权衡） ── */}
          <View style={[styles.card, { marginBottom: Spacing.base }]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>🔬 指标状态</Text>
              <TouchableOpacity onPress={() => router.push('/reports')}>
                <Text style={styles.cardMore}>完整报告</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.indicatorGrid}>
              {report.indicators.map((ind) => (
                <IndicatorBadge key={ind.key} label={ind.label} status={ind.status} />
              ))}
            </View>
          </View>

          {/* ── AI 建议（助推-动机） ── */}
          <View style={[styles.card, { marginBottom: Spacing.base, backgroundColor: Colors.primarySoft, borderWidth: 1, borderColor: Colors.border }]}>
            <View style={styles.aiRow}>
              <View style={styles.aiIcon}>
                <Text style={{ fontSize: 18 }}>🤖</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.aiTitle}>AI 健康助手</Text>
                <Text style={styles.aiText}>{report.aiSummary}</Text>
              </View>
            </View>
          </View>

          {/* ── 知识库（助推-认知提升） ── */}
          <Text style={styles.sectionTitle}>📚 头皮健康知识</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: Spacing.sm, paddingRight: Spacing.base }}
          >
            {mockKnowledgeArticles.map((article) => (
              <TouchableOpacity key={article.id} style={styles.articleCard} activeOpacity={0.8}>
                <Text style={styles.articleEmoji}>{article.coverEmoji}</Text>
                <Text style={styles.articleCategory}>{article.category}</Text>
                <Text style={styles.articleTitle}>{article.title}</Text>
                <Text style={styles.articleReadTime}>{article.readTime} 分钟阅读</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* ── 下次检测提醒（助推-默认选项） ── */}
          <View style={[styles.card, { marginTop: Spacing.base, flexDirection: 'row', alignItems: 'center', gap: Spacing.md }]}>
            <View style={styles.reminderIcon}>
              <Ionicons name="alarm-outline" size={20} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.reminderTitle}>下次检测提醒</Text>
              <Text style={styles.reminderDesc}>已为你设置每7天定期检测提醒</Text>
            </View>
            <TouchableOpacity style={styles.reminderBtn}>
              <Text style={styles.reminderBtnText}>修改</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },

  // Header
  header: {
    paddingTop: Spacing.base,
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
  },
  greeting: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    color: '#fff',
  },
  subGreeting: {
    fontSize: Typography.sizes.sm,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  notifBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Score Card
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  scoreLeft: { alignItems: 'center' },
  scoreRight: { flex: 1 },
  scoreRingContainer: { alignItems: 'center', justifyContent: 'center' },
  scoreRingOuter: {
    width: '100%',
    height: '100%',
    borderRadius: Radius.full,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  scoreRingInner: { alignItems: 'center' },
  scoreNumber: { fontSize: Typography.sizes['3xl'], fontWeight: Typography.weights.heavy },
  scoreUnit: { fontSize: Typography.sizes.sm, color: 'rgba(255,255,255,0.6)', marginTop: -4 },
  scoreGrade: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold, marginTop: 2 },
  scoreDate: { fontSize: 10, color: 'rgba(255,255,255,0.5)', marginTop: 4 },
  scoreTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    color: '#fff',
    marginBottom: 4,
  },
  peerRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  peerText: { fontSize: Typography.sizes.sm, color: 'rgba(255,255,255,0.7)' },
  scoreDelta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  scoreDeltaText: { fontSize: Typography.sizes.sm, color: Colors.accentLight, fontWeight: Typography.weights.semibold },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  alertText: { fontSize: 12, color: Colors.scalp.poor },
  alertWarnText: { fontSize: 12, color: Colors.warning },

  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginTop: Spacing.base,
  },
  detectBtn: { flex: 2, borderRadius: Radius.lg, overflow: 'hidden', ...Shadows.md },
  detectBtnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  detectBtnText: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: '#fff' },
  reportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  reportBtnText: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.semibold, color: Colors.primary },

  // Section
  section: { paddingHorizontal: Spacing.base, marginTop: Spacing.base },
  sectionTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.bold,
    color: Colors.text,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },

  // Card
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  cardTitle: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.semibold, color: Colors.text },
  cardMore: { fontSize: Typography.sizes.sm, color: Colors.primary, fontWeight: Typography.weights.medium },
  cardBadge: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold },

  // Trend Chart
  trendChart: {
    flex: 1,
    position: 'relative',
    marginHorizontal: Spacing.sm,
  },
  trendGridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.borderLight,
  },
  trendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primaryLight,
  },
  trendDotActive: {
    backgroundColor: Colors.accent,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  trendDotLabel: {
    position: 'absolute',
    top: -18,
    left: -8,
    fontSize: 10,
    color: Colors.accent,
    fontWeight: Typography.weights.bold,
  },
  trendXLabels: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between' },
  trendXLabel: { fontSize: 9, color: Colors.textTertiary },
  trendDesc: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.lg,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  trendDescText: { fontSize: Typography.sizes.sm, color: Colors.success, fontWeight: Typography.weights.medium },

  // Progress
  progressBar: {
    height: 8,
    backgroundColor: Colors.borderLight,
    borderRadius: Radius.full,
    marginVertical: Spacing.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: Radius.full,
  },
  progressLabel: { fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  milestoneRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  milestone: { alignItems: 'center', gap: 3 },
  milestoneDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneLabel: { fontSize: 9, color: Colors.textSecondary, textAlign: 'center', maxWidth: 60 },

  // Indicator badges
  indicatorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: 4 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  badgeText: { fontSize: 11, fontWeight: Typography.weights.medium },

  // AI
  aiRow: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start' },
  aiIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  aiTitle: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.primary, marginBottom: 4 },
  aiText: { fontSize: Typography.sizes.sm, color: Colors.textSecondary, lineHeight: 20 },

  // Article cards
  articleCard: {
    width: 140,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  articleEmoji: { fontSize: 28, marginBottom: 6 },
  articleCategory: { fontSize: 10, color: Colors.primary, fontWeight: Typography.weights.semibold, marginBottom: 4 },
  articleTitle: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold, color: Colors.text, lineHeight: 18 },
  articleReadTime: { fontSize: 10, color: Colors.textTertiary, marginTop: 4 },

  // Reminder
  reminderIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderTitle: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.semibold, color: Colors.text },
  reminderDesc: { fontSize: Typography.sizes.sm, color: Colors.textSecondary, marginTop: 2 },
  reminderBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reminderBtnText: { fontSize: Typography.sizes.sm, color: Colors.primary, fontWeight: Typography.weights.medium },
});
