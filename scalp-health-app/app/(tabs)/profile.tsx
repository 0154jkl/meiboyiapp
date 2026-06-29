import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Switch } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { mockUser } from '../../constants/mockData';

const menuGroups = [
  {
    title: '健康设置',
    items: [
      { icon: 'alarm-outline', label: '检测提醒', value: '每7天', hasArrow: true },
      { icon: 'notifications-outline', label: '推送通知', value: '已开启', hasToggle: true, toggleOn: true },
      { icon: 'shield-checkmark-outline', label: '数据隐私', value: '', hasArrow: true },
    ],
  },
  {
    title: '我的数据',
    items: [
      { icon: 'analytics-outline', label: '检测历史', value: `${mockUser.totalChecks}次`, hasArrow: true },
      { icon: 'cloud-upload-outline', label: '数据备份', value: '已同步', hasArrow: true },
      { icon: 'download-outline', label: '导出报告', value: '', hasArrow: true },
    ],
  },
  {
    title: '关于',
    items: [
      { icon: 'information-circle-outline', label: '关于我们', value: '', hasArrow: true },
      { icon: 'star-outline', label: '评价应用', value: '', hasArrow: true },
      { icon: 'help-circle-outline', label: '帮助与反馈', value: '', hasArrow: true },
    ],
  },
];

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* 用户信息卡 */}
        <LinearGradient colors={['#2A5B47', '#3D7D62']} style={styles.profileBanner}>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {mockUser.name.charAt(0)}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{mockUser.name}</Text>
              <Text style={styles.userSub}>
                {mockUser.age}岁 · {mockUser.scalpType}头皮
              </Text>
              <View style={styles.concernsRow}>
                {mockUser.mainConcerns.map((c) => (
                  <View key={c} style={styles.concernChip}>
                    <Text style={styles.concernText}>{c}</Text>
                  </View>
                ))}
              </View>
            </View>
            <TouchableOpacity style={styles.editBtn}>
              <Ionicons name="create-outline" size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* 统计数据 */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{mockUser.totalChecks}</Text>
              <Text style={styles.statLabel}>总检测次数</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{mockUser.streak}</Text>
              <Text style={styles.statLabel}>连续打卡天</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>78</Text>
              <Text style={styles.statLabel}>当前评分</Text>
            </View>
          </View>
        </LinearGradient>

        {/* 健康成就（助推-动机激励） */}
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>🏆 健康成就</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: Spacing.sm, paddingBottom: 4 }}
          >
            {[
              { emoji: '🔬', title: '初次检测', desc: '完成第一次检测', achieved: true },
              { emoji: '🔥', title: '连续打卡', desc: '坚持5天检测', achieved: true },
              { emoji: '📈', title: '显著进步', desc: '评分提升20分', achieved: true },
              { emoji: '🎯', title: '完成计划', desc: '完成30天计划', achieved: true },
              { emoji: '👑', title: '头皮达人', desc: '评分超过85分', achieved: false },
            ].map((badge) => (
              <View
                key={badge.title}
                style={[styles.badgeCard, !badge.achieved && styles.badgeCardLocked]}
              >
                <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
                <Text style={[styles.badgeTitle, !badge.achieved && { color: Colors.textTertiary }]}>
                  {badge.title}
                </Text>
                <Text style={styles.badgeDesc}>{badge.desc}</Text>
                {!badge.achieved && (
                  <View style={styles.lockOverlay}>
                    <Ionicons name="lock-closed" size={12} color={Colors.textTertiary} />
                  </View>
                )}
              </View>
            ))}
          </ScrollView>

          {/* 设置菜单 */}
          {menuGroups.map((group) => (
            <View key={group.title} style={{ marginTop: Spacing.base }}>
              <Text style={styles.sectionTitle}>{group.title}</Text>
              <View style={styles.menuCard}>
                {group.items.map((item, i) => (
                  <TouchableOpacity
                    key={item.label}
                    style={[styles.menuItem, i < group.items.length - 1 && styles.menuItemBorder]}
                    activeOpacity={0.7}
                  >
                    <View style={styles.menuIconWrap}>
                      <Ionicons name={item.icon as any} size={18} color={Colors.primary} />
                    </View>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    <View style={styles.menuRight}>
                      {item.value ? (
                        <Text style={styles.menuValue}>{item.value}</Text>
                      ) : null}
                      {item.hasToggle ? (
                        <Switch
                          value={(item as any).toggleOn}
                          trackColor={{ false: Colors.border, true: Colors.primaryLight }}
                          thumbColor={Colors.surface}
                          style={{ transform: [{ scale: 0.8 }] }}
                        />
                      ) : item.hasArrow ? (
                        <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
                      ) : null}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}

          {/* 退出登录 */}
          <TouchableOpacity style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={18} color={Colors.error} />
            <Text style={styles.logoutText}>退出登录</Text>
          </TouchableOpacity>

          {/* 版本信息 */}
          <Text style={styles.version}>头皮健康管理 v1.0.0 · 基于产品服务系统设计</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  profileBanner: { padding: Spacing.base, paddingBottom: Spacing.lg },
  avatarRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, marginBottom: Spacing.base },
  avatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: { fontSize: Typography.sizes['2xl'], fontWeight: Typography.weights.bold, color: '#fff' },
  userInfo: { flex: 1 },
  userName: { fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold, color: '#fff' },
  userSub: { fontSize: Typography.sizes.sm, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  concernsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 },
  concernChip: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.full },
  concernText: { fontSize: 10, color: '#fff', fontWeight: '500' },
  editBtn: { padding: 4 },
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: Radius.md, padding: Spacing.md },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: Typography.sizes['2xl'], fontWeight: Typography.weights.heavy, color: '#fff' },
  statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 4 },
  content: { paddingHorizontal: Spacing.base, paddingTop: Spacing.base },
  sectionTitle: { fontSize: Typography.sizes.base, fontWeight: Typography.weights.bold, color: Colors.text, marginBottom: Spacing.sm },
  badgeCard: {
    width: 90, alignItems: 'center', backgroundColor: Colors.surface,
    borderRadius: Radius.lg, padding: Spacing.md, ...Shadows.sm, position: 'relative',
  },
  badgeCardLocked: { backgroundColor: Colors.surfaceGray, opacity: 0.7 },
  badgeEmoji: { fontSize: 28, marginBottom: 4 },
  badgeTitle: { fontSize: 11, fontWeight: Typography.weights.bold, color: Colors.text, textAlign: 'center' },
  badgeDesc: { fontSize: 9, color: Colors.textTertiary, textAlign: 'center', marginTop: 2 },
  lockOverlay: { position: 'absolute', top: 4, right: 4 },
  menuCard: { backgroundColor: Colors.surface, borderRadius: Radius.lg, overflow: 'hidden', ...Shadows.sm },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, gap: Spacing.md },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  menuIconWrap: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: Typography.sizes.base, color: Colors.text },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  menuValue: { fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, marginTop: Spacing.xl, paddingVertical: Spacing.md, backgroundColor: '#FFF0EE', borderRadius: Radius.lg },
  logoutText: { fontSize: Typography.sizes.base, color: Colors.error, fontWeight: '600' },
  version: { textAlign: 'center', fontSize: 11, color: Colors.textTertiary, marginTop: Spacing.base },
});
