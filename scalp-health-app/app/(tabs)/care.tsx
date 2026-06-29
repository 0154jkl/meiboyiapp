import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { mockCareProgress, mockLatestReport, mockKnowledgeArticles } from '../../constants/mockData';

const carePlans = [
  {
    id: 'plan1', active: true, title: '30天控油养护计划', tag: '进行中',
    tagColor: Colors.success, progress: 100, days: 30, currentDay: 30,
    desc: '针对油脂分泌过旺，系统性控油养护方案',
    items: ['每日使用控油洗发水', '每周深层清洁1次', '每3天检测油脂变化', '配合头皮按摩'],
  },
  {
    id: 'plan2', active: false, title: '60天防脱强韧计划', tag: '推荐',
    tagColor: Colors.accent, progress: 0, days: 60, currentDay: 0,
    desc: '针对发丝细化和轻微脱发，系统性强韧方案',
    items: ['每日头皮按摩5分钟', '补充营养素（生物素/锌）', '每周检测毛囊密度', '调整洗发温度'],
  },
];

const expertConsultations = [
  { id: 'e1', name: '张医生', title: '皮肤科主任医师', hospital: '协和医院', rating: 4.9, tags: ['脱发', '头皮炎'], emoji: '👨‍⚕️', available: true },
  { id: 'e2', name: '李顾问', title: '高级美发顾问', hospital: '瑞颜养发馆', rating: 4.8, tags: ['油性', '头皮屑'], emoji: '💆', available: false },
];

export default function CareScreen() {
  const [activePlan, setActivePlan] = useState('plan1');
  const report = mockLatestReport;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🌿 护理方案</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* 个性化方案推荐（助推-S 结构化选择） */}
        <LinearGradient colors={['#2A5B47', '#3D7D62']} style={styles.heroBanner}>
          <Text style={styles.heroTitle}>个性化护理方案</Text>
          <Text style={styles.heroSub}>基于您的检测结果，AI已为您定制以下护理计划</Text>
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNum}>2</Text>
              <Text style={styles.heroStatLabel}>可用方案</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNum}>78</Text>
              <Text style={styles.heroStatLabel}>当前评分</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNum}>+20</Text>
              <Text style={styles.heroStatLabel}>本月提升</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* 护理计划卡片 */}
          <Text style={styles.sectionTitle}>📋 我的护理计划</Text>
          {carePlans.map((plan) => (
            <TouchableOpacity
              key={plan.id}
              style={[styles.planCard, activePlan === plan.id && styles.planCardActive]}
              onPress={() => setActivePlan(plan.id)}
              activeOpacity={0.8}
            >
              <View style={styles.planHeader}>
                <View style={{ flex: 1 }}>
                  <View style={styles.planTitleRow}>
                    <Text style={styles.planTitle}>{plan.title}</Text>
                    <View style={[styles.planTag, { backgroundColor: plan.tagColor + '20' }]}>
                      <Text style={[styles.planTagText, { color: plan.tagColor }]}>{plan.tag}</Text>
                    </View>
                  </View>
                  <Text style={styles.planDesc}>{plan.desc}</Text>
                </View>
              </View>

              {/* 进度 */}
              {plan.active && (
                <>
                  <View style={styles.planProgressBar}>
                    <View style={[styles.planProgressFill, { width: `${plan.progress}%` }]} />
                  </View>
                  <Text style={styles.planProgressText}>
                    {plan.currentDay} / {plan.days} 天完成 · 评分 +{mockCareProgress.currentScore - mockCareProgress.initialScore}分
                  </Text>
                </>
              )}

              {/* 计划项目列表（展开态） */}
              {activePlan === plan.id && (
                <View style={styles.planItems}>
                  {plan.items.map((item, i) => (
                    <View key={i} style={styles.planItem}>
                      <View style={[styles.planItemDot, { backgroundColor: plan.active ? Colors.success : Colors.border }]}>
                        {plan.active && <Ionicons name="checkmark" size={9} color="#fff" />}
                      </View>
                      <Text style={styles.planItemText}>{item}</Text>
                    </View>
                  ))}
                  {!plan.active && (
                    <TouchableOpacity style={styles.startPlanBtn} activeOpacity={0.85}>
                      <LinearGradient
                        colors={[Colors.accent, '#F5A623']}
                        style={styles.startPlanBtnGrad}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={styles.startPlanBtnText}>开始此计划</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </TouchableOpacity>
          ))}

          {/* 推荐护理产品（基于检测结果，助推-U 理解权衡） */}
          <Text style={styles.sectionTitle}>🛒 推荐产品</Text>
          <Text style={styles.sectionSubtitle}>
            根据您的油性头皮及油脂偏高（35%）结果，AI推荐以下产品
          </Text>
          {report.recommendations
            .filter((r) => r.products)
            .map((rec) =>
              rec.products!.map((product) => (
                <View key={product} style={styles.productCard}>
                  <View style={styles.productEmoji}>
                    <Text style={{ fontSize: 28 }}>🧴</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.productName}>{product}</Text>
                    <Text style={styles.productReason}>{rec.title}</Text>
                    <View style={styles.productMatchRow}>
                      <Ionicons name="checkmark-circle" size={12} color={Colors.success} />
                      <Text style={styles.productMatchText}>与您的头皮状态高度匹配</Text>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.productBtn}>
                    <Text style={styles.productBtnText}>查看</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}

          {/* 专家咨询（助推-社会证明+动机） */}
          <Text style={[styles.sectionTitle, { marginTop: Spacing.sm }]}>👨‍⚕️ 专家咨询</Text>
          {expertConsultations.map((expert) => (
            <View key={expert.id} style={styles.expertCard}>
              <Text style={styles.expertEmoji}>{expert.emoji}</Text>
              <View style={{ flex: 1 }}>
                <View style={styles.expertNameRow}>
                  <Text style={styles.expertName}>{expert.name}</Text>
                  <Text style={styles.expertRating}>⭐ {expert.rating}</Text>
                </View>
                <Text style={styles.expertTitle}>{expert.title} · {expert.hospital}</Text>
                <View style={styles.expertTags}>
                  {expert.tags.map((tag) => (
                    <View key={tag} style={styles.expertTag}>
                      <Text style={styles.expertTagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <TouchableOpacity
                style={[styles.consultBtn, !expert.available && { opacity: 0.5 }]}
                disabled={!expert.available}
              >
                <Text style={styles.consultBtnText}>
                  {expert.available ? '预约' : '约满'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* 知识科普 */}
          <Text style={[styles.sectionTitle, { marginTop: Spacing.sm }]}>📚 护理知识</Text>
          {mockKnowledgeArticles.slice(0, 2).map((article) => (
            <TouchableOpacity key={article.id} style={styles.articleRow} activeOpacity={0.8}>
              <Text style={styles.articleRowEmoji}>{article.coverEmoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.articleRowTitle}>{article.title}</Text>
                <Text style={styles.articleRowMeta}>{article.category} · {article.readTime}分钟阅读</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, color: Colors.text },
  heroBanner: { padding: Spacing.base, paddingVertical: Spacing.xl },
  heroTitle: { fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold, color: '#fff' },
  heroSub: { fontSize: Typography.sizes.sm, color: 'rgba(255,255,255,0.75)', marginTop: 4, marginBottom: Spacing.base },
  heroStats: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: Radius.md, padding: Spacing.md },
  heroStat: { flex: 1, alignItems: 'center' },
  heroStatNum: { fontSize: Typography.sizes['2xl'], fontWeight: Typography.weights.heavy, color: '#fff' },
  heroStatLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  heroStatDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 4 },
  content: { paddingHorizontal: Spacing.base, paddingTop: Spacing.base },
  sectionTitle: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.bold, color: Colors.text, marginBottom: Spacing.sm },
  sectionSubtitle: { fontSize: Typography.sizes.sm, color: Colors.textSecondary, marginBottom: Spacing.sm, marginTop: -Spacing.xs },
  planCard: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, marginBottom: Spacing.sm, borderWidth: 1.5, borderColor: 'transparent', ...Shadows.sm },
  planCardActive: { borderColor: Colors.primary },
  planHeader: { marginBottom: Spacing.sm },
  planTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  planTitle: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.bold, color: Colors.text, flex: 1 },
  planTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, marginLeft: 8 },
  planTagText: { fontSize: 10, fontWeight: Typography.weights.bold },
  planDesc: { fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  planProgressBar: { height: 6, backgroundColor: Colors.borderLight, borderRadius: 3, overflow: 'hidden', marginVertical: 6 },
  planProgressFill: { height: '100%', backgroundColor: Colors.success, borderRadius: 3 },
  planProgressText: { fontSize: 11, color: Colors.textSecondary },
  planItems: { marginTop: Spacing.sm, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.borderLight, gap: 8 },
  planItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  planItemDot: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  planItemText: { fontSize: Typography.sizes.sm, color: Colors.text },
  startPlanBtn: { marginTop: 8, borderRadius: Radius.md, overflow: 'hidden' },
  startPlanBtnGrad: { paddingVertical: Spacing.sm, alignItems: 'center' },
  startPlanBtnText: { color: '#fff', fontWeight: Typography.weights.bold, fontSize: Typography.sizes.base },
  productCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.sm, ...Shadows.sm },
  productEmoji: { width: 48, height: 48, backgroundColor: Colors.surfaceGray, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  productName: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.semibold, color: Colors.text },
  productReason: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  productMatchRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 3 },
  productMatchText: { fontSize: 10, color: Colors.success },
  productBtn: { paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.primary },
  productBtnText: { fontSize: Typography.sizes.sm, color: Colors.primary, fontWeight: '600' },
  expertCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.sm, ...Shadows.sm },
  expertEmoji: { fontSize: 36 },
  expertNameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  expertName: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.bold, color: Colors.text },
  expertRating: { fontSize: Typography.sizes.sm, color: Colors.warning },
  expertTitle: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  expertTags: { flexDirection: 'row', gap: 4, marginTop: 4 },
  expertTag: { backgroundColor: Colors.primarySoft, paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.full },
  expertTagText: { fontSize: 9, color: Colors.primary, fontWeight: '600' },
  consultBtn: { paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: Colors.primarySoft },
  consultBtnText: { fontSize: Typography.sizes.sm, color: Colors.primary, fontWeight: '700' },
  articleRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md, ...Shadows.sm },
  articleRowEmoji: { fontSize: 24 },
  articleRowTitle: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.semibold, color: Colors.text },
  articleRowMeta: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
});
