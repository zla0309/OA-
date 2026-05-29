import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TextInput, TouchableOpacity, ActivityIndicator, Alert, Platform, Modal, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import NavHeader from '../../components/NavHeader';
import { request } from '../../utils/request';
import { useStore } from '../../store/useStore';
import { pinyin } from 'pinyin-pro';

const deptPositions: Record<string, string[]> = {
  '管理层': ['CEO', '技术总监', '市场总监', '总经理', '管理员'],
  '技术部': ['普通员工', '前端开发工程师', '后端开发工程师', '测试工程师', 'UI设计师', '运维工程师', '部门经理'],
  '市场部': ['普通员工', '市场策划', '销售经理', '大客户经理', '商务拓展', '部门经理'],
};

export default function ContactsScreen() {
  const [expandedDept, setExpandedDept] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user } = useStore();

  // Add Contact Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newDept, setNewDept] = useState('技术部');
  const [newRole, setNewRole] = useState('普通员工');
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Call Confirmation Modal State
  const [showCallModal, setShowCallModal] = useState(false);
  const [callPerson, setCallPerson] = useState<any>(null);

  const fetchDepartmentsAndUsers = async () => {
    setLoading(true);
    try {
      const deptsRes = await request('/api/departments');
      setDepartments(deptsRes || []);
      
      const res = await request('/api/users');
      const filteredUsers = (res || []).filter((u: any) => u.id !== user?.id && u.name !== user?.name);
      setUsers(filteredUsers);
      
      // Expand first department by default if available
      if (filteredUsers.length > 0) {
        const firstDept = filteredUsers[0].deptName || '其他';
        setExpandedDept(firstDept);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartmentsAndUsers();
  }, []);

  const handleCreateContact = async () => {
    setErrorMsg(''); // clear previous error
    const showAlert = (msg: string, isSuccess = false) => {
      if (Platform.OS === 'web') {
        if (isSuccess) {
          setTimeout(() => window.alert(msg), 100);
        } else {
          setErrorMsg(msg);
        }
      } else {
        Alert.alert('提示', msg);
      }
    };

    if (!newName.trim() || !newPhone.trim()) {
      showAlert('姓名和手机号为必填项');
      return;
    }

    // Convert full name to pinyin
    const namePinyin = pinyin(newName.trim(), { toneType: 'none', type: 'string' }).replace(/\s+/g, '').toLowerCase();
    
    if (!namePinyin) {
      showAlert('暂时无法识别该姓名的拼音，请更换常见的真实姓名测试！');
      return;
    }

    const isDuplicate = users.some(u => u.username === namePinyin || u.name === newName.trim());
    if (isDuplicate) {
      showAlert('请不要重复添加！该真实姓名或生成的拼音账号已存在系统中。');
      return;
    }

    const targetDept = newDept || '技术部';
    const targetRole = newRole || '普通员工';
    const foundDept = departments.find(d => d.name === targetDept);
    const resolvedDeptId = foundDept ? foundDept.id : null;
    const resolvedRoleId = targetRole === '管理员' || targetRole === 'CEO' ? 1 : 2;

    try {
      await request('/api/auth/register', {
        method: 'POST',
        body: {
          name: newName.trim(),
          phone: newPhone,
          deptId: resolvedDeptId,
          roleId: resolvedRoleId,
          username: namePinyin,
          password: '123456',
          status: 1,
          position: targetRole,
          empNo: `EMP${Math.floor(Math.random() * 9000) + 1000}`
        }
      });
      setShowAddModal(false);
      setNewName('');
      setNewPhone('');
      setNewDept('技术部');
      setNewRole('普通员工');
      showAlert(`添加成功！已自动注册账号：${namePinyin}，密码：123456`, true);
      fetchDepartmentsAndUsers();
    } catch (err: any) {
      showAlert('添加失败或账号已被占用，请不要重复添加');
    }
  };

  // Group users by department name
  const departmentsMap: Record<string, any[]> = {};
  users.forEach(u => {
    const dept = u.deptName || '其他';
    if (!departmentsMap[dept]) {
      departmentsMap[dept] = [];
    }
    departmentsMap[dept].push(u);
  });

  const depts = Object.keys(departmentsMap).map(name => ({
    name,
    count: departmentsMap[name].length,
    people: departmentsMap[name].map(u => ({
      id: u.id,
      name: u.name,
      role: u.position || u.roleName || '员工',
      phone: u.phone,
      color: (u.position || u.roleName) === '管理员' ? '#f59e0b' : (u.position || u.roleName) === '部门经理' ? '#ec4899' : '#3b82f6'
    }))
  }));

  const toggleDept = (name: string) => {
    setExpandedDept(expandedDept === name ? null : name);
  };

  const handleCall = (person: any) => {
    if (!person.phone) {
      if (Platform.OS === 'web') {
        window.alert('该员工未登记手机号');
      } else {
        Alert.alert('提示', '该员工未登记手机号');
      }
      return;
    }
    setCallPerson(person);
    setShowCallModal(true);
  };

  const executeCall = () => {
    if (callPerson && callPerson.phone) {
      Linking.openURL(`tel:${callPerson.phone}`).catch(err => {
        console.error('Failed to open dialer:', err);
      });
    }
    setShowCallModal(false);
  };

  const isAdmin = user?.roleName === '管理员';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader 
        title="通讯录" 
        actionIcon={isAdmin ? "person-add-outline" : undefined} 
        onActionPress={isAdmin ? () => { setErrorMsg(''); setShowAddModal(true); } : undefined} 
        onRefresh={fetchDepartmentsAndUsers}
      />
      
      <View style={styles.searchBar}>
        <Ionicons name="search" size={16} color="#9ca3af" />
        <TextInput 
          placeholder="搜索姓名、部门、职位" 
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

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {depts.map((dept, i) => {
            const filteredPeople = dept.people.filter(p => 
              p.name.includes(searchQuery) || p.role.includes(searchQuery)
            );
            
            if (searchQuery && filteredPeople.length === 0) return null;

            const isExpanded = expandedDept === dept.name || searchQuery.length > 0;

            return (
              <View key={i} style={styles.deptGroup}>
                <TouchableOpacity style={styles.deptHeader} onPress={() => toggleDept(dept.name)} activeOpacity={0.7}>
                  <Ionicons 
                    name={isExpanded ? "chevron-down" : "chevron-forward"} 
                    size={16} 
                    color="#9ca3af" 
                  />
                  <Text style={styles.deptName}>{dept.name}</Text>
                  <Text style={styles.deptCount}>{dept.count}人</Text>
                </TouchableOpacity>
                
                {isExpanded && (
                  <View style={styles.peopleList}>
                    {filteredPeople.map((person, j) => (
                      <TouchableOpacity key={person.id || j} style={styles.personItem}>
                        <View style={[styles.avatar, { backgroundColor: person.color }]}>
                          <Text style={styles.avatarText}>{person.name[0]}</Text>
                        </View>
                        <View style={styles.personInfo}>
                          <Text style={styles.personName}>{person.name}</Text>
                          <Text style={styles.personRole}>{person.role}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                          <TouchableOpacity style={styles.callBtn} onPress={() => router.push({ pathname: '/chat', params: { id: person.id, name: person.name } })}>
                            <Ionicons name="chatbubble-ellipses-outline" size={18} color="#4f46e5" />
                          </TouchableOpacity>
                          <TouchableOpacity style={styles.callBtn} onPress={() => handleCall(person)}>
                            <Ionicons name="call-outline" size={18} color="#4f46e5" />
                          </TouchableOpacity>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* Add Contact Modal */}
      <Modal visible={showAddModal} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>添加新员工</Text>
            
            {errorMsg ? (
              <Text style={{ color: '#ef4444', fontSize: 13, marginBottom: 12, textAlign: 'center', backgroundColor: '#fef2f2', padding: 8, borderRadius: 6 }}>
                {errorMsg}
              </Text>
            ) : null}

            <Text style={styles.modalLabel}>姓名 *</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="请输入员工真实姓名"
              value={newName}
              onChangeText={setNewName}
            />

            <Text style={styles.modalLabel}>手机号码 *</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="请输入11位手机号码"
              keyboardType="phone-pad"
              value={newPhone}
              onChangeText={setNewPhone}
            />

            <Text style={styles.modalLabel}>部门</Text>
            <TouchableOpacity 
              style={styles.dropdownHeader} 
              activeOpacity={0.7}
              onPress={() => { setShowDeptDropdown(!showDeptDropdown); setShowRoleDropdown(false); }}
            >
              <Text style={{ fontSize: 14, color: '#1f2937' }}>{newDept}</Text>
              <Ionicons name={showDeptDropdown ? "chevron-up" : "chevron-down"} size={16} color="#6b7280" />
            </TouchableOpacity>
            {showDeptDropdown && (
              <View style={styles.dropdownList}>
                {departments.map(d => (
                  <TouchableOpacity key={d.id} style={styles.dropdownItem} onPress={() => { 
                    setNewDept(d.name); 
                    setShowDeptDropdown(false); 
                    setNewRole(deptPositions[d.name] ? deptPositions[d.name][0] : '普通员工'); 
                  }}>
                    <Text style={{ fontSize: 14, color: newDept === d.name ? '#4f46e5' : '#4b5563', fontWeight: newDept === d.name ? '600' : '400' }}>{d.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={styles.modalLabel}>职位</Text>
            <TouchableOpacity 
              style={styles.dropdownHeader} 
              activeOpacity={0.7}
              onPress={() => { setShowRoleDropdown(!showRoleDropdown); setShowDeptDropdown(false); }}
            >
              <Text style={{ fontSize: 14, color: '#1f2937' }}>{newRole}</Text>
              <Ionicons name={showRoleDropdown ? "chevron-up" : "chevron-down"} size={16} color="#6b7280" />
            </TouchableOpacity>
            {showRoleDropdown && (
              <View style={styles.dropdownList}>
                {(deptPositions[newDept] || ['普通员工', '前端开发', '后端开发', '销售经理', 'HR', '财务', '管理员', '部门经理', '总监']).map(r => (
                  <TouchableOpacity key={r} style={styles.dropdownItem} onPress={() => { setNewRole(r); setShowRoleDropdown(false); }}>
                    <Text style={{ fontSize: 14, color: newRole === r ? '#4f46e5' : '#4b5563', fontWeight: newRole === r ? '600' : '400' }}>{r}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setShowAddModal(false)}>
                <Text style={styles.modalBtnCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnOk} onPress={handleCreateContact}>
                <Text style={styles.modalBtnOkText}>确定添加</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Call Confirmation Modal */}
      <Modal visible={showCallModal} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.callModalContent}>
            <View style={styles.callIconContainer}>
              <Ionicons name="call" size={28} color="#fff" />
            </View>
            
            <Text style={styles.callModalTitle}>拨打电话</Text>
            
            {callPerson ? (
              <Text style={styles.callModalDesc}>
                是否呼叫 <Text style={styles.callModalHighlight}>{callPerson.name}</Text> ({callPerson.phone})？
              </Text>
            ) : null}

            <View style={styles.callModalBtns}>
              <TouchableOpacity 
                style={styles.callModalBtnCancel} 
                activeOpacity={0.8} 
                onPress={() => setShowCallModal(false)}
              >
                <Text style={styles.callModalBtnCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.callModalBtnOk} 
                activeOpacity={0.8} 
                onPress={executeCall}
              >
                <Text style={styles.callModalBtnOkText}>拨打</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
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
  deptGroup: {
    backgroundColor: '#fff',
    marginBottom: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f3f4f6',
  },
  deptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
  },
  deptName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1f2937',
    marginLeft: 8,
    flex: 1,
  },
  deptCount: {
    fontSize: 13,
    color: '#9ca3af',
  },
  peopleList: {
    paddingLeft: 40,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  personItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingRight: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  personInfo: {
    flex: 1,
  },
  personName: {
    fontSize: 15,
    color: '#1f2937',
    marginBottom: 2,
  },
  personRole: {
    fontSize: 12,
    color: '#6b7280',
  },
  callBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e0e7ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    width: '100%',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalLabel: {
    fontSize: 13,
    color: '#4b5563',
    fontWeight: '500',
    marginTop: 10,
    marginBottom: 4,
  },
  modalInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    height: 40,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  dropdownHeader: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    height: 40,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownList: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    marginTop: 4,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  modalBtnCancel: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  modalBtnCancelText: {
    color: '#4b5563',
    fontSize: 15,
    fontWeight: '500',
  },
  modalBtnOk: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
  },
  modalBtnOkText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  callModalContent: {
    backgroundColor: '#fff',
    width: '85%',
    maxWidth: 320,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  callIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  callModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  callModalDesc: {
    fontSize: 15,
    color: '#4b5563',
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 24,
  },
  callModalHighlight: {
    fontWeight: '700',
    color: '#10b981',
  },
  callModalBtns: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  callModalBtnCancel: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  callModalBtnCancelText: {
    color: '#6b7280',
    fontSize: 15,
    fontWeight: '600',
  },
  callModalBtnOk: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 2,
  },
  callModalBtnOkText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  }
});
