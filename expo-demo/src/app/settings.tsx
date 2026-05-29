import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import NavHeader from '../components/NavHeader';

export default function SettingsScreen() {
  const router = useRouter();

  const [pushEnabled, setPushEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrateEnabled, setVibrateEnabled] = useState(true);

  const handleClearCache = () => {
    Alert.alert('清理缓存', '确定要清理本地缓存吗？这可能需要几秒钟。', [
      { text: '取消', style: 'cancel' },
      { text: '确定', onPress: () => {
        Alert.alert('成功', '缓存已清理完毕，共释放 128MB 空间。');
      }},
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="系统设置" />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>消息通知</Text>
          <View style={styles.card}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="notifications-outline" size={22} color="#4f46e5" />
                <Text style={styles.settingLabel}>接收新消息通知</Text>
              </View>
              <Switch 
                value={pushEnabled} 
                onValueChange={setPushEnabled} 
                trackColor={{ false: '#e5e7eb', true: '#c7d2fe' }}
                thumbColor={pushEnabled ? '#4f46e5' : '#f9fafb'}
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="volume-medium-outline" size={22} color="#10b981" />
                <Text style={styles.settingLabel}>声音提示</Text>
              </View>
              <Switch 
                value={soundEnabled} 
                onValueChange={setSoundEnabled} 
                disabled={!pushEnabled}
                trackColor={{ false: '#e5e7eb', true: '#a7f3d0' }}
                thumbColor={soundEnabled && pushEnabled ? '#10b981' : '#f9fafb'}
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="phone-portrait-outline" size={22} color="#f59e0b" />
                <Text style={styles.settingLabel}>振动提示</Text>
              </View>
              <Switch 
                value={vibrateEnabled} 
                onValueChange={setVibrateEnabled} 
                disabled={!pushEnabled}
                trackColor={{ false: '#e5e7eb', true: '#fde68a' }}
                thumbColor={vibrateEnabled && pushEnabled ? '#f59e0b' : '#f9fafb'}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>通用</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.linkItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="language-outline" size={22} color="#6b7280" />
                <Text style={styles.settingLabel}>多语言</Text>
              </View>
              <View style={styles.settingRight}>
                <Text style={styles.valueText}>简体中文</Text>
                <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
              </View>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.linkItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="text-outline" size={22} color="#6b7280" />
                <Text style={styles.settingLabel}>字体大小</Text>
              </View>
              <View style={styles.settingRight}>
                <Text style={styles.valueText}>标准</Text>
                <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
              </View>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.linkItem} onPress={handleClearCache}>
              <View style={styles.settingLeft}>
                <Ionicons name="trash-outline" size={22} color="#ef4444" />
                <Text style={styles.settingLabel}>清除本地缓存</Text>
              </View>
              <View style={styles.settingRight}>
                <Text style={styles.valueText}>128 MB</Text>
                <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>关于</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.linkItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="information-circle-outline" size={22} color="#3b82f6" />
                <Text style={styles.settingLabel}>关于智微OA系统</Text>
              </View>
              <View style={styles.settingRight}>
                <Text style={styles.valueText}>V 1.0.0</Text>
                <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
              </View>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.linkItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="document-text-outline" size={22} color="#6b7280" />
                <Text style={styles.settingLabel}>用户服务协议</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.linkItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="shield-outline" size={22} color="#6b7280" />
                <Text style={styles.settingLabel}>隐私政策</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingTop: 20,
  },
  section: {
    marginBottom: 24,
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
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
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
  }
});
