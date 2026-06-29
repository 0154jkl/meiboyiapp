import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { detectionSteps, mockLatestReport } from '../../constants/mockData';

const { width } = Dimensions.get('window');

// 阶段枚举：检测前 / 检测中 / 检测后
type DetectionPhase = 'before' | 'during' | 'after';

// ── 检测前：认知提升导向 ──
function BeforeDetection({ onStart }: { onStart: () => void }) {
  const tips = [
    { icon: '💡', text: '检测前请清洗头发，自然晾干或吹干后再检测，结果更准确' },
    { icon: '💡', text: '在光线充足的室内进行检测，避免强光直射头皮' },
    { icon: '💡', text: '检测时分区操作，头顶→前额→鬓角，约5分钟完成' },
  ];

  const scalpTypes = [
    { label: '油性头皮', icon: '💧', color: '#5B9BD5' },
    { label: '干性头皮', icon: '🌵', color: '#F5A623' },
    { label: '混合性', icon: '🌿', color: '#4CAF82' },
    { label: '敏感性', icon: '🌸', color: '#E91E8C' },
  ];

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* 英雄区：动机激励（助推-N 动机） */}
      <LinearGradient colors={['#2A5B47', '#3D7D62']} style={styles.heroBanner}>
        <Text style={styles.heroEmoji}>🔬</Text>
        <Text style={styles.heroTitle}>开始头皮健康检测</Text>
        <Text style={styles.heroSubtitle}>
          5分钟全面检测，AI实时分析，让你真正了解头皮状态
        </Text>
        {/* 社会证明（助推-社会证明） */}
        <View style={styles.socialProof}>
          <Ionicons name="people" size={14} color="rgba(255,255,255,0.8)" />
          <Text style={styles.socialProofText}>已有 128,000+ 用户完成检测</Text>
        </View>
      </LinearGradient>

      <View style={styles.sectionPad}>
        {/* 检测前准备提示（助推-预计错误） */}
        <Text style={styles.sectionTitle}>✅ 检测前准备</Text>
        {tips.map((t, i) => (
          <View key={i} style={styles.tipRow}>
            <Text style={styles.tipIcon}>{t.icon}</Text>
            <Text style={styles.tipText}>{t.text}</Text>
          </View>
        ))}

        {/* 头皮类型选择（助推-默认选项） */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>
          我的头皮类型（可跳过）
        </Text>
        <View style={styles.typeGrid}>
          {scalpTypes.map((t) => (
            <TouchableOpacity key={t.label} style={[styles.typeChip, { borderColor: t.color }]}>
              <Text style={styles.typeEmoji}>{t.icon}</Text>
              <Text style={[styles.typeLabel, { color: t.color }]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 损失厌恶提示（助推-U 理解权衡） */}
        <View style={styles.lossAversionCard}>
          <Ionicons name="trending-down" size={18} color={Colors.scalp.poor} />
          <View style={{ flex: 1 }}>
            <Text style={styles.lossAversionTitle}>未检测用户的风险</Text>
            <Text style={styles.lossAversionText}>
              研究表明，未定期监测头皮的用户，脱发风险比定期检测者高 2.3 倍
            </Text>
          </View>
        </View>

        {/* 开始按钮 */}
        <TouchableOpacity style={styles.startBtn} onPress={onStart} activeOpacity={0.85}>
          <LinearGradient
            colors={[Colors.accent, '#F5A623']}
            style={styles.startBtnGrad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="scan" size={22} color="#fff" />
            <Text style={styles.startBtnText}>连接检测仪，开始检测</Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.skipHint}>没有检测仪？</Text>
        <TouchableOpacity>
          <Text style={styles.skipLink}>使用演示数据查看报告 →</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// ── 检测中：行为认同导向 ──
function DuringDetection({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [countdown, setCountdown] = useState(detectionSteps[0].duration);
  const [scanning, setScanning] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // 脉冲动画（扫描中）
  useEffect(() => {
    if (scanning) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.1, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [scanning]);

  // 进度条动画
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: (currentStep + 1) / detectionSteps.length,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [currentStep]);

  const startScan = () => {
    setScanning(true);
    setCountdown(detectionSteps[currentStep].duration);
    const timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(timer);
          setScanning(false);
          if (currentStep < detectionSteps.length - 1) {
            setCurrentStep((s) => s + 1);
          } else {
            onComplete();
          }
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  };

  const step = detectionSteps[currentStep];

  return (
    <View style={{ flex: 1 }}>
      {/* 顶部进度（助推-反馈） */}
      <View style={styles.progressHeader}>
        <Text style={styles.progressHeaderText}>
          检测区域 {currentStep + 1} / {detectionSteps.length}
        </Text>
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressTrackFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {/* 扫描可视化区域 */}
        <View style={styles.scanArea}>
          <Animated.View
            style={[
              styles.scanCircle,
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            <LinearGradient
              colors={scanning ? [Colors.accent, '#F5A623'] : [Colors.primarySoft, Colors.border]}
              style={styles.scanCircleInner}
            >
              {scanning ? (
                <>
                  <Text style={styles.scanCountdown}>{countdown}</Text>
                  <Text style={styles.scanCountdownLabel}>秒</Text>
                </>
              ) : (
                <Ionicons
                  name="scan-circle-outline"
                  size={60}
                  color={Colors.primary}
                />
              )}
            </LinearGradient>
          </Animated.View>

          {scanning && (
            <View style={styles.scanningBadge}>
              <View style={styles.scanningDot} />
              <Text style={styles.scanningText}>正在扫描...</Text>
            </View>
          )}
        </View>

        {/* 当前步骤指导（助推-D 默认流程） */}
        <View style={styles.sectionPad}>
          <View style={styles.stepCard}>
            <View style={styles.stepHeader}>
              <Text style={styles.stepEmoji}>{step.icon}</Text>
              <View>
                <Text style={styles.stepZone}>{step.zone}</Text>
                <Text style={styles.stepNum}>第 {step.step} 步</Text>
              </View>
            </View>
            <Text style={styles.stepInstruction}>{step.instruction}</Text>

            {/* 小贴士（助推-预计错误辅助） */}
            <View style={styles.stepTip}>
              <Ionicons name="bulb-outline" size={14} color={Colors.warning} />
              <Text style={styles.stepTipText}>{step.tip}</Text>
            </View>
          </View>

          {/* 步骤列表（助推-结构化选择） */}
          <View style={styles.stepList}>
            {detectionSteps.map((s, i) => (
              <View key={i} style={styles.stepListItem}>
                <View
                  style={[
                    styles.stepListDot,
                    i < currentStep && { backgroundColor: Colors.success },
                    i === currentStep && { backgroundColor: Colors.accent },
                    i > currentStep && { backgroundColor: Colors.border },
                  ]}
                >
                  {i < currentStep && (
                    <Ionicons name="checkmark" size={10} color="#fff" />
                  )}
                  {i === currentStep && (
                    <Text style={{ color: '#fff', fontSize: 9, fontWeight: '700' }}>
                      {i + 1}
                    </Text>
                  )}
                </View>
                <Text
                  style={[
                    styles.stepListLabel,
                    i === currentStep && { color: Colors.accent, fontWeight: '600' },
                    i < currentStep && { color: Colors.success },
                  ]}
                >
                  {s.zone}
                </Text>
              </View>
            ))}
          </View>

          {/* 扫描按钮 */}
          {!scanning && (
            <TouchableOpacity style={styles.scanBtn} onPress={startScan} activeOpacity={0.85}>
              <LinearGradient
                colors={[Colors.primary, Colors.primaryLight]}
                style={styles.scanBtnGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="scan" size={20} color="#fff" />
                <Text style={styles.scanBtnText}>
                  {currentStep === 0 ? '开始扫描' : '继续扫描'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* 即时反馈提示（助推-G 反馈） */}
          {scanning && (
            <View style={styles.feedbackBanner}>
              <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
              <Text style={styles.feedbackText}>图像质量良好，继续保持当前距离</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

// ── 检测后：改善成效导向 ──
function AfterDetection({ onViewReport }: { onViewReport: () => void }) {
  const report = mockLatestReport;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 50 }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const getGradeColor = (score: number) => {
    if (score >= 85) return Colors.scalp.excellent;
    if (score >= 70) return Colors.scalp.good;
    if (score >= 55) return Colors.scalp.fair;
    return Colors.scalp.poor;
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* 完成庆祝动画区 */}
      <LinearGradient colors={['#2A5B47', '#3D7D62']} style={styles.completeBanner}>
        <Animated.View
          style={{ transform: [{ scale: scaleAnim }], opacity: opacityAnim, alignItems: 'center' }}
        >
          <Text style={{ fontSize: 56, marginBottom: 8 }}>✅</Text>
          <Text style={styles.completeTitle}>检测完成！</Text>
          <Text style={styles.completeSubtitle}>AI 已完成分析，报告已生成</Text>
        </Animated.View>
      </LinearGradient>

      <View style={styles.sectionPad}>
        {/* 快速结果概览（助推-U 理解权衡-可视化） */}
        <View style={[styles.resultCard, { borderLeftColor: getGradeColor(report.overallScore) }]}>
          <View style={styles.resultCardHeader}>
            <View>
              <Text style={styles.resultCardLabel}>综合评分</Text>
              <Text style={[styles.resultCardScore, { color: getGradeColor(report.overallScore) }]}>
                {report.overallScore} <Text style={styles.resultCardUnit}>分</Text>
              </Text>
            </View>
            <View style={styles.resultCardRight}>
              <Text style={[styles.resultCardGrade, { color: getGradeColor(report.overallScore) }]}>
                良好
              </Text>
              <Text style={styles.resultCardDelta}>▲ +4分</Text>
            </View>
          </View>
          <Text style={styles.resultCardSummary}>{report.aiSummary}</Text>
        </View>

        {/* 关键问题提示（助推-预计错误） */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>⚠️ 关键发现</Text>
        {report.indicators
          .filter((i) => i.status !== 'normal')
          .map((ind) => (
            <View key={ind.key} style={styles.findingRow}>
              <View
                style={[
                  styles.findingIndicator,
                  { backgroundColor: ind.status === 'abnormal' ? Colors.scalp.poor : Colors.warning },
                ]}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.findingLabel}>{ind.label}</Text>
                <Text style={styles.findingDesc}>{ind.description}</Text>
              </View>
              <Text
                style={[
                  styles.findingValue,
                  { color: ind.status === 'abnormal' ? Colors.scalp.poor : Colors.warning },
                ]}
              >
                {ind.value}{ind.unit}
              </Text>
            </View>
          ))}

        {/* 行动建议（助推-S 结构化选择） */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>💊 立即行动</Text>
        {report.recommendations.map((rec) => (
          <TouchableOpacity key={rec.id} style={styles.recCard} activeOpacity={0.8}>
            <View
              style={[
                styles.recTypeTag,
                {
                  backgroundColor:
                    rec.type === 'immediate'
                      ? '#FFF0EE'
                      : rec.type === 'professional'
                      ? Colors.primarySoft
                      : '#F0F8FF',
                },
              ]}
            >
              <Text
                style={[
                  styles.recTypeText,
                  {
                    color:
                      rec.type === 'immediate'
                        ? Colors.scalp.poor
                        : rec.type === 'professional'
                        ? Colors.primary
                        : Colors.info,
                  },
                ]}
              >
                {rec.type === 'immediate' ? '立即' : rec.type === 'professional' ? '专业建议' : '日常'}
              </Text>
            </View>
            <Text style={styles.recTitle}>{rec.title}</Text>
            <Text style={styles.recDesc}>{rec.description}</Text>
            {rec.products && (
              <View style={styles.recProductsRow}>
                {rec.products.map((p) => (
                  <View key={p} style={styles.recProductChip}>
                    <Text style={styles.recProductText}>{p}</Text>
                  </View>
                ))}
              </View>
            )}
          </TouchableOpacity>
        ))}

        {/* 查看完整报告按钮 */}
        <TouchableOpacity style={styles.reportFullBtn} onPress={onViewReport} activeOpacity={0.85}>
          <LinearGradient
            colors={[Colors.primary, Colors.primaryLight]}
            style={styles.reportFullBtnGrad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="document-text" size={20} color="#fff" />
            <Text style={styles.reportFullBtnText}>查看完整检测报告</Text>
            <Ionicons name="chevron-forward" size={16} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>

        {/* 分享激励（助推-社会证明） */}
        <TouchableOpacity style={styles.shareRow}>
          <Ionicons name="share-social-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.shareText}>分享检测结果给朋友，一起关注头皮健康</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// ── 主检测页面 ──
export default function DetectScreen() {
  const [phase, setPhase] = useState<DetectionPhase>('before');
  const router = useRouter();

  const phaseLabels: Record<DetectionPhase, string> = {
    before: '检测准备',
    during: '正在检测',
    after: '检测完成',
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* 顶栏 */}
      <View style={styles.topBar}>
        <View style={styles.phaseIndicator}>
          {(['before', 'during', 'after'] as DetectionPhase[]).map((p, i) => (
            <View key={p} style={styles.phaseStep}>
              <View
                style={[
                  styles.phaseDot,
                  phase === p && styles.phaseDotActive,
                  ['during', 'after'].includes(phase) && p === 'before' && styles.phaseDotDone,
                  phase === 'after' && p === 'during' && styles.phaseDotDone,
                ]}
              >
                {(phase === 'after' && p !== 'after') ||
                (phase === 'during' && p === 'before') ? (
                  <Ionicons name="checkmark" size={10} color="#fff" />
                ) : (
                  <Text style={styles.phaseDotNum}>{i + 1}</Text>
                )}
              </View>
              <Text
                style={[
                  styles.phaseLabel,
                  phase === p && { color: Colors.primary, fontWeight: '600' },
                ]}
              >
                {phaseLabels[p]}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* 分阶段内容 */}
      {phase === 'before' && <BeforeDetection onStart={() => setPhase('during')} />}
      {phase === 'during' && <DuringDetection onComplete={() => setPhase('after')} />}
      {phase === 'after' && (
        <AfterDetection onViewReport={() => router.push('/reports')} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },

  // 顶部阶段指示器
  topBar: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  phaseIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xl,
  },
  phaseStep: { alignItems: 'center', gap: 4 },
  phaseDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseDotActive: { backgroundColor: Colors.accent },
  phaseDotDone: { backgroundColor: Colors.success },
  phaseDotNum: { fontSize: 10, color: Colors.textTertiary, fontWeight: '600' },
  phaseLabel: { fontSize: 10, color: Colors.textTertiary },

  sectionPad: { paddingHorizontal: Spacing.base, paddingTop: Spacing.base },
  sectionTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },

  // Before
  heroBanner: {
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing['2xl'],
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
  },
  heroEmoji: { fontSize: 56, marginBottom: Spacing.sm },
  heroTitle: { fontSize: Typography.sizes['2xl'], fontWeight: Typography.weights.heavy, color: '#fff', textAlign: 'center' },
  heroSubtitle: { fontSize: Typography.sizes.sm, color: 'rgba(255,255,255,0.75)', textAlign: 'center', marginTop: 6, lineHeight: 20 },
  socialProof: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  socialProofText: { fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, marginBottom: Spacing.sm },
  tipIcon: { fontSize: 16 },
  tipText: { flex: 1, fontSize: Typography.sizes.sm, color: Colors.textSecondary, lineHeight: 20 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    backgroundColor: Colors.surface,
  },
  typeEmoji: { fontSize: 14 },
  typeLabel: { fontSize: Typography.sizes.sm, fontWeight: '600' },
  lossAversionCard: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: '#FFF0EE',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.base,
    borderLeftWidth: 3,
    borderLeftColor: Colors.scalp.poor,
  },
  lossAversionTitle: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.scalp.poor, marginBottom: 2 },
  lossAversionText: { fontSize: 12, color: Colors.textSecondary, lineHeight: 18 },
  startBtn: { marginTop: Spacing.xl, borderRadius: Radius.lg, overflow: 'hidden', ...Shadows.md },
  startBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.md, gap: Spacing.sm },
  startBtnText: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: '#fff' },
  skipHint: { textAlign: 'center', fontSize: Typography.sizes.sm, color: Colors.textTertiary, marginTop: Spacing.md },
  skipLink: { textAlign: 'center', fontSize: Typography.sizes.sm, color: Colors.primary, fontWeight: '600', marginTop: 2 },

  // During
  progressHeader: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  progressHeaderText: { fontSize: 12, color: Colors.textSecondary, marginBottom: 4 },
  progressTrack: { height: 4, backgroundColor: Colors.borderLight, borderRadius: 2, overflow: 'hidden' },
  progressTrackFill: { height: '100%', backgroundColor: Colors.accent, borderRadius: 2 },
  scanArea: { height: 220, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surfaceGray },
  scanCircle: { width: 150, height: 150, borderRadius: 75 },
  scanCircleInner: { width: 150, height: 150, borderRadius: 75, alignItems: 'center', justifyContent: 'center' },
  scanCountdown: { fontSize: Typography.sizes['4xl'], fontWeight: Typography.weights.heavy, color: '#fff' },
  scanCountdownLabel: { fontSize: Typography.sizes.sm, color: 'rgba(255,255,255,0.8)' },
  scanningBadge: {
    position: 'absolute',
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.full,
    ...Shadows.sm,
  },
  scanningDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.accent },
  scanningText: { fontSize: 12, color: Colors.accent, fontWeight: '600' },
  stepCard: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, ...Shadows.sm, marginBottom: Spacing.md },
  stepHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  stepEmoji: { fontSize: 28 },
  stepZone: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: Colors.text },
  stepNum: { fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  stepInstruction: { fontSize: Typography.sizes.base, color: Colors.text, lineHeight: 22 },
  stepTip: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: Spacing.sm, backgroundColor: '#FFF8E7', padding: Spacing.sm, borderRadius: Radius.sm },
  stepTipText: { flex: 1, fontSize: 12, color: Colors.warning, lineHeight: 18 },
  stepList: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.xl, marginBottom: Spacing.base },
  stepListItem: { alignItems: 'center', gap: 4 },
  stepListDot: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  stepListLabel: { fontSize: 11, color: Colors.textTertiary },
  scanBtn: { borderRadius: Radius.lg, overflow: 'hidden', ...Shadows.md },
  scanBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.md, gap: Spacing.sm },
  scanBtnText: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: '#fff' },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: '#E8F5EE',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  feedbackText: { fontSize: Typography.sizes.sm, color: Colors.success, fontWeight: '500' },

  // After
  completeBanner: { paddingVertical: Spacing['3xl'], alignItems: 'center' },
  completeTitle: { fontSize: Typography.sizes['2xl'], fontWeight: Typography.weights.heavy, color: '#fff' },
  completeSubtitle: { fontSize: Typography.sizes.sm, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  resultCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    borderLeftWidth: 4,
    ...Shadows.sm,
  },
  resultCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm },
  resultCardLabel: { fontSize: Typography.sizes.sm, color: Colors.textSecondary, marginBottom: 2 },
  resultCardScore: { fontSize: Typography.sizes['3xl'], fontWeight: Typography.weights.heavy },
  resultCardUnit: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.regular },
  resultCardRight: { alignItems: 'flex-end' },
  resultCardGrade: { fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold },
  resultCardDelta: { fontSize: Typography.sizes.sm, color: Colors.success, marginTop: 2 },
  resultCardSummary: { fontSize: Typography.sizes.sm, color: Colors.textSecondary, lineHeight: 20 },
  findingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  findingIndicator: { width: 4, height: 40, borderRadius: 2 },
  findingLabel: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.semibold, color: Colors.text },
  findingDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  findingValue: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.bold },
  recCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  recTypeTag: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, marginBottom: 6 },
  recTypeText: { fontSize: 10, fontWeight: Typography.weights.bold },
  recTitle: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.semibold, color: Colors.text, marginBottom: 4 },
  recDesc: { fontSize: Typography.sizes.sm, color: Colors.textSecondary, lineHeight: 20 },
  recProductsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  recProductChip: { backgroundColor: Colors.primarySoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  recProductText: { fontSize: 11, color: Colors.primary, fontWeight: '500' },
  reportFullBtn: { marginTop: Spacing.base, borderRadius: Radius.lg, overflow: 'hidden', ...Shadows.md },
  reportFullBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.md, gap: Spacing.sm },
  reportFullBtnText: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: '#fff' },
  shareRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: Spacing.base },
  shareText: { fontSize: Typography.sizes.sm, color: Colors.textSecondary },
});
