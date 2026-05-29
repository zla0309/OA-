import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, ActivityIndicator, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import NavHeader from '../components/NavHeader';
import { request } from '../utils/request';
import { useStore } from '../store/useStore';
import { Ionicons } from '@expo/vector-icons';

export default function ContractScreen() {
  const router = useRouter();
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKw, setSearchKw] = useState('');
  const [selectedContract, setSelectedContract] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [modalVisible, setModalVisible] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [partyA, setPartyA] = useState('');
  const [partyB, setPartyB] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<number>(0); // 0采购合同/1销售合同/2服务合同/3劳动合同
  const [startDateStr, setStartDateStr] = useState('');
  const [endDateStr, setEndDateStr] = useState('');

  const tabs = ['全部', '采购', '销售', '服务', '劳动'];

  const fetchContracts = async () => {
    setLoading(true);
    try {
      let url = '/api/contracts';
      if (activeTab > 0) {
        url += `?type=${activeTab - 1}`;
      }
      const data = await request(url);
      setContracts(data || []);
    } catch (err) {
      console.error('Failed to fetch contracts', err);
    } finally {
      setLoading(false);
    }
  };

  // Automatically refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const token = useStore.getState().token;
      if (!token) {
        router.replace('/login');
        return;
      }
      fetchContracts();
    }, [activeTab])
  );

  const handleCreateContract = async () => {
    if (!title.trim() || !partyA.trim() || !partyB.trim() || !amount.trim()) {
      Alert.alert('提示', '请填写所有必填信息！');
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
      const currentUser = useStore.getState().user;
      const creatorId = currentUser ? currentUser.id : 1;

      await request('/api/contracts', {
        method: 'POST',
        body: {
          contractNo: `CTR-${Date.now().toString().substring(5)}`,
          title,
          partyA,
          partyB,
          amount: parseFloat(amount),
          type,
          startDate: parsedStart,
          endDate: parsedEnd,
          signDate: new Date().toISOString(),
          status: 1, // 1: 执行中
          creatorId
        }
      });

      // Reset
      setTitle('');
      setPartyA('');
      setPartyB('');
      setAmount('');
      setType(0);
      setStartDateStr('');
      setEndDateStr('');
      setModalVisible(false);

      Alert.alert('成功', '新合同录入成功，并已同步双端！');
      fetchContracts();
    } catch (err: any) {
      Alert.alert('错误', err.message || '录入失败');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    const today = new Date().toISOString().split('T')[0];
    const nextYear = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split('T')[0];
    setStartDateStr(today);
    setEndDateStr(nextYear);
    setModalVisible(true);
  };

  const filteredContracts = contracts.filter(c => 
    c.title?.toLowerCase().includes(searchKw.toLowerCase()) ||
    c.contractNo?.toLowerCase().includes(searchKw.toLowerCase()) ||
    c.partyA?.toLowerCase().includes(searchKw.toLowerCase()) ||
    c.partyB?.toLowerCase().includes(searchKw.toLowerCase())
  );

  const getStatusText = (status: number) => {
    const statusMap = ['草稿', '执行中', '已到期', '已终止'];
    return statusMap[status] || '未知';
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case 0: return { bg: '#e5e7eb', text: '#374151' }; // 草稿
      case 1: return { bg: '#d1fae5', text: '#059669' }; // 执行中
      case 2: return { bg: '#fee2e2', text: '#ef4444' }; // 已到期
      case 3: return { bg: '#fef3c7', text: '#d97706' }; // 已终止
      default: return { bg: '#e5e7eb', text: '#374151' };
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="合同管理" actionIcon="add" onActionPress={openCreateModal} onRefresh={fetchContracts} />

      {/* Tabs */}
      <View style={styles.tabs}>
        {tabs.map((tab, i) => (
          <TouchableOpacity 
            key={i} 
            style={[styles.tab, i === activeTab && styles.tabActive]}
            onPress={() => setActiveTab(i)}
          >
            <Text style={[styles.tabText, i === activeTab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color="#9ca3af" />
        <TextInput 
          style={styles.searchInput}
          placeholder="搜索合同名称、编号、合作方..."
          value={searchKw}
          onChangeText={setSearchKw}
          placeholderTextColor="#9ca3af"
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {filteredContracts.length === 0 ? (
            <View style={styles.empty}>
              <Text style={{ color: '#9ca3af' }}>暂无合同记录</Text>
            </View>
          ) : (
            filteredContracts.map(c => {
              const statusStyle = getStatusColor(c.status);
              return (
                <TouchableOpacity 
                  key={c.id} 
                  style={styles.card} 
                  onPress={() => setSelectedContract(c)}
                  activeOpacity={0.7}
                >
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{c.title}</Text>
                    <View style={[styles.statusTag, { backgroundColor: statusStyle.bg }]}>
                      <Text style={[styles.statusTagText, { color: statusStyle.text }]}>
                        {getStatusText(c.status)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.cardMeta}>合同编号: {c.contractNo}</Text>
                  <View style={styles.cardFooter}>
                    <Text style={styles.cardAmount}>
                      ¥{(c.amount || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                    </Text>
                    <Text style={styles.cardDate}>
                      {c.signDate ? c.signDate.split('T')[0] : ''}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      )}

      {/* Details Modal */}
      {selectedContract && (
        <Modal
          visible={!!selectedContract}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedContract(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>合同详情</Text>
                <TouchableOpacity onPress={() => setSelectedContract(null)}>
                  <Ionicons name="close" size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                <DetailRow label="合同名称" value={selectedContract.title} />
                <DetailRow label="合同编号" value={selectedContract.contractNo} />
                <DetailRow label="合同类型" value={tabs[selectedContract.type + 1] || '其他'} />
                <DetailRow label="甲方" value={selectedContract.partyA} />
                <DetailRow label="乙方" value={selectedContract.partyB} />
                <DetailRow label="合同金额" value={`¥${(selectedContract.amount || 0).toLocaleString()}`} />
                <DetailRow label="签订日期" value={selectedContract.signDate ? selectedContract.signDate.split('T')[0] : '-'} />
                <DetailRow label="有效期起" value={selectedContract.startDate ? selectedContract.startDate.split('T')[0] : '-'} />
                <DetailRow label="有效期止" value={selectedContract.endDate ? selectedContract.endDate.split('T')[0] : '-'} />
                <DetailRow label="创建人" value={selectedContract.creatorName || '系统管理员'} />
                <DetailRow label="备注" value={selectedContract.remark || '无'} />
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* Book Contract Form Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>录入新合同</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.formScroll}>
              <Text style={styles.formLabel}>合同名称 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="例如: 云服务采购框架协议" 
                placeholderTextColor="#9ca3af"
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.formLabel}>合同类别 *</Text>
              <View style={styles.formRow}>
                {['采购', '销售', '服务', '劳动'].map((label, idx) => {
                  const isSelected = type === idx;
                  return (
                    <TouchableOpacity 
                      key={idx} 
                      style={[styles.pill, isSelected && styles.pillActive]} 
                      onPress={() => setType(idx)}
                    >
                      <Text style={[styles.pillText, isSelected && styles.pillTextActive]}>{label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.formLabel}>甲方 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="甲方公司名称/签署人" 
                placeholderTextColor="#9ca3af"
                value={partyA}
                onChangeText={setPartyA}
              />

              <Text style={styles.formLabel}>乙方 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="乙方公司名称/签署人" 
                placeholderTextColor="#9ca3af"
                value={partyB}
                onChangeText={setPartyB}
              />

              <Text style={styles.formLabel}>合同金额 (元) *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="请输入合同总金额" 
                placeholderTextColor="#9ca3af"
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
              />

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formLabel}>有效期起 *</Text>
                  <TextInput 
                    style={styles.formInput} 
                    placeholder="YYYY-MM-DD" 
                    placeholderTextColor="#9ca3af"
                    value={startDateStr}
                    onChangeText={setStartDateStr}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formLabel}>有效期止 *</Text>
                  <TextInput 
                    style={styles.formInput} 
                    placeholder="YYYY-MM-DD" 
                    placeholderTextColor="#9ca3af"
                    value={endDateStr}
                    onChangeText={setEndDateStr}
                  />
                </View>
              </View>

              <View style={styles.formActions}>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={() => setModalVisible(false)}>
                  <Text style={styles.btnCancelText}>取消</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnSubmit]} onPress={handleCreateContract}>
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

function DetailRow({ label, value }: { label: string, value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    height: 40,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#1f2937',
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 10,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitle: {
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
  statusTagText: {
    fontSize: 10,
    fontWeight: '500',
  },
  cardMeta: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardAmount: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4f46e5',
  },
  cardDate: {
    fontSize: 12,
    color: '#6b7280',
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
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f9fafb',
  },
  detailLabel: {
    fontSize: 13,
    color: '#6b7280',
  },
  detailValue: {
    fontSize: 13,
    color: '#1f2937',
    fontWeight: '500',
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
