import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCallback } from 'react';
import { useStore } from '../../store/useStore';
import { request } from '../../utils/request';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function WorkbenchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const { user, getPendingTasksCount, getPendingApprovalsCount, tasks, approvals, setTasks, setApprovals, setPunchStatus } = useStore();
  const [latestNotice, setLatestNotice] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`);
      setCurrentDate(`${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchDashboardData = async () => {
    try {
      // 1. Fetch current tasks assigned to me
      const tasksRes = await request(user?.id ? `/api/tasks?assigneeId=${user.id}` : '/api/tasks');
      const formattedTasks = tasksRes.map((t: any) => ({
        id: t.id,
        done: t.status === 2, // 2 = 已完成
        title: t.title,
        date: t.deadline ? t.deadline.split('T')[0] : '无期限',
        user: t.assigneeName || '员工'
      }));
      setTasks(formattedTasks);

      // 2. Fetch pending approvals (todo)
      const approvalsRes = await request('/api/approval/list?isTodo=true');
      const formattedApprovals = approvalsRes.map((a: any) => {
        const typeColors: Record<string, string> = {
          'LEAVE': '#2563eb',
          'EXPENSE': '#d97706',
          'TRAVEL': '#059669',
          'OVERTIME': '#7c3aed',
          'PURCHASE': '#db2777',
          'SEAL': '#0891b2',
        };
        const typeBgs: Record<string, string> = {
          'LEAVE': '#dbeafe',
          'EXPENSE': '#fef3c7',
          'TRAVEL': '#d1fae5',
          'OVERTIME': '#ede9fe',
          'PURCHASE': '#fce7f3',
          'SEAL': '#ecfeff',
        };
        const typeLabels: Record<string, string> = {
          'LEAVE': '请假',
          'EXPENSE': '报销',
          'TRAVEL': '出差',
          'OVERTIME': '加班',
          'PURCHASE': '采购',
          'SEAL': '印章',
        };

        let descText = [a.title || '审批申请'];
        try {
          if (a.content) {
            const parsed = JSON.parse(a.content);
            if (parsed.reason) descText = [parsed.reason];
            else if (parsed.remark) descText = [parsed.remark];
          }
        } catch(e) {}

        return {
          id: a.id,
          type: typeLabels[a.type] || a.type,
          color: typeColors[a.type] || '#4f46e5',
          bg: typeBgs[a.type] || '#eef2ff',
          time: a.createdAt ? a.createdAt.split('T')[0] : '',
          title: a.title,
          desc: descText,
          user: a.applicantName || '员工',
          status: '待我审批'
        };
      });
      setApprovals(formattedApprovals);

      // 3. Fetch today's clock-in status
      const punchRes = await request('/api/attendance/today');
      if (!punchRes) {
        setPunchStatus('未打卡');
      } else if (punchRes.clockIn && !punchRes.clockOut) {
        setPunchStatus('正常');
      } else if (punchRes.clockIn && punchRes.clockOut) {
        setPunchStatus('已下班');
      }

      // 4. Fetch latest notice
      const msgRes = await request('/api/messages');
      if (Array.isArray(msgRes)) {
        const notices = msgRes.filter((m: any) => m.type === 0 || m.type === 1);
        if (notices.length > 0) {
          setLatestNotice(notices[0]);
        } else {
          setLatestNotice(null);
        }
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (user) {
        fetchDashboardData();
      }
    }, [user])
  );
  
  const pendingTasks = tasks.filter(t => !t.done).length;
  const pendingApprovals = approvals.filter(a => a.status === '待我审批').length;
  const totalPending = pendingTasks + pendingApprovals;

  const activeApprovals = approvals.filter(a => a.status === '待我审批').slice(0, 2);

  const quickItems = [
    { icon: 'mail', label: '审批', color: '#ede9fe', iconColor: '#8b5cf6', route: '/approval', badge: pendingApprovals },
    { icon: 'time', label: '考勤', color: '#d1fae5', iconColor: '#10b981', route: '/attendance' },
    { icon: 'people', label: '通讯录', color: '#dbeafe', iconColor: '#3b82f6', route: '/contacts' },
    { icon: 'checkmark-circle', label: '任务', color: '#ffedd5', iconColor: '#f97316', route: '/task', badge: pendingTasks },
    { icon: 'calendar', label: '会议', color: '#fce7f3', iconColor: '#ec4899', route: '/meeting' },
    { icon: 'calendar-outline', label: '日程', color: '#ccfbf1', iconColor: '#14b8a6', route: '/schedule' },
    { icon: 'document-text', label: '文档', color: '#fef3c7', iconColor: '#f59e0b', route: '/document' },
    { icon: 'cash', label: '薪资', color: '#fee2e2', iconColor: '#ef4444', route: '/salary' },
    { icon: 'trending-up', label: '绩效', color: '#ecfdf5', iconColor: '#059669', route: '/performance' },
    { icon: 'desktop', label: '资产', color: '#eff6ff', iconColor: '#2563eb', route: '/asset' },
    { icon: 'receipt', label: '合同', color: '#fef3c7', iconColor: '#d97706', route: '/contract' },
    { icon: 'git-compare', label: '工作交接', color: '#fdf2f8', iconColor: '#db2777', route: '/handover' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 36, height: 36, backgroundColor: '#fff', borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                <Text style={{ color: '#4f46e5', fontWeight: 'bold', fontSize: 16 }}>OA</Text>
              </View>
              <View>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 }}>智能OA</Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10 }}>移动办公平台 v1.0</Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600', letterSpacing: 1 }}>{currentTime}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>{currentDate}</Text>
            </View>
          </View>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.greeting}>Hi, {user?.name || '员工'}</Text>
              <Text style={styles.sub}>早上好，今天有{totalPending}条待办事项</Text>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/(tabs)/message')}>
                <Ionicons name="notifications-outline" size={20} color="#fff" />
                {totalPending > 0 && <View style={styles.badge} />}
              </TouchableOpacity>
              <TouchableOpacity style={styles.avatar} onPress={() => router.push('/(tabs)/profile')}>
                <Text style={styles.avatarText}>{user?.name?.[0] || '我'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color="#9ca3af" />
          <Text style={styles.searchText}>搜索同事、审批、公告...</Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>常用功能</Text>
          <TouchableOpacity onPress={fetchDashboardData} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="refresh" size={14} color="#4f46e5" />
            <Text style={{ fontSize: 12, color: '#4f46e5', fontWeight: '500' }}>刷新数据</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.quickGrid}>
          {quickItems.map((item, index) => (
            <TouchableOpacity key={index} style={styles.quickItem} onPress={() => router.push(item.route as any)}>
              <View style={styles.iconContainer}>
                <View style={[styles.qiIcon, { backgroundColor: item.color }]}>
                  <Ionicons name={item.icon as any} size={22} color={item.iconColor} />
                </View>
                {item.badge ? (
                  <View style={styles.itemBadge}>
                     <Text style={styles.itemBadgeText}>{item.badge}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.qiLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>待办事项 ({pendingApprovals})</Text>
          <TouchableOpacity onPress={() => router.push('/approval')}><Text style={styles.more}>全部 &gt;</Text></TouchableOpacity>
        </View>
        
        {activeApprovals.length === 0 ? (
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text style={{ color: '#9ca3af' }}>暂无待办事项，今天工作很轻松哦！</Text>
          </View>
        ) : (
          activeApprovals.map(a => (
            <TouchableOpacity key={a.id} style={[styles.todoCard, { borderLeftColor: a.color }]} onPress={() => router.push('/approval')}>
              <Text style={styles.todoTitle}>{a.user.split(' ')[0]} 提交的{a.type}审批</Text>
              <Text style={styles.todoDesc}>{a.desc.join(' | ')}</Text>
              <View style={styles.todoActionBtn}><Text style={styles.todoActionText}>去处理</Text></View>
            </TouchableOpacity>
          ))
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>公告通知</Text>
          <TouchableOpacity onPress={() => router.push({ pathname: '/(tabs)/message', params: { tab: '通知' } })}>
            <Text style={styles.more}>全部 &gt;</Text>
          </TouchableOpacity>
        </View>
        {latestNotice ? (
          <TouchableOpacity style={styles.noticeCard} onPress={() => router.push({ pathname: '/(tabs)/message', params: { tab: '通知' } })}>
            <View style={[styles.ncTag, { backgroundColor: '#fef3c7' }]}>
              <Text style={{ color: '#d97706', fontSize: 11 }}>{latestNotice.type === 0 ? '系统' : '通知'}</Text>
            </View>
            <View style={styles.ncInfo}>
              <Text style={styles.ncTitle} numberOfLines={1}>{latestNotice.title || latestNotice.content || '系统通知'}</Text>
              <Text style={styles.ncMeta}>{latestNotice.senderName || '系统'} | {latestNotice.createdAt ? latestNotice.createdAt.substring(0, 16).replace('T', ' ') : '刚刚'}</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={{ padding: 20, alignItems: 'center' }}>
             <Text style={{ color: '#9ca3af' }}>暂无公告通知</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#4f46e5',
    padding: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  sub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    backgroundColor: '#ef4444',
    borderRadius: 4,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  searchBar: {
    marginHorizontal: 16,
    marginTop: -20,
    height: 40,
    backgroundColor: '#fff',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 4,
    gap: 8,
  },
  searchText: {
    fontSize: 13,
    color: '#9ca3af',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  more: {
    fontSize: 12,
    color: '#4f46e5',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  quickItem: {
    width: '25%',
    alignItems: 'center',
    paddingVertical: 12,
  },
  iconContainer: {
    position: 'relative',
  },
  qiIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  itemBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ef4444',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  itemBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  qiLabel: {
    fontSize: 11,
    color: '#374151',
  },
  todoCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  todoTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 4,
  },
  todoDesc: {
    fontSize: 12,
    color: '#9ca3af',
  },
  todoActionBtn: {
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: '#ede9fe',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  todoActionText: {
    color: '#4f46e5',
    fontSize: 12,
  },
  noticeCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  ncTag: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  ncInfo: {
    flex: 1,
  },
  ncTitle: {
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 2,
  },
  ncMeta: {
    fontSize: 11,
    color: '#9ca3af',
  }
});
