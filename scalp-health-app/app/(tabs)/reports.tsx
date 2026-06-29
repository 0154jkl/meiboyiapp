import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { mockLatestReport, mockTrendData } from '../../constants/mockData';

export default function ReportsScreen() {
  const [selectedIndicator, setSelectedIndicator] = useState<string | null>(null);
  const report = mockLatestReport;

  const statusConfig = {
    normal: { color: Colors.scalp.good, bg: '#E8F5EE', icon: 'checkmark-circle', label: '正常' },
    attention: { color: Colors.warning, bg: '#FFF8E7', icon: 'warning', label: '注意' },
    abnormal: { color: Colors.scalp.poor, bg: '#FFF0EE', icon: 'alert-circle', label: '偏高' },
  };

  const getBarWidth = (value: number, normal: [number, number]) => {
    const max = normal[1] * 1.6;
    return Math.min((value / max) * 100, 100);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* 顶部标题 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 检测报告</Text>
        <TouchableOpacity style={styles.exportBtn}>
          <Ionicons name="share-outline" size={18} color={Colors.primary} />
          <Text style={styles.exportBtnText}>导出</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* 总评分卡 */}
        <LinearGradient colors={['#2A5B47', '#3D7D62']} style={styles.scoreBanner}>
          <View style={styles.scoreBannerContent}>
            <View>
              <Text style={styles.scoreBannerDate}>2025年04月19日</Text>
              <Text style={styles.scoreBannerLabel}>本次综合评分</Text>
              <Text style={styles.scoreBannerScore}>{report.overallScore}</Text>
              <Text style={styles.scoreBannerGrade}>良好</Text>
            </View>
            <View style={styles.scoreBannerRight}>
              {/* 简单雷达图（用方块模拟） */}
              <View style={styles.radarMock}>
                {['油脂', '密度', '头屑', '炎症', '水分', '发丝'].map((label, i) => (
                  <View key={label} style={styles.radarItem}>
                    <View
                      style={[
                        styles.radarBar,
                        {
                          height: [35, 82, 18, 5, 62, 71][i] * 0.5,
                          backgroundColor: [35, 82, 18, 5, 62, 71][i] > 50
                            ? Colors.primaryLight
                            : Colors.accent,
                        },
                      ]}
                    />
                    <Text style={styles.radarLabel}>{label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
          {/* 同龄对比 */}
          <View style={styles.peerBanner}>
            <Ionicons name="people-outline" size={13} color="rgba(255,255,255,0.7)" />
            <Text style={styles.peerBannerText}>超过同龄 72% 用户 · 较上次 ▲ +4分</Text>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* AI 分析摘要 */}
          <View style={[styles.card, { backgroundColor: Colors.primarySoft, borderWidth: 1, borderColor: Colors.border }]}>
            <View style={styles.aiRow}>
              <Text style={{ fontSize: 20 }}>🤖</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.aiTitle}>AI 分析摘要</Text>
                <Text style={styles.aiText}>{report.aiSummary}</Text>
              </View>
            </View>
          </View>

          {/* 各指标详情 */}
          <Text style={styles.sectionTitle}>🔬 各项指标详情</Text>
          {report.indicators.map((ind) => {
            const cfg = statusConfig[ind.status];
            const isSelected = selectedIndicator === ind.key;
            const barW = getBarWidth(ind.value, ind.normalRange);
            return (
              <TouchableOpacity
                key={ind.key}
                style={[styles.card, { marginBottom: Spacing.sm }]}
                onPress={() => setSelectedIndicator(isSelected ? null : ind.key)}
                activeOpacity={0.8}
              >
                <View style={styles.indicatorHeader}>
                  <View style={styles.indicatorLeft}>
                    <View style={[styles.indicatorStatusDot, { backgroundColor: cfg.color }]} />
                    <Text style={styles.indicatorLabel}>{ind.label}</Text>
                    <View style={[styles.indicatorStatusTag, { backgroundColor: cfg.bg }]}>
                      <Text style={[styles.indicatorStatusText, { color: cfg.color }]}>
                        {cfg.label}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.indicatorRight}>
                    <Text style={[styles.indicatorValue, { color: cfg.color }]}>
                      {ind.value}<Text style={styles.indicatorUnit}>{ind.unit}</Text>
                    </Text>
                    <Ionicons
                      name={isSelected ? 'chevron-up' : 'chevron-down'}
                      size={14}
                      color={Colors.textTertiary}
                    />
                  </View>
                </View>

                {/* 可视化进度条 */}
                <View style={styles.indicatorBarBg}>
                  <View style={[styles.indicatorBarNormal, {
                    left: `${(ind.normalRange[0] / (ind.normalRange[1] * 1.6)) * 100}%`,
                    width: `${((ind.normalRange[1] - ind.normalRange[0]) / (ind.normalRange[1] * 1.6)) * 100}%`,
                  }]} />
                  <View style={[styles.indicatorBarFill, {
                    width: `${barW}%`,
                    backgroundColor: cfg.color,
                  }]} />
                </View>
                <View style={styles.indicatorRange}>
                  <Text style={styles.indicatorRangeText}>
                    正常范围: {ind.normalRange[0]}-{ind.normalRange[1]}{ind.unit}
                  </Text>
                </View>

                {/* 展开详情 */}
                {isSelected && (
                  <View style={styles.indicatorDetail}>
                    <Text style={styles.indicatorDetailText}>{ind.description}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}

          {/* 检测图像 */}
          <Text style={styles.sectionTitle}>📷 检测图像</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: Spacing.sm, paddingBottom: 4 }}
          >
            {report.images.map((img, i) => (
              <View key={i} style={styles.imageCard}>
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="image-outline" size={32} color={Colors.textTertiary} />
                </View>
                <Text style={styles.imageZone}>{img.zone}</Text>
              </View>
            ))}
          </ScrollView>

          {/* 历史趋势 */}
          <Text style={[styles.sectionTitle, { marginTop: Spacing.base }]}>📈 历史记录</Text>
          {mockTrendData.slice().reverse().map((item, i) => (
            <View key={i} style={[styles.historyRow, i === 0 && styles.historyRowHighlight]}>
              <View>
                <Text style={[styles.historyDate, i === 0 && { color: Colors.primary }]}>
                  {item.date} {i === 0 ? '（最新）' : ''}
                </Text>
                <Text style={styles.historyWeek}>{item.week}</Text>
              </View>
              <View style={styles.historyScoreArea}>
                <View style={[styles.historyScoreBar, {
                  width: item.score * 1.2,
                  backgroundColor: item.score >= 70 ? Colors.success : item.score >= 55 ? Colors.warning : Colors.scalp.poor,
                }]} />
                <Text style={styles.historyScore}>{item.score}分</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, color: Colors.text },
  exportBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  exportBtnText: { fontSize: Typography.sizes.sm, color: Colors.primary, fontWeight: '600' },
  scoreBanner: { padding: Spacing.base, paddingBottom: Spacing.sm },
  scoreBannerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  scoreBannerDate: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginBottom: 2 },
  scoreBannerLabel: { fontSize: Typography.sizes.sm, color: 'rgba(255,255,255,0.75)' },
  scoreBannerScore: { fontSize: Typography.sizes['4xl'], fontWeight: Typography.weights.heavy, color: '#fff' },
  scoreBannerGrade: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.semibold, color: Colors.scalp.good },
  scoreBannerRight: { alignItems: 'center' },
  radarMock: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 70 },
  radarItem: { alignItems: 'center', gap: 3 },
  radarBar: { width: 14, borderRadius: 3 },
  radarLabel: { fontSize: 8, color: 'rgba(255,255,255,0.6)' },
  peerBanner: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.15)', marginTop: Spacing.sm },
  peerBannerText: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  content: { paddingHorizontal: Spacing.base, paddingTop: Spacing.base },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, ...Shadows.sm, marginBottom: Spacing.sm },
  aiRow: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start' },
  aiTitle: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.primary, marginBottom: 4 },
  aiText: { fontSize: Typography.sizes.sm, color: Colors.textSecondary, lineHeight: 20 },
  sectionTitle: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.bold, color: Colors.text, marginBottom: Spacing.sm, marginTop: Spacing.sm },
  indicatorHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  indicatorLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1 },
  indicatorStatusDot: { width: 8, height: 8, borderRadius: 4 },
  indicatorLabel: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.semibold, color: Colors.text, flex: 1 },
  indicatorStatusTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.full },
  indicatorStatusText: { fontSize: 10, fontWeight: Typography.weights.bold },
  indicatorRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  indicatorValue: { fontSize: Typography.sizes.lg, fontWeight: Typography.weights.heavy },
  indicatorUnit: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.regular },
  indicatorBarBg: { height: 6, backgroundColor: Colors.borderLight, borderRadius: 3, overflow: 'hidden', position: 'relative' },
  indicatorBarNormal: { position: 'absolute', top: 0, height: '100%', backgroundColor: 'rgba(76, 175, 130, 0.2)', borderRadius: 3 },
  indicatorBarFill: { height: '100%', borderRadius: 3 },
  indicatorRange: { marginTop: 4 },
  indicatorRangeText: { fontSize: 10, color: Colors.textTertiary },
  indicatorDetail: { marginTop: Spacing.sm, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.borderLight },
  indicatorDetailText: { fontSize: Typography.sizes.sm, color: Colors.textSecondary, lineHeight: 20 },
  imageCard: { width: 120, alignItems: 'center' },
  imagePlaceholder: { width: 120, height: 90, backgroundColor: Colors.surfaceGray, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  imageZone: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  historyRowHighlight: { backgroundColor: Colors.primarySoft, borderRadius: Radius.sm, paddingHorizontal: Spacing.sm, marginHorizontal: -Spacing.sm },
  historyDate: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold, color: Colors.text },
  historyWeek: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  historyScoreArea: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  historyScoreBar: { height: 6, borderRadius: 3 },
  historyScore: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.text, width: 36, textAlign: 'right' },
});
