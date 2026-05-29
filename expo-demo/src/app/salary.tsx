import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, ActivityIndicator, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import NavHeader from '../components/NavHeader';
import { request } from '../utils/request';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store/useStore';

export default function SalaryScreen() {
  const { user } = useStore();
  const [salaries, setSalaries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  
  // Security Verification State
  const [isVerified, setIsVerified] = useState(false);
  const [verifyModal, setVerifyModal] = useState(false);
  const [pin, setPin] = useState('');

  const fetchSalaries = async () => {
    try {
      const data = await request(user?.id ? `/api/salary?userId=${user.id}` : '/api/salary');
      // Filter out only salaries that are "Issued" (>=3) so employees don't see drafts
      const visible = data.filter((s: any) => s.status >= 3).sort((a: any, b: any) => b.month.localeCompare(a.month));
      setSalaries(visible || []);
    } catch (err) {
      console.error('Failed to fetch salaries', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalaries();
  }, []);

  const handleVerify = () => {
    if (pin.length === 4) {
      setIsVerified(true);
      setVerifyModal(false);
      setPin('');
    } else {
      Alert.alert('验证失败', '请输入正确的4位查询密码（演示输入任意4位数字即可）');
    }
  };

  const handleSign = async (id: number) => {
    try {
      await request(`/api/salary/${id}`, {
        method: 'PUT',
        body: {
          ...salaries[selectedIdx],
          status: 4, // 4 = 已签收
          signDate: new Date().toISOString()
        }
      });
      Alert.alert('签收成功', '您已确认本月工资明细无误。');
      fetchSalaries();
    } catch (err) {
      Alert.alert('签收失败', '网络请求错误');
    }
  };

  const activeSalary = salaries[selectedIdx];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="我的薪资单" actionIcon="shield-checkmark-outline" onRefresh={fetchSalaries} />
      
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : salaries.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="document-text-outline" size={48} color="#cbd5e1" style={{ marginBottom: 16 }} />
          <Text style={{ color: '#9ca3af' }}>本月暂无已发放的工资单</Text>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          {/* Month Tabs */}
          <View style={styles.tabsScrollWrapper}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
              {salaries.map((s, idx) => (
                <TouchableOpacity 
                  key={s.id} 
                  style={[styles.tab, selectedIdx === idx && styles.tabActive]}
                  onPress={() => setSelectedIdx(idx)}
                >
                  <Text style={[styles.tabText, selectedIdx === idx && styles.tabTextActive]}>
                    {s.month.replace('-', '年')}月
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {activeSalary && (
            <ScrollView showsVerticalScrollIndicator={false}>
              {!isVerified ? (
                <View style={styles.lockContainer}>
                  <Ionicons name="lock-closed" size={64} color="#d1d5db" />
                  <Text style={styles.lockText}>薪资数据属于敏感隐私信息</Text>
                  <Text style={styles.lockSubText}>系统已为您开启薪资保密模式</Text>
                  <TouchableOpacity style={styles.verifyBtn} onPress={() => setVerifyModal(true)}>
                    <Ionicons name="finger-print" size={20} color="#fff" />
                    <Text style={styles.verifyBtnText}>验证身份后查看</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <View style={styles.salaryHeader}>
                    <Text style={styles.salaryMonthLabel}>{activeSalary.month}月实发工资</Text>
                    <Text style={styles.salaryTotal}>¥ {(activeSalary.netSalary || activeSalary.netPay || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</Text>
                    <View style={[styles.tag, activeSalary.status === 4 && styles.tagSuccess]}>
                      <Text style={[styles.tagText, activeSalary.status === 4 && styles.tagTextSuccess]}>
                        {activeSalary.status === 4 ? '✔ 已签收' : '待签收'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.card}>
                    <View style={styles.cardHeader}>
                      <Ionicons name="cash-outline" size={18} color="#d97706" />
                      <Text style={styles.cardTitle}>应发项目 (税前)</Text>
                    </View>
                    <View style={styles.detailList}>
                      <SalaryRow label="基本工资" val={(activeSalary.baseSalary || 0)} type="add" />
                      <SalaryRow label="岗位工资" val={(activeSalary.positionSalary || 0)} type="add" />
                      <SalaryRow label="绩效工资" val={(activeSalary.performanceSalary || 0)} type="add" />
                      <SalaryRow label="加班补贴" val={(activeSalary.overtimePay || 0)} type="add" />
                      <SalaryRow label="各类津贴" val={(activeSalary.allowances || 0)} type="add" />
                      <SalaryRow label="奖金提成" val={(activeSalary.bonus || 0)} type="add" />
                      <View style={styles.divider} />
                      <SalaryRow label="应发合计" val={(activeSalary.totalPayable || 0)} type="total" color="#d97706" />
                    </View>
                  </View>

                  <View style={styles.card}>
                    <View style={styles.cardHeader}>
                      <Ionicons name="calculator-outline" size={18} color="#dc2626" />
                      <Text style={styles.cardTitle}>代扣项目 (五险一金及个税)</Text>
                    </View>
                    <View style={styles.detailList}>
                      <SalaryRow label="养老保险 (个人)" val={(activeSalary.pensionPersonal || 0)} type="sub" />
                      <SalaryRow label="医疗保险 (个人)" val={(activeSalary.medicalPersonal || 0)} type="sub" />
                      <SalaryRow label="失业保险 (个人)" val={(activeSalary.unemploymentPersonal || 0)} type="sub" />
                      <SalaryRow label="住房公积金 (个人)" val={(activeSalary.housingFundPersonal || 0)} type="sub" />
                      <SalaryRow label="个人所得税" val={(activeSalary.personalTax || 0)} type="sub" />
                      <SalaryRow label="其他扣款" val={(activeSalary.otherDeductions || 0)} type="sub" />
                      <View style={styles.divider} />
                      <SalaryRow label="代扣合计" val={(activeSalary.totalDeductions || 0)} type="total" color="#dc2626" prefix="-" />
                    </View>
                  </View>
                  
                  {activeSalary.remarks && (
                    <View style={styles.card}>
                      <View style={styles.cardHeader}>
                        <Ionicons name="chatbox-ellipses-outline" size={18} color="#4b5563" />
                        <Text style={styles.cardTitle}>财务备注</Text>
                      </View>
                      <Text style={styles.remarksText}>{activeSalary.remarks}</Text>
                    </View>
                  )}

                  {activeSalary.status === 3 && (
                    <TouchableOpacity style={styles.signBtn} onPress={() => handleSign(activeSalary.id)}>
                      <Ionicons name="checkmark-done" size={20} color="#fff" />
                      <Text style={styles.signBtnText}>核对无误，一键签收</Text>
                    </TouchableOpacity>
                  )}
                  {activeSalary.status === 4 && (
                    <View style={styles.signedState}>
                      <Text style={styles.signedText}>您已于 {activeSalary.signDate ? activeSalary.signDate.substring(0, 10) : '近期'} 签收此工资单</Text>
                    </View>
                  )}
                  <View style={{ height: 40 }} />
                </>
              )}
            </ScrollView>
          )}
        </View>
      )}

      {/* Verify Modal */}
      <Modal visible={verifyModal} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>二次身份验证</Text>
            <Text style={styles.modalSub}>请输入您的 4 位查询密码</Text>
            <TextInput
              style={styles.pinInput}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              value={pin}
              onChangeText={setPin}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setVerifyModal(false)}>
                <Text style={styles.modalCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={handleVerify}>
                <Text style={styles.modalConfirmText}>验证</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

function SalaryRow({ label, val, type, color, prefix = '' }: { label: string, val: number, type: 'add' | 'sub' | 'total', color?: string, prefix?: string }) {
  if (val === 0 && type !== 'total') return null; // Hide empty rows
  
  let valColor = type === 'add' ? '#4b5563' : type === 'sub' ? '#ef4444' : color;
  let valPrefix = type === 'add' ? '' : type === 'sub' ? '-' : prefix;
  let fontWeight: any = type === 'total' ? '700' : '400';
  let fontSize = type === 'total' ? 15 : 14;

  return (
    <View style={styles.salaryRow}>
      <Text style={[styles.srLabel, type === 'total' && { fontWeight: '600', color: '#1f2937' }]}>{label}</Text>
      <Text style={[styles.srValue, { color: valColor, fontWeight, fontSize }]}>
        {valPrefix}¥{val.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabsScrollWrapper: { height: 50, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  tabsScroll: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8 },
  tab: { paddingHorizontal: 16, paddingVertical: 6, backgroundColor: '#f3f4f6', borderRadius: 16, marginRight: 10, height: 32 },
  tabActive: { backgroundColor: '#4f46e5' },
  tabText: { fontSize: 13, color: '#4b5563' },
  tabTextActive: { color: '#fff', fontWeight: 'bold' },
  
  lockContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  lockText: { fontSize: 16, fontWeight: '600', color: '#374151', marginTop: 16, marginBottom: 8 },
  lockSubText: { fontSize: 13, color: '#9ca3af', marginBottom: 24 },
  verifyBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4f46e5', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 24, gap: 8 },
  verifyBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },

  salaryHeader: { margin: 16, backgroundColor: '#fff', borderRadius: 16, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 2 },
  salaryMonthLabel: { fontSize: 14, color: '#6b7280' },
  salaryTotal: { fontSize: 40, fontWeight: '700', color: '#4f46e5', marginVertical: 12, fontFamily: 'System' },
  tag: { paddingVertical: 4, paddingHorizontal: 12, backgroundColor: 'rgba(217, 119, 6, 0.1)', borderRadius: 12 },
  tagText: { fontSize: 12, color: '#d97706', fontWeight: '600' },
  tagSuccess: { backgroundColor: 'rgba(16, 185, 129, 0.1)' },
  tagTextSuccess: { color: '#10b981' },

  card: { marginHorizontal: 16, marginBottom: 16, backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.03, shadowOffset: { width: 0, height: 1 }, shadowRadius: 4, elevation: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#f3f4f6', backgroundColor: '#fafafa', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#374151' },
  detailList: { padding: 16 },
  salaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  srLabel: { fontSize: 14, color: '#6b7280' },
  srValue: { fontSize: 14, fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#f3f4f6', marginVertical: 12 },
  
  remarksText: { padding: 16, fontSize: 14, color: '#4b5563', lineHeight: 20 },

  signBtn: { marginHorizontal: 16, marginTop: 8, backgroundColor: '#10b981', paddingVertical: 16, borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, shadowColor: '#10b981', shadowOpacity: 0.3, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 4 },
  signBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  signedState: { marginHorizontal: 16, marginTop: 8, paddingVertical: 16, alignItems: 'center' },
  signedText: { color: '#9ca3af', fontSize: 13 },

  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '80%', backgroundColor: '#fff', borderRadius: 20, padding: 24, alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937', marginBottom: 8 },
  modalSub: { fontSize: 14, color: '#6b7280', marginBottom: 20 },
  pinInput: { width: '100%', height: 50, backgroundColor: '#f3f4f6', borderRadius: 12, textAlign: 'center', fontSize: 24, letterSpacing: 16, color: '#4f46e5', fontWeight: 'bold', marginBottom: 24 },
  modalActions: { flexDirection: 'row', width: '100%', gap: 12 },
  modalCancel: { flex: 1, height: 44, borderRadius: 22, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center' },
  modalConfirm: { flex: 1, height: 44, borderRadius: 22, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center' },
  modalCancelText: { color: '#4b5563', fontSize: 15, fontWeight: '600' },
  modalConfirmText: { color: '#fff', fontSize: 15, fontWeight: '600' }
});
