import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store/useStore';
import NavHeader from '../components/NavHeader';

export default function PersonalInfoScreen() {
  const router = useRouter();
  const { user } = useStore();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="个人资料" />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name?.[0] || '我'}</Text>
            </View>
            <Text style={styles.name}>{user?.name || '未知员工'}</Text>
            <Text style={styles.username}>账号: {user?.username || '-'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>基本信息</Text>
          <View style={styles.card}>
            <InfoItem icon="call-outline" label="手机号码" value={user?.phone || '未填写'} />
            <View style={styles.divider} />
            <InfoItem icon="male-female-outline" label="性别" value={user?.gender === 0 ? '女' : (user?.gender === 1 ? '男' : '保密')} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>企业信息</Text>
          <View style={styles.card}>
            <InfoItem icon="business-outline" label="所属部门" value={user?.deptName || '未分配部门'} />
            <View style={styles.divider} />
            <InfoItem icon="briefcase-outline" label="担任职位" value={user?.position || user?.roleName || '普通员工'} />
            <View style={styles.divider} />
            <InfoItem icon="calendar-outline" label="入职日期" value={user?.hireDate ? user.hireDate.substring(0, 10) : '未记录'} />
            <View style={styles.divider} />
            <InfoItem icon="id-card-outline" label="员工工号" value={user?.empNo || `EMP${user?.id?.toString().padStart(4, '0') || '0000'}`} />
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function InfoItem({ icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <View style={styles.infoItem}>
      <View style={styles.infoLeft}>
        <Ionicons name={icon} size={20} color="#6b7280" />
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#fff',
    paddingVertical: 30,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#4f46e5',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  username: {
    fontSize: 14,
    color: '#6b7280',
  },
  section: {
    paddingHorizontal: 16,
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
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 15,
    color: '#4b5563',
    marginLeft: 12,
  },
  infoValue: {
    fontSize: 15,
    color: '#1f2937',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#f3f4f6',
  }
});
