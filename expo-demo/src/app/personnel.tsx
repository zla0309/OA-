import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TextInput, TouchableOpacity, ActivityIndicator, Alert, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import NavHeader from '../components/NavHeader';
import { request } from '../utils/request';
import { useStore } from '../store/useStore';

export default function PersonnelScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [personnel, setPersonnel] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const tabs = ['全部', '在职', '试用期', '已离职'];

  // Form States
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<number>(1); // 1:男, 0:女
  const [deptId, setDeptId] = useState<number>(1); // 1:技术部
  const [position, setPosition] = useState('');
  const [status, setStatus] = useState<number>(2); // 2:试用, 1:在职/正式, 0:离职

  const fetchPersonnel = async () => {
    setLoading(true);
    try {
      const res = await request('/api/users');
      const formatted = res.map((u: any) => {
        const statuses = ['已离职', '在职', '试用期'];
        const tagClasses = ['resigned', 'active', 'probation'];
        const colors = ['#9ca3af', '#4f46e5', '#f59e0b'];
        
        return {
          id: u.id,
          name: u.name || u.username,
          dept: `${u.deptName || '未分配部门'} · ${u.position || '未分配岗位'}`,
          tag: statuses[u.status] || '在职',
          tagClass: tagClasses[u.status] || 'active',
          color: colors[u.status] || '#4f46e5',
          code: u.empNo || `EMP-${u.id}`
        };
      });
      setPersonnel(formatted);
    } catch (err) {
      console.error('Failed to fetch personnel:', err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const token = useStore.getState().token;
      if (!token) {
        router.replace('/login');
        return;
      }
      fetchPersonnel();
    }, [])
  );

  const handleCreatePersonnel = async () => {
    if (!name.trim() || !username.trim() || !phone.trim() || !position.trim()) {
      Alert.alert('提示', '请填写所有必填字段！');
      return;
    }

    try {
      setLoading(true);
      await request('/api/users', {
        method: 'POST',
        body: {
          name,
          username,
          phone,
          gender,
          deptId,
          position,
          status,
          empNo: `EMP-${Date.now().toString().substring(8)}`,
          roleId: 2, // Standard User role
          password: '12356' // Default starting password
        }
      });

      // Reset
      setName('');
      setUsername('');
      setPhone('');
      setGender(1);
      setDeptId(1);
      setPosition('');
      setStatus(2);
      setModalVisible(false);

      Alert.alert('成功', '员工入职成功，数据已双端同步！');
      fetchPersonnel();
    } catch (err: any) {
      Alert.alert('错误', err.message || '办理入职失败');
    } finally {
      setLoading(false);
    }
  };

  const filteredPersonnel = personnel.filter(p => {
    const matchTab = activeTab === '全部' || p.tag === activeTab;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.code.includes(searchQuery);
    return matchTab && matchSearch;
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="人事管理" actionIcon="add" onActionPress={() => setModalVisible(true)} />
      
      <View style={styles.searchBar}>
        <Ionicons name="search" size={16} color="#9ca3af" />
        <TextInput 
          placeholder="搜索员工姓名/工号" 
          placeholderTextColor="#9ca3af"
          style={styles.input} 
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={16} color="#9ca3af" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
        {tabs.map((tab, i) => {
          const count = personnel.filter(p => p.tag === tab).length;
          const displayTab = tab === '全部' ? `全部(${personnel.length})` : `${tab}${count > 0 ? `(${count})` : ''}`;
          
          return (
            <TouchableOpacity 
              key={i} 
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{displayTab}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
          {filteredPersonnel.length === 0 ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Text style={{ color: '#9ca3af' }}>未找到相关员工</Text>
            </View>
          ) : (
            filteredPersonnel.map((p) => (
              <PersonCard key={p.id} {...p} />
            ))
          )}
        </ScrollView>
      )}

      {/* Onboard Personnel Form Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>办理员工入职</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.formScroll}>
              <Text style={styles.formLabel}>姓名 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="请输入员工姓名" 
                placeholderTextColor="#9ca3af"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.formLabel}>登录账号 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="作为登录用户名" 
                placeholderTextColor="#9ca3af"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />

              <Text style={styles.formLabel}>手机号 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="请输入手机号" 
                placeholderTextColor="#9ca3af"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />

              <Text style={styles.formLabel}>性别 *</Text>
              <View style={styles.formRow}>
                {[{ val: 1, label: '男' }, { val: 0, label: '女' }].map(item => {
                  const isSelected = gender === item.val;
                  return (
                    <TouchableOpacity 
                      key={item.val} 
                      style={[styles.pill, isSelected && styles.pillActive]} 
                      onPress={() => setGender(item.val)}
                    >
                      <Text style={[styles.pillText, isSelected && styles.pillTextActive]}>{item.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.formLabel}>所属部门 *</Text>
              <View style={styles.formRow}>
                {[{ val: 1, label: '技术部' }, { val: 2, label: '市场部' }, { val: 3, label: '行政部' }].map(item => {
                  const isSelected = deptId === item.val;
                  return (
                    <TouchableOpacity 
                      key={item.val} 
                      style={[styles.pill, isSelected && styles.pillActive]} 
                      onPress={() => setDeptId(item.val)}
                    >
                      <Text style={[styles.pillText, isSelected && styles.pillTextActive]}>{item.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.formLabel}>岗位职位 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="例如: UI设计师, 研发工程师" 
                placeholderTextColor="#9ca3af"
                value={position}
                onChangeText={setPosition}
              />

              <Text style={styles.formLabel}>用工状态 *</Text>
              <View style={styles.formRow}>
                {[{ val: 2, label: '试用期' }, { val: 1, label: '正式在职' }].map(item => {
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
                <TouchableOpacity style={[styles.btnAction, styles.btnSubmit]} onPress={handleCreatePersonnel}>
                  <Text style={styles.btnSubmitText}>办理入职</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function PersonCard({ name, dept, tag, color, tagClass }: any) {
  return (
    <View style={styles.card}>
      <View style={[styles.avatar, { backgroundColor: color }]}>
        <Text style={styles.avatarText}>{name ? name[0] : 'U'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.dept}>{dept}</Text>
        <View style={styles.tags}>
          <View style={[
            styles.tag, 
            tagClass === 'active' ? styles.tagActive : 
            tagClass === 'probation' ? styles.tagProbation : styles.tagResigned
          ]}>
            <Text style={[
              styles.tagText, 
              tagClass === 'active' ? { color: '#059669' } : 
              tagClass === 'probation' ? { color: '#d97706' } : { color: '#6b7280' }
            ]}>{tag}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    margin: 12,
    marginHorizontal: 16,
    height: 36,
    backgroundColor: '#fff',
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 13,
  },
  tabsScroll: {
    paddingHorizontal: 16,
    paddingBottom: 8,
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
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
  },
  dept: {
    fontSize: 12,
    color: '#6b7280',
    marginVertical: 2,
  },
  tags: {
    flexDirection: 'row',
    marginTop: 6,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagActive: { backgroundColor: '#d1fae5' },
  tagProbation: { backgroundColor: '#fef3c7' },
  tagResigned: { backgroundColor: '#f3f4f6' },
  tagText: { fontSize: 11 },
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
  formRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
    marginBottom: 8,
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
