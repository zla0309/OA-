import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Modal, TextInput, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import NavHeader from '../components/NavHeader';
import { useStore } from '../store/useStore';
import { request } from '../utils/request';

export default function SecurityScreen() {
  const router = useRouter();
  const { user } = useStore();
  
  const [pwdModalVisible, setPwdModalVisible] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showOldPwd, setShowOldPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  const handleChangePassword = () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      if (Platform.OS === 'web') window.alert('请填写完整信息');
      else Alert.alert('提示', '请填写完整信息');
      return;
    }
    if (newPassword !== confirmPassword) {
      if (Platform.OS === 'web') window.alert('两次输入的新密码不一致');
      else Alert.alert('错误', '两次输入的新密码不一致');
      return;
    }
    if (newPassword.length < 6) {
      if (Platform.OS === 'web') window.alert('新密码长度不能少于 6 位');
      else Alert.alert('提示', '新密码长度不能少于 6 位');
      return;
    }

    if (Platform.OS === 'web') {
      const isConfirm = window.confirm('您确定要修改密码吗？修改后将需要重新登录。');
      if (isConfirm) {
        executeChangePassword();
      }
    } else {
      Alert.alert('二次确认', '您确定要修改密码吗？修改后将需要重新登录。', [
        { text: '取消', style: 'cancel' },
        { text: '确定', onPress: executeChangePassword }
      ]);
    }
  };

  const executeChangePassword = async () => {
    try {
      setLoading(true);
      await request(`/api/users/${user?.id}`, {
        method: 'PUT',
        body: {
          ...user,
          password: newPassword
        }
      });
      
      setPwdModalVisible(false);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');

      if (Platform.OS === 'web') {
        window.alert('修改成功，请重新登陆');
        useStore.getState().logout();
        router.replace('/login');
      } else {
        Alert.alert('成功', '修改成功，请重新登陆', [
          { text: '好的', onPress: () => {
            useStore.getState().logout();
            router.replace('/login');
          }}
        ]);
      }
    } catch (err: any) {
      const errorMsg = err.message || '网络错误，请稍后重试';
      if (Platform.OS === 'web') window.alert(errorMsg);
      else Alert.alert('修改失败', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="账号安全" />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>安全中心评分</Text>
          <View style={styles.scoreCard}>
            <View style={styles.scoreHeader}>
              <View style={styles.scoreCircle}>
                <Text style={styles.scoreText}>85</Text>
              </View>
              <View style={styles.scoreInfo}>
                <Text style={styles.scoreTitle}>您的账号状态：良好</Text>
                <Text style={styles.scoreDesc}>建议定期修改密码以提升账号安全性</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>账号与密码</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.linkItem} onPress={() => setPwdModalVisible(true)}>
              <View style={styles.settingLeft}>
                <Ionicons name="key-outline" size={22} color="#f59e0b" />
                <Text style={styles.settingLabel}>修改登录密码</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.linkItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="phone-portrait-outline" size={22} color="#3b82f6" />
                <Text style={styles.settingLabel}>绑定手机号</Text>
              </View>
              <View style={styles.settingRight}>
                <Text style={styles.valueText}>{user?.phone ? user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '未绑定'}</Text>
                <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
              </View>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.linkItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="mail-outline" size={22} color="#10b981" />
                <Text style={styles.settingLabel}>绑定邮箱</Text>
              </View>
              <View style={styles.settingRight}>
                <Text style={styles.valueText}>未绑定</Text>
                <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>设备与活动</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.linkItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="desktop-outline" size={22} color="#6b7280" />
                <Text style={styles.settingLabel}>登录设备管理</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.linkItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="time-outline" size={22} color="#6b7280" />
                <Text style={styles.settingLabel}>近期登录日志</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={[styles.card, { marginTop: 10 }]}>
            <TouchableOpacity style={styles.linkItem} onPress={() => Alert.alert('注销账号', '注销账号将清空您的所有数据，确定继续吗？', [{text: '取消'}, {text: '确定', style: 'destructive'}])}>
              <View style={styles.settingLeft}>
                <Ionicons name="warning-outline" size={22} color="#ef4444" />
                <Text style={[styles.settingLabel, { color: '#ef4444' }]}>注销账号</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* 修改密码弹窗 */}
      <Modal visible={pwdModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>修改密码</Text>
              <TouchableOpacity onPress={() => setPwdModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>原密码</Text>
              <View style={styles.pwdInputWrapper}>
                <TextInput
                  style={styles.pwdInput}
                  placeholder="请输入当前密码"
                  secureTextEntry={!showOldPwd}
                  value={oldPassword}
                  onChangeText={setOldPassword}
                />
                <TouchableOpacity onPress={() => setShowOldPwd(!showOldPwd)} style={styles.eyeBtn}>
                  <Ionicons name={showOldPwd ? "eye-outline" : "eye-off-outline"} size={20} color="#9ca3af" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>新密码</Text>
              <View style={styles.pwdInputWrapper}>
                <TextInput
                  style={styles.pwdInput}
                  placeholder="请输入新密码（至少 6 位）"
                  secureTextEntry={!showNewPwd}
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
                <TouchableOpacity onPress={() => setShowNewPwd(!showNewPwd)} style={styles.eyeBtn}>
                  <Ionicons name={showNewPwd ? "eye-outline" : "eye-off-outline"} size={20} color="#9ca3af" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>确认新密码</Text>
              <View style={styles.pwdInputWrapper}>
                <TextInput
                  style={styles.pwdInput}
                  placeholder="请再次输入新密码"
                  secureTextEntry={!showConfirmPwd}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
                <TouchableOpacity onPress={() => setShowConfirmPwd(!showConfirmPwd)} style={styles.eyeBtn}>
                  <Ionicons name={showConfirmPwd ? "eye-outline" : "eye-off-outline"} size={20} color="#9ca3af" />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.submitBtn, loading && { opacity: 0.7 }]} 
              onPress={handleChangePassword}
              disabled={loading}
            >
              <Text style={styles.submitBtnText}>{loading ? '提交中...' : '确认修改'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingTop: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  scoreCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#eef2ff',
  },
  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  scoreText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#10b981',
  },
  scoreInfo: {
    flex: 1,
  },
  scoreTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  scoreDesc: {
    fontSize: 13,
    color: '#6b7280',
  },
  linkItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    color: '#1f2937',
    marginLeft: 12,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  valueText: {
    fontSize: 14,
    color: '#6b7280',
  },
  divider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginLeft: 50,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 8,
    fontWeight: '500',
  },
  pwdInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingRight: 12,
  },
  pwdInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1f2937',
  },
  eyeBtn: {
    padding: 4,
  },
  submitBtn: {
    backgroundColor: '#4f46e5',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  }
});
