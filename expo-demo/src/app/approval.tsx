import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert, Platform, ActivityIndicator, TextInput, Modal } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import NavHeader from '../components/NavHeader';
import { useStore } from '../store/useStore';
import { request } from '../utils/request';
import { Ionicons } from '@expo/vector-icons';

export default function ApprovalScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'待我审批' | '我已发起' | '我已审批'>('待我审批');
  const tabs: ('待我审批' | '我已发起' | '我已审批')[] = ['待我审批', '我已发起', '我已审批'];
  
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);

  // Custom Confirm Modal
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [confirmActionData, setConfirmActionData] = useState<{id: number, action: 'agree' | 'reject'} | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Security Verification State for Salary Sign
  const [verifyModalVisible, setVerifyModalVisible] = useState(false);
  const [pin, setPin] = useState('');
  const [pendingActionData, setPendingActionData] = useState<{id: number, action: 'agree' | 'reject'} | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [type, setType] = useState('LEAVE'); // LEAVE, EXPENSE, TRAVEL, OVERTIME, PURCHASE, SEAL
  const [reason, setReason] = useState('');
  const [selectedApproverIds, setSelectedApproverIds] = useState<number[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [titleError, setTitleError] = useState(false);
  const [reasonError, setReasonError] = useState(false);
  
  // Toast State
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => {
      setToastVisible(false);
    }, 2000);
  };

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      let res: any[] = [];
      if (activeTab === '待我审批') {
        res = await request('/api/approval/list?isTodo=true');
      } else if (activeTab === '我已发起') {
        res = await request('/api/approval/list?isTodo=false');
      } else {
        const allRes = await request('/api/approval/list');
        res = allRes.filter((item: any) => item.status !== 0); // Completed/Approved/Rejected
      }

      const formatted = res.map((item: any) => {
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
          '薪资发放': '薪资发放',
          '签收薪资': '签收薪资',
        };

        const statusLabels = ['待审批', '已通过', '已拒绝'];

        let descText = [item.content || '暂无描述'];
        try {
          if (item.content) {
            const parsed = JSON.parse(item.content);
            if (parsed.reason) descText = [parsed.reason];
            else if (parsed.remark) descText = [parsed.remark];
          }
        } catch(e) {}

        return {
          id: item.id,
          type: typeLabels[item.type] || item.type,
          color: typeColors[item.type] || '#4f46e5',
          bg: typeBgs[item.type] || '#eef2ff',
          time: item.createdAt ? item.createdAt.substring(0, 16).replace('T', ' ') : '',
          title: item.title,
          desc: descText,
          user: item.applicantName ? `${item.applicantName} · ${item.deptName || '部门'}` : '员工',
          status: statusLabels[item.status] || '待审批'
        };
      });

      setList(formatted);
    } catch (err: any) {
      console.error('Failed to fetch approvals:', err);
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
      fetchApprovals();
      fetchUsers();
    }, [activeTab])
  );

  const openConfirmModal = (id: number, action: 'agree' | 'reject', type: string) => {
    if (type === '签收薪资') {
      setPendingActionData({ id, action });
      setVerifyModalVisible(true);
    } else {
      setConfirmActionData({ id, action });
      setConfirmModalVisible(true);
    }
  };

  const handleVerify = () => {
    if (pin === '1234') {
      setVerifyModalVisible(false);
      setPin('');
      if (pendingActionData) {
        setConfirmActionData(pendingActionData);
        setConfirmModalVisible(true);
        setPendingActionData(null);
      }
    } else {
      showToast('密码错误，默认密码为1234');
    }
  };

  const executeAction = async () => {
    if (!confirmActionData) return;
    const { id, action } = confirmActionData;
    
    setActionLoading(true);
    try {
      await request(`/api/approval/${id}/approve`, {
        method: 'POST',
        body: {
          result: action === 'agree' ? 1 : 2,
          comment: action === 'agree' ? '手机端审批通过' : '手机端拒绝'
        }
      });
      
      setConfirmModalVisible(false);
      
      showToast(`已成功${action === 'agree' ? '同意' : '拒绝'}`);
      
      fetchApprovals();
    } catch (err: any) {
      const errorMsg = err.message || '操作失败';
      showToast(errorMsg);
    } finally {
      setActionLoading(false);
    }
  };

  const toggleApprover = (id: number) => {
    if (selectedApproverIds.includes(id)) {
      setSelectedApproverIds(selectedApproverIds.filter(x => x !== id));
    } else {
      setSelectedApproverIds([...selectedApproverIds, id]);
    }
  };

  const handleSubmitApproval = async () => {
    let hasError = false;
    if (!title.trim()) {
      setTitleError(true);
      hasError = true;
    } else {
      setTitleError(false);
    }
    if (!reason.trim()) {
      setReasonError(true);
      hasError = true;
    } else {
      setReasonError(false);
    }

    if (hasError) {
      return;
    }

    if (selectedApproverIds.length === 0) {
      showToast('请选择至少一个审批人！');
      return;
    }

    try {
      setLoading(true);
      await request('/api/approval/submit', {
        method: 'POST',
        body: {
          title,
          type,
          content: JSON.stringify({ reason }),
          approverIds: selectedApproverIds
        }
      });

      // Reset
      setTitle('');
      setType('LEAVE');
      setReason('');
      setTitleError(false);
      setReasonError(false);
      setSelectedApproverIds([]);
      setModalVisible(false);

      if (Platform.OS === 'web') {
        window.alert('提审成功！');
      } else {
        Alert.alert('成功', '提审成功！');
      }
      fetchApprovals();
    } catch (err: any) {
      const errorMsg = err.message || '提交审批失败';
      if (Platform.OS === 'web') {
        window.alert(errorMsg);
      } else {
        Alert.alert('错误', errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = async () => {
    setTitle('');
    setReason('');
    setTitleError(false);
    setReasonError(false);
    setSelectedApproverIds([]);
    await fetchUsers(); // 确保完全拉取最新数据后再打开弹窗
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="审批中心" actionIcon="add" onActionPress={openCreateModal} onRefresh={fetchApprovals} />
      
      <View style={styles.tabs}>
        {tabs.map((tab, i) => (
          <TouchableOpacity 
            key={i} 
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
          {list.length === 0 ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Text style={{ color: '#9ca3af' }}>暂无{activeTab}的数据</Text>
            </View>
          ) : (
            list.map((item) => (
              <View key={item.id} style={styles.card}>
                <View style={styles.top}>
                  <View style={[styles.type, { backgroundColor: item.bg }]}>
                    <Text style={{ color: item.color, fontSize: 11, fontWeight: '500' }}>{item.type}</Text>
                  </View>
                  <Text style={styles.time}>{item.time}</Text>
                </View>
                <Text style={styles.title}>{item.title}</Text>
                <View style={styles.desc}>
                  {item.desc.map((d: string, i: number) => <Text key={i} style={styles.descText}>{d}</Text>)}
                </View>
                <View style={styles.footer}>
                  <View style={styles.user}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{item.user ? item.user[0] : '员'}</Text>
                    </View>
                    <Text style={styles.name}>{item.user}</Text>
                  </View>
                  {activeTab === '待我审批' ? (
                    <View style={styles.actions}>
                      <TouchableOpacity style={[styles.btn, styles.reject]} onPress={() => openConfirmModal(item.id, 'reject', item.type)}>
                        <Text style={styles.rejectText}>拒绝</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.btn, styles.agree]} onPress={() => openConfirmModal(item.id, 'agree', item.type)}>
                        <Text style={styles.agreeText}>同意</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <Text style={{ fontSize: 13, color: '#9ca3af' }}>{item.status}</Text>
                  )}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* 发起审批 Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>发起审批申请</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.formScroll}>
              <Text style={styles.formLabel}>审批标题 *</Text>
              <TextInput 
                style={[styles.formInput, titleError && styles.formInputError]} 
                placeholder="请输入审批主题，例如: 赵铁柱的请假申请" 
                placeholderTextColor="#9ca3af"
                value={title}
                onChangeText={(text) => {
                  setTitle(text);
                  if (text.trim()) setTitleError(false);
                }}
              />
              {titleError && <Text style={styles.errorText}>必填，不能为空</Text>}

              <Text style={styles.formLabel}>审批类别 *</Text>
              <View style={styles.formGrid}>
                {[
                  { key: 'LEAVE', label: '请假' },
                  { key: 'EXPENSE', label: '报销' },
                  { key: 'TRAVEL', label: '出差' },
                  { key: 'OVERTIME', label: '加班' },
                  { key: 'PURCHASE', label: '采购' },
                  { key: 'SEAL', label: '印章' }
                ].map((item) => {
                  const isSelected = type === item.key;
                  return (
                    <TouchableOpacity 
                      key={item.key} 
                      style={[styles.pill, isSelected && styles.pillActive]} 
                      onPress={() => setType(item.key)}
                    >
                      <Text style={[styles.pillText, isSelected && styles.pillTextActive]}>{item.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.formLabel}>申请详情 / 原因说明 *</Text>
              <TextInput 
                style={[styles.formInput, { height: 100, textAlignVertical: 'top' }, reasonError && styles.formInputError]} 
                placeholder="详细描述理由，若是报销请写明金额和用途" 
                placeholderTextColor="#9ca3af"
                multiline
                numberOfLines={4}
                value={reason}
                onChangeText={(text) => {
                  setReason(text);
                  if (text.trim()) setReasonError(false);
                }}
              />
              {reasonError && <Text style={styles.errorText}>必填，不能为空</Text>}

              <Text style={styles.formLabel}>选择审批人 (多选) *</Text>
              <View style={styles.chipWrapper}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                  {users.map(u => {
                    const isSelected = selectedApproverIds.includes(u.id);
                    return (
                      <TouchableOpacity 
                        key={u.id} 
                        style={[styles.chip, isSelected && styles.chipActive]} 
                        onPress={() => toggleApprover(u.id)}
                      >
                        <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{u.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              <View style={styles.formActions}>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={() => setModalVisible(false)}>
                  <Text style={styles.btnCancelText}>取消</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnSubmit]} onPress={handleSubmitApproval}>
                  <Text style={styles.btnSubmitText}>保存并提审</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
      {/* 确认审批 Modal */}
      <Modal
        visible={confirmModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmContent}>
            <View style={styles.confirmIconBox}>
              <Ionicons 
                name={confirmActionData?.action === 'agree' ? "checkmark-circle" : "close-circle"} 
                size={48} 
                color={confirmActionData?.action === 'agree' ? "#10b981" : "#ef4444"} 
              />
            </View>
            <Text style={styles.confirmTitle}>
              确认{confirmActionData?.action === 'agree' ? '同意' : '拒绝'}
            </Text>
            <Text style={styles.confirmDesc}>
              您确定要{confirmActionData?.action === 'agree' ? '同意' : '拒绝'}此审批申请吗？此操作不可撤销。
            </Text>
            
            <View style={styles.confirmActions}>
              <TouchableOpacity 
                style={styles.confirmBtnCancel} 
                onPress={() => setConfirmModalVisible(false)}
                disabled={actionLoading}
              >
                <Text style={styles.confirmBtnCancelText}>取消</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.confirmBtnSubmit, 
                  confirmActionData?.action === 'agree' ? { backgroundColor: '#10b981' } : { backgroundColor: '#ef4444' }
                ]} 
                onPress={executeAction}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.confirmBtnSubmitText}>
                    确定{confirmActionData?.action === 'agree' ? '同意' : '拒绝'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 验证密码 Modal */}
      <Modal visible={verifyModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { alignItems: 'center' }]}>
            <Text style={styles.modalTitle}>二次身份验证</Text>
            <Text style={{ fontSize: 14, color: '#6b7280', marginBottom: 20 }}>请输入您的 4 位查询密码 (默认: 1234)</Text>
            <TextInput
              style={{ width: '100%', height: 50, backgroundColor: '#f3f4f6', borderRadius: 12, textAlign: 'center', fontSize: 24, letterSpacing: 16, color: '#4f46e5', fontWeight: 'bold', marginBottom: 24 }}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              value={pin}
              onChangeText={setPin}
              autoFocus
            />
            <View style={{ flexDirection: 'row', width: '100%', gap: 12 }}>
              <TouchableOpacity style={{ flex: 1, height: 44, borderRadius: 22, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center' }} onPress={() => setVerifyModalVisible(false)}>
                <Text style={{ color: '#4b5563', fontSize: 15, fontWeight: '600' }}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1, height: 44, borderRadius: 22, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center' }} onPress={handleVerify}>
                <Text style={{ color: '#fff', fontSize: 15, fontWeight: '600' }}>验证</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Toast */}
      {toastVisible && (
        <View style={styles.toastContainer}>
          <View style={styles.toastBox}>
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    top: '10%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
  },
  toastBox: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingHorizontal: 16,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    position: 'relative',
  },
  tabActive: {
    borderBottomWidth: 3,
    borderBottomColor: '#4f46e5',
  },
  tabText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  tabTextActive: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  type: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  time: {
    fontSize: 11,
    color: '#9ca3af',
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 6,
  },
  desc: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 10,
  },
  descText: {
    fontSize: 12,
    color: '#6b7280',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  user: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e0e7ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 11,
    color: '#4f46e5',
    fontWeight: '600',
  },
  name: {
    fontSize: 13,
    color: '#374151',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  btn: {
    paddingVertical: 4,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  reject: {
    backgroundColor: '#fee2e2',
  },
  agree: {
    backgroundColor: '#d1fae5',
  },
  rejectText: {
    fontSize: 12,
    color: '#dc2626',
  },
  agreeText: {
    fontSize: 12,
    color: '#059669',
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
    maxHeight: '80%',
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
  formGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
    marginBottom: 8,
  },
  pill: {
    width: '30%',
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
  chipWrapper: {
    flexDirection: 'row',
    marginTop: 4,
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
  },
  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  confirmContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    width: '100%',
    padding: 24,
    alignItems: 'center',
  },
  confirmIconBox: {
    marginBottom: 16,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  confirmDesc: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  confirmBtnCancel: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmBtnCancelText: {
    color: '#4b5563',
    fontWeight: '600',
    fontSize: 14,
  },
  confirmBtnSubmit: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmBtnSubmitText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  formInputError: {
    borderColor: '#ef4444',
    borderWidth: 1,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 2,
    fontWeight: '500'
  }
});
