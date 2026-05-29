import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, ActivityIndicator, Alert, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import NavHeader from '../components/NavHeader';
import { request } from '../utils/request';
import { useStore } from '../store/useStore';

export default function ProjectScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'全部' | '进行中' | '已完成'>('全部');
  const tabs: ('全部' | '进行中' | '已完成')[] = ['全部', '进行中', '已完成'];

  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [users, setUsers] = useState<any[]>([]);

  // Form Fields
  const [name, setName] = useState('');
  const [selectedLeaderId, setSelectedLeaderId] = useState<number | null>(null);
  const [deptIds, setDeptIds] = useState('技术部');
  const [startDateStr, setStartDateStr] = useState('');
  const [endDateStr, setEndDateStr] = useState('');
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<number>(1); // Default to 进行中 (1)

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await request('/api/projects');
      const formatted = res.map((p: any) => {
        const statusMap = ['规划中', '进行中', '已完成'];
        const statusLabel = statusMap[p.status] || '进行中';
        
        return {
          id: p.id,
          name: p.name,
          desc: `${p.name} - 整体研发项目`,
          progress: p.progress || 0,
          color: p.status === 2 ? '#10b981' : '#4f46e5',
          team: `负责人: ${p.leaderName || '未知'}`,
          deadline: p.endDate ? p.endDate.split('T')[0] : '无期限',
          status: statusLabel
        };
      });
      setProjects(formatted);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await request('/api/users');
      setUsers(res || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const token = useStore.getState().token;
      if (!token) {
        router.replace('/login');
        return;
      }
      fetchProjects();
      fetchUsers();
    }, [])
  );

  const handleCreateProject = async () => {
    if (!name.trim()) {
      Alert.alert('提示', '请输入项目名称！');
      return;
    }
    if (!selectedLeaderId) {
      Alert.alert('提示', '请选择项目负责人！');
      return;
    }

    const dateReg = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateReg.test(startDateStr.trim()) || !dateReg.test(endDateStr.trim())) {
      Alert.alert('提示', '日期格式必须为 YYYY-MM-DD');
      return;
    }

    try {
      setLoading(true);
      const parsedStart = new Date(startDateStr.trim() + 'T00:00:00.000Z').toISOString();
      const parsedEnd = new Date(endDateStr.trim() + 'T00:00:00.000Z').toISOString();

      await request('/api/projects', {
        method: 'POST',
        body: {
          name,
          leaderId: selectedLeaderId,
          deptIds,
          startDate: parsedStart,
          endDate: parsedEnd,
          progress: Number(progress),
          status: Number(status)
        }
      });

      // Reset
      setName('');
      setSelectedLeaderId(null);
      setDeptIds('技术部');
      setStartDateStr('');
      setEndDateStr('');
      setProgress(0);
      setStatus(1);
      setModalVisible(false);

      Alert.alert('成功', '项目创建成功并已双端同步！');
      fetchProjects();
    } catch (err: any) {
      Alert.alert('错误', err.message || '项目创建失败');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    const today = new Date().toISOString().split('T')[0];
    const end = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0]; // +30 days
    setStartDateStr(today);
    setEndDateStr(end);
    setModalVisible(true);
  };

  const filteredProjects = projects.filter(p => activeTab === '全部' || p.status === activeTab);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="项目管理" actionIcon="add" onActionPress={openCreateModal} />
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
        {tabs.map((tab, i) => (
          <TouchableOpacity 
            key={i} 
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab}{tab === '全部' ? `(${projects.length})` : ''}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
          {filteredProjects.length === 0 ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Text style={{ color: '#9ca3af' }}>暂无{activeTab}的项目</Text>
            </View>
          ) : (
            filteredProjects.map((p) => (
              <ProjectCard key={p.id} {...p} />
            ))
          )}
        </ScrollView>
      )}

      {/* Project Form Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>新建项目</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.formScroll}>
              <Text style={styles.formLabel}>项目名称 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="例如: 智能OA系统开发" 
                placeholderTextColor="#9ca3af"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.formLabel}>项目负责人 *</Text>
              <View style={styles.chipScrollWrapper}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                  {users.map(u => {
                    const isSelected = selectedLeaderId === u.id;
                    return (
                      <TouchableOpacity 
                        key={u.id} 
                        style={[styles.chip, isSelected && styles.chipActive]} 
                        onPress={() => setSelectedLeaderId(u.id)}
                      >
                        <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{u.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              <Text style={styles.formLabel}>参与部门 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="例如: 技术部, 产品部" 
                placeholderTextColor="#9ca3af"
                value={deptIds}
                onChangeText={setDeptIds}
              />

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formLabel}>开始日期 *</Text>
                  <TextInput 
                    style={styles.formInput} 
                    placeholder="YYYY-MM-DD" 
                    placeholderTextColor="#9ca3af"
                    value={startDateStr}
                    onChangeText={setStartDateStr}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formLabel}>截止日期 *</Text>
                  <TextInput 
                    style={styles.formInput} 
                    placeholder="YYYY-MM-DD" 
                    placeholderTextColor="#9ca3af"
                    value={endDateStr}
                    onChangeText={setEndDateStr}
                  />
                </View>
              </View>

              <Text style={styles.formLabel}>初始状态 *</Text>
              <View style={styles.formRow}>
                {[{ val: 0, label: '规划中' }, { val: 1, label: '进行中' }, { val: 2, label: '已完成' }].map(item => {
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
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={() => setModalVisible(false)}>
                  <Text style={styles.btnCancelText}>取消</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnSubmit]} onPress={handleCreateProject}>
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

function ProjectCard({ name, desc, progress, color, team, deadline }: any) {
  return (
    <View style={styles.card}>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.desc}>{desc}</Text>
      
      <View style={styles.progressBox}>
        <View style={styles.pHeader}>
          <Text style={styles.pLabel}>整体进度</Text>
          <Text style={[styles.pVal, { color }]}>{progress}%</Text>
        </View>
        <View style={styles.pBarBg}>
          <View style={[styles.pBarFill, { width: `${progress}%`, backgroundColor: color }]} />
        </View>
      </View>

      <View style={styles.meta}>
        <Text style={styles.metaText}>👥 {team}</Text>
        <Text style={styles.metaText}>📅 截止: {deadline}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabsScroll: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  tabActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  tabText: {
    fontSize: 13,
    color: '#374151',
  },
  tabTextActive: {
    color: '#fff',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 6,
  },
  desc: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 10,
  },
  progressBox: {
    marginBottom: 8,
  },
  pHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  pLabel: {
    fontSize: 12,
    color: '#9ca3af',
  },
  pVal: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1f2937',
  },
  pBarBg: {
    height: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  pBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  meta: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  metaText: {
    fontSize: 11,
    color: '#9ca3af',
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
    marginBottom: 6,
  },
  chipScrollWrapper: {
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
    marginTop: 4,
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
  btnAction: {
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
