import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, ActivityIndicator, Alert, TouchableOpacity, Modal, TextInput, Platform } from 'react-native';
import NavHeader from '../components/NavHeader';
import { request } from '../utils/request';
import { useStore } from '../store/useStore';

export default function HandoverScreen() {
  const { user } = useStore();
  const [handovers, setHandovers] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [selectedHandover, setSelectedHandover] = useState<any>(null);
  const [targetUserId, setTargetUserId] = useState<number | null>(null);
  const [content, setContent] = useState('');

  const fetchData = async () => {
    if (!user) return;
    try {
      const [initiatedData, receivedData, userData] = await Promise.all([
        request(`/api/handovers?fromUserId=${user.id}`),
        request(`/api/handovers?toUserId=${user.id}`),
        request('/api/users')
      ]);
      // Remove duplicates just in case someone handovers to themselves
      const allMap = new Map();
      (initiatedData || []).forEach((h: any) => allMap.set(h.id, h));
      (receivedData || []).forEach((h: any) => allMap.set(h.id, h));
      
      setHandovers(Array.from(allMap.values()));
      setUsers(userData || []);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const myInitiated = handovers.filter(h => h.fromUserId === user?.id);
  const myReceived = handovers.filter(h => h.toUserId === user?.id);

  const getStatusText = (status: number) => {
    // 0待交接/1交接中/2已完成/3被驳回
    if (status === 0) return '待交接';
    if (status === 1) return '交接中';
    if (status === 2) return '已完成';
    return '被驳回';
  };

  const getStatusColor = (status: number) => {
    if (status === 2) return { bg: '#d1fae5', text: '#059669' };
    if (status === 3) return { bg: '#fee2e2', text: '#ef4444' };
    return { bg: '#fef3c7', text: '#d97706' };
  };

  const openConfirmModal = (h: any) => {
    setSelectedHandover(h);
    setConfirmModalVisible(true);
  };

  const executeConfirmHandover = async () => {
    if (!selectedHandover) return;
    try {
      await request(`/api/handovers/${selectedHandover.id}`, {
        method: 'PUT',
        body: { ...selectedHandover, status: 2 } // 2 is completed
      });
      setConfirmModalVisible(false);
      setSelectedHandover(null);
      if (Platform.OS === 'web') {
        window.alert('确认交接成功！');
      } else {
        Alert.alert('提示', '确认交接成功！');
      }
      fetchData();
    } catch (err: any) {
      if (Platform.OS === 'web') {
        window.alert(err.message || '操作失败');
      } else {
        Alert.alert('提示', err.message || '操作失败');
      }
    }
  };

  const handleCreateHandover = async () => {
    if (!targetUserId) {
      Alert.alert('提示', '请选择接收人');
      return;
    }
    if (!content.trim()) {
      Alert.alert('提示', '请输入交接内容');
      return;
    }
    try {
      await request('/api/handovers', {
        method: 'POST',
        body: {
          fromUserId: user?.id,
          toUserId: targetUserId,
          content: content,
          status: 0 // 0 means pending
        }
      });
      Alert.alert('提示', '交接发起成功！');
      setShowAddModal(false);
      setTargetUserId(null);
      setContent('');
      fetchData();
    } catch (err: any) {
      Alert.alert('提示', err.message || '操作失败');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="工作交接" actionIcon="add" onRefresh={fetchData} onActionPress={() => setShowAddModal(true)} />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
          <Text style={styles.sectionTitle}>我发起的交接 ({myInitiated.length})</Text>
          {myInitiated.length === 0 ? (
            <Text style={styles.emptyText}>暂无发起的交接</Text>
          ) : (
            myInitiated.map(h => {
              const statusStyle = getStatusColor(h.status);
              return (
                <View key={h.id} style={styles.card}>
                  <View style={styles.header}>
                    <Text style={styles.title}>工作交接单</Text>
                    <View style={[styles.statusTag, { backgroundColor: statusStyle.bg }]}>
                      <Text style={{ color: statusStyle.text, fontSize: 11 }}>{getStatusText(h.status)}</Text>
                    </View>
                  </View>
                  <View style={styles.info}>
                    <View style={styles.row}>
                      <Text style={styles.label}>接收人:</Text>
                      <Text style={styles.val}>{h.toUserName || '未指定'}</Text>
                    </View>
                    <View style={styles.row}>
                      <Text style={styles.label}>交接内容:</Text>
                      <Text style={styles.val}>{h.content || '无'}</Text>
                    </View>
                    <View style={styles.row}>
                      <Text style={styles.label}>发起时间:</Text>
                      <Text style={styles.val}>{h.createdAt ? h.createdAt.split('T')[0] : ''}</Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}

          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>我接收的交接 ({myReceived.length})</Text>
          {myReceived.length === 0 ? (
            <Text style={styles.emptyText}>暂无接收的交接</Text>
          ) : (
            myReceived.map(h => {
              const statusStyle = getStatusColor(h.status);
              return (
                <View key={h.id} style={styles.card}>
                  <View style={styles.header}>
                    <Text style={styles.title}>工作交接单</Text>
                    <View style={[styles.statusTag, { backgroundColor: statusStyle.bg }]}>
                      <Text style={{ color: statusStyle.text, fontSize: 11 }}>{getStatusText(h.status)}</Text>
                    </View>
                  </View>
                  <View style={styles.info}>
                    <View style={styles.row}>
                      <Text style={styles.label}>交接人:</Text>
                      <Text style={styles.val}>{h.fromUserName || '交接人'}</Text>
                    </View>
                    <View style={styles.row}>
                      <Text style={styles.label}>交接内容:</Text>
                      <Text style={styles.val}>{h.content || '无'}</Text>
                    </View>
                    <View style={styles.row}>
                      <Text style={styles.label}>发起时间:</Text>
                      <Text style={styles.val}>{h.createdAt ? h.createdAt.split('T')[0] : ''}</Text>
                    </View>
                  </View>
                  {h.status !== 2 && (
                    <TouchableOpacity style={styles.confirmBtn} onPress={() => openConfirmModal(h)}>
                      <Text style={styles.confirmBtnText}>确认并完成交接</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })
          )}
        </ScrollView>
      )}

      {/* Add Handover Modal */}
      <Modal visible={showAddModal} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>发起工作交接</Text>

            <Text style={styles.modalLabel}>选择接收人</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 10, maxHeight: 40 }}>
              {users.filter(u => u.id !== user?.id).map(u => (
                <TouchableOpacity 
                  key={u.id} 
                  style={[styles.userChip, targetUserId === u.id && styles.userChipActive]}
                  onPress={() => setTargetUserId(u.id)}
                >
                  <Text style={[styles.userChipText, targetUserId === u.id && { color: '#fff' }]}>{u.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.modalLabel}>交接内容</Text>
            <TextInput
              style={styles.inputArea}
              placeholder="请输入交接内容..."
              multiline
              textAlignVertical="top"
              value={content}
              onChangeText={setContent}
            />

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setShowAddModal(false)}>
                <Text style={styles.modalBtnCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnOk} onPress={handleCreateHandover}>
                <Text style={styles.modalBtnOkText}>提交</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Confirm Handover Modal */}
      <Modal visible={confirmModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>确认交接</Text>
            <Text style={{ fontSize: 15, color: '#4b5563', marginBottom: 24, textAlign: 'center', lineHeight: 22 }}>
              您确定要确认并完成此工作交接吗？{'\n'}确认后状态将不可撤销。
            </Text>
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setConfirmModalVisible(false)}>
                <Text style={styles.modalBtnCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnOk} onPress={executeConfirmHandover}>
                <Text style={styles.modalBtnOkText}>确定完成</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
  },
  emptyText: {
    color: '#9ca3af',
    fontSize: 13,
    paddingVertical: 8,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
    marginRight: 8,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  info: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  label: {
    color: '#9ca3af',
    fontSize: 13,
    minWidth: 60,
  },
  val: {
    color: '#6b7280',
    fontSize: 13,
    flex: 1,
  },
  confirmBtn: {
    marginTop: 14,
    backgroundColor: '#4f46e5',
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '500',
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
    marginBottom: 20,
    textAlign: 'center',
  },
  modalLabel: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
    marginTop: 10,
  },
  userChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    marginRight: 10,
    height: 36,
    justifyContent: 'center',
  },
  userChipActive: {
    backgroundColor: '#4f46e5',
  },
  userChipText: {
    fontSize: 13,
    color: '#4b5563',
  },
  inputArea: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    height: 100,
    padding: 12,
    marginTop: 10,
    marginBottom: 20,
    fontSize: 14,
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 12,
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
  }
});
