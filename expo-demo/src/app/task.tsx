import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert, Platform, ActivityIndicator, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import NavHeader from '../components/NavHeader';
import { useStore } from '../store/useStore';
import { request } from '../utils/request';

export default function TaskScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'全部' | '今日' | '本周' | '逾期'>('全部');
  const tabs: ('全部' | '今日' | '本周' | '逾期')[] = ['全部', '今日', '本周', '逾期'];

  const { tasks, setTasks } = useStore();
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  
  // Dependency Lists
  const [projects, setProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  // Form Fields
  const [title, setTitle] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<number | null>(null);
  const [priority, setPriority] = useState<number>(1); // Default to 中 (1)
  const [status, setStatus] = useState<number>(0); // Default to 待开始 (0)
  const [deadlineStr, setDeadlineStr] = useState(''); // YYYY-MM-DD
  const [progress, setProgress] = useState<number>(0);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const { user } = useStore.getState();
      const res = await request(user?.id ? `/api/tasks?assigneeId=${user.id}` : '/api/tasks');
      const formatted = res.map((t: any) => ({
        id: t.id,
        done: t.status === 2, // 2 = 已完成
        title: t.title,
        date: t.deadline ? t.deadline.split('T')[0] : '无期限',
        user: t.assigneeName || '未知'
      }));
      setTasks(formatted);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDependencies = async () => {
    try {
      const [projList, userList] = await Promise.all([
        request('/api/projects'),
        request('/api/users')
      ]);
      setProjects(projList || []);
      setUsers(userList || []);
    } catch (err) {
      console.error('Failed to fetch projects or users:', err);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const token = useStore.getState().token;
      if (!token) {
        router.replace('/login');
        return;
      }
      fetchTasks();
      fetchDependencies();
    }, [])
  );

  const handleToggleTask = async (id: number, currentDone: boolean) => {
    try {
      const nextStatus = currentDone ? 1 : 2; // if currently done, reopen (1 - 进行中), else complete (2 - 已完成)
      const nextProgress = currentDone ? 50 : 100;
      
      await request(`/api/tasks/${id}`, {
        method: 'PUT',
        body: {
          status: nextStatus,
          progress: nextProgress
        }
      });
      
      fetchTasks();
    } catch (err: any) {
      const errorMsg = err.message || '操作失败';
      if (Platform.OS === 'web') {
        window.alert(errorMsg);
      } else {
        Alert.alert('错误', errorMsg);
      }
    }
  };

  const handleFabClick = () => {
    // Prefill with today's date
    const today = new Date().toISOString().split('T')[0];
    setDeadlineStr(today);
    setModalVisible(true);
  };

  const handleSubmitTask = async () => {
    if (!title.trim()) {
      if (Platform.OS === 'web') {
        window.alert('请输入任务名称！');
      } else {
        Alert.alert('提示', '请输入任务名称！');
      }
      return;
    }
    if (!selectedProjectId) {
      if (Platform.OS === 'web') {
        window.alert('请选择所属项目！');
      } else {
        Alert.alert('提示', '请选择所属项目！');
      }
      return;
    }
    if (!selectedAssigneeId) {
      if (Platform.OS === 'web') {
        window.alert('请选择负责人！');
      } else {
        Alert.alert('提示', '请选择负责人！');
      }
      return;
    }

    let parsedDeadline = null;
    if (deadlineStr.trim()) {
      const dateReg = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateReg.test(deadlineStr.trim())) {
        if (Platform.OS === 'web') {
          window.alert('日期格式必须为 YYYY-MM-DD！');
        } else {
          Alert.alert('提示', '日期格式必须为 YYYY-MM-DD！');
        }
        return;
      }
      parsedDeadline = new Date(deadlineStr.trim() + 'T00:00:00.000Z').toISOString();
    } else {
      parsedDeadline = new Date().toISOString();
    }

    try {
      setLoading(true);
      await request('/api/tasks', {
        method: 'POST',
        body: {
          title,
          projectId: selectedProjectId,
          assigneeId: selectedAssigneeId,
          priority,
          status,
          deadline: parsedDeadline,
          progress: status === 2 ? 100 : progress
        }
      });

      // Reset
      setTitle('');
      setSelectedProjectId(null);
      setSelectedAssigneeId(null);
      setPriority(1);
      setStatus(0);
      setDeadlineStr('');
      setProgress(0);
      setModalVisible(false);

      if (Platform.OS === 'web') {
        window.alert('任务新建并同步成功！');
      } else {
        Alert.alert('成功', '任务新建并同步成功！');
      }
      fetchTasks();
    } catch (err: any) {
      const errorMsg = err.message || '新建任务失败';
      if (Platform.OS === 'web') {
        window.alert(errorMsg);
      } else {
        Alert.alert('失败', errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const getFilteredTasks = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    return tasks.filter(t => {
      if (activeTab === '全部') return true;
      if (activeTab === '今日') return t.date === todayStr;
      if (activeTab === '本周') {
        if (t.date === '无期限') return false;
        const diff = (new Date(t.date).getTime() - new Date(todayStr).getTime()) / (1000 * 3600 * 24);
        return diff >= 0 && diff <= 7;
      }
      if (activeTab === '逾期') {
        if (t.date === '无期限') return false;
        return !t.done && new Date(t.date).getTime() < new Date(todayStr).getTime();
      }
      return true;
    });
  };

  const filtered = getFilteredTasks();
  const activeTasks = filtered.filter(t => !t.done);
  const completedTasks = filtered.filter(t => t.done);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="任务管理" actionIcon="search" />
      
      <View style={styles.tabs}>
        {tabs.map((tab, i) => (
          <TouchableOpacity 
            key={i} 
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
          <Text style={styles.sectionTitle}>进行中 ({activeTasks.length})</Text>
          {activeTasks.length === 0 ? (
            <View style={{ padding: 16, backgroundColor: '#fff', borderRadius: 12, marginBottom: 16, alignItems: 'center' }}>
              <Text style={{ color: '#9ca3af', fontSize: 13 }}>暂无进行中的任务</Text>
            </View>
          ) : (
            activeTasks.map(t => (
              <TaskCard key={t.id} {...t} onToggle={() => handleToggleTask(t.id, t.done)} />
            ))
          )}

          <Text style={[styles.sectionTitle, { marginTop: 10 }]}>已完成 ({completedTasks.length})</Text>
          {completedTasks.length === 0 ? (
            <View style={{ padding: 16, backgroundColor: '#fff', borderRadius: 12, marginBottom: 16, alignItems: 'center' }}>
              <Text style={{ color: '#9ca3af', fontSize: 13 }}>暂无已完成的任务</Text>
            </View>
          ) : (
            completedTasks.map(t => (
              <TaskCard key={t.id} {...t} onToggle={() => handleToggleTask(t.id, t.done)} />
            ))
          )}
        </ScrollView>
      )}

      <TouchableOpacity style={styles.fab} onPress={handleFabClick} activeOpacity={0.8}>
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      {/* 新建任务 Form Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>新建任务</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.formScroll}>
              <Text style={styles.formLabel}>任务名称 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="请输入任务名称" 
                placeholderTextColor="#9ca3af"
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.formLabel}>所属项目 *</Text>
              <View style={styles.chipWrapper}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                  {projects.map(p => {
                    const isSelected = selectedProjectId === p.id;
                    return (
                      <TouchableOpacity 
                        key={p.id} 
                        style={[styles.chip, isSelected && styles.chipActive]} 
                        onPress={() => setSelectedProjectId(p.id)}
                      >
                        <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{p.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              <Text style={styles.formLabel}>负责人 *</Text>
              <View style={styles.chipWrapper}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                  {users.map(u => {
                    const isSelected = selectedAssigneeId === u.id;
                    return (
                      <TouchableOpacity 
                        key={u.id} 
                        style={[styles.chip, isSelected && styles.chipActive]} 
                        onPress={() => setSelectedAssigneeId(u.id)}
                      >
                        <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{u.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              <Text style={styles.formLabel}>优先级 *</Text>
              <View style={styles.formRow}>
                {[{ val: 0, label: '高', color: '#ef4444' }, { val: 1, label: '中', color: '#f59e0b' }, { val: 2, label: '低', color: '#3b82f6' }].map(item => {
                  const isSelected = priority === item.val;
                  return (
                    <TouchableOpacity 
                      key={item.val} 
                      style={[styles.pill, isSelected && { backgroundColor: item.color, borderColor: item.color }]} 
                      onPress={() => setPriority(item.val)}
                    >
                      <Text style={[styles.pillText, isSelected && styles.pillTextActive]}>{item.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.formLabel}>截止日期 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="格式: YYYY-MM-DD" 
                placeholderTextColor="#9ca3af"
                value={deadlineStr}
                onChangeText={setDeadlineStr}
              />

              <Text style={styles.formLabel}>状态 *</Text>
              <View style={styles.formRow}>
                {[{ val: 0, label: '待开始' }, { val: 1, label: '进行中' }, { val: 2, label: '已完成' }].map(item => {
                  const isSelected = status === item.val;
                  return (
                    <TouchableOpacity 
                      key={item.val} 
                      style={[styles.pill, isSelected && styles.pillActive]} 
                      onPress={() => setStatus(item.val)}
                    >
                      <Text style={[styles.pillText, isSelected && styles.pillTextActive]}>{item.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.formActions}>
                <TouchableOpacity style={[styles.btn, styles.btnCancel]} onPress={() => setModalVisible(false)}>
                  <Text style={styles.btnCancelText}>取消</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, styles.btnSubmit]} onPress={handleSubmitTask}>
                  <Text style={styles.btnSubmitText}>保存并同步</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function TaskCard({ done, title, date, user, onToggle }: any) {
  return (
    <View style={styles.card}>
      <TouchableOpacity 
        style={[styles.check, done && styles.checkDone]} 
        onPress={onToggle}
        activeOpacity={0.7}
      >
        {done && <Ionicons name="checkmark" size={16} color="#fff" />}
      </TouchableOpacity>
      <View style={styles.info}>
        <Text style={[styles.title, done && styles.titleDone]}>{title}</Text>
        <View style={styles.meta}>
          <View style={styles.tag}><Ionicons name="calendar-outline" size={12} color="#6b7280" /><Text style={styles.tagText}>{date}</Text></View>
          <View style={styles.tag}><Ionicons name="person-outline" size={12} color="#6b7280" /><Text style={styles.tagText}>{user}</Text></View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  tabActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  tabText: {
    fontSize: 12,
    color: '#374151',
  },
  tabTextActive: {
    color: '#fff',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkDone: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 4,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: '#9ca3af',
  },
  meta: {
    flexDirection: 'row',
    gap: 12,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  tagText: {
    fontSize: 11,
    color: '#6b7280',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 40,
    width: 52,
    height: 52,
    backgroundColor: '#4f46e5',
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4f46e5',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingBottom: 12,
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  formScroll: {
    marginBottom: 10,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginTop: 12,
    marginBottom: 6,
  },
  formInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1f2937',
  },
  chipWrapper: {
    flexDirection: 'row',
  },
  chipScroll: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 14,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  chipActive: {
    backgroundColor: '#eef2ff',
    borderColor: '#4f46e5',
  },
  chipText: {
    fontSize: 12,
    color: '#4b5563',
  },
  chipTextActive: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  formRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  pillActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  pillText: {
    fontSize: 13,
    color: '#4b5563',
  },
  pillTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    marginBottom: 16,
  },
  btn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  btnCancel: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  btnCancelText: {
    fontSize: 14,
    color: '#4b5563',
    fontWeight: '500',
  },
  btnSubmit: {
    backgroundColor: '#4f46e5',
  },
  btnSubmitText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  }
});
