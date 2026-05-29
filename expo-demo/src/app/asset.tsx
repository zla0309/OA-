import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import NavHeader from '../components/NavHeader';
import { request } from '../utils/request';
import { useStore } from '../store/useStore';

export default function AssetScreen() {
  const { user } = useStore();
  const [activeTab, setActiveTab] = useState(0);
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAssets = async () => {
    setLoading(true);
    try {
      let url = '/api/assets';
      if (activeTab === 0 && user) {
        url += `?userId=${user.id}`;
      } else if (activeTab === 2) {
        // Idle assets for request
        url += `?status=0`;
      }
      const data = await request(url);
      setAssets(data || []);
    } catch (err) {
      console.error('Failed to fetch assets', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [activeTab]);

  const handleRequestAsset = async (asset: any) => {
    Alert.alert(
      '领用申请',
      `确定要申请领用 [${asset.name}] 吗？`,
      [
        { text: '取消', style: 'cancel' },
        { 
          text: '确定', 
          onPress: async () => {
            try {
              // Update status to using (status = 1) and assignee to current user
              await request(`/api/assets/${asset.id}`, {
                method: 'PUT',
                body: {
                  ...asset,
                  userId: user?.id,
                  status: 1
                }
              });
              Alert.alert('提示', '领用申请成功！');
              fetchAssets();
            } catch (err: any) {
              Alert.alert('提示', err.message || '申请失败');
            }
          }
        }
      ]
    );
  };

  const getStatusText = (status: number) => {
    return status === 1 ? '使用中' : '空闲';
  };

  const getIcon = (type: string) => {
    if (!type) return '💻';
    if (type.includes('Phone') || type.includes('手机')) return '📱';
    if (type.includes('显示器') || type.includes('屏幕')) return '🖥️';
    if (type.includes('笔') || type.includes('Pad')) return '✏️';
    return '💻';
  };

  const tabs = ['我的资产', '全部资产', '领用申请'];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="资产管理" actionIcon="add" onRefresh={fetchAssets} />
      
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

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {assets.length === 0 ? (
            <View style={styles.empty}>
              <Text style={{ color: '#9ca3af' }}>暂无相关资产数据</Text>
            </View>
          ) : (
            assets.map(item => (
              <View key={item.id} style={styles.item}>
                <View style={styles.iconBox}>
                  <Text style={styles.icon}>{getIcon(item.type)}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.meta}>
                    编号: {item.assetNo || '无'} | {item.type || '通用'}
                  </Text>
                  {item.userName ? (
                    <Text style={[styles.meta, {marginTop: 2}]}>领用人: {item.userName}</Text>
                  ) : null}
                </View>
                
                {activeTab === 2 ? (
                  <TouchableOpacity style={styles.reqBtn} onPress={() => handleRequestAsset(item)}>
                    <Text style={styles.reqBtnText}>申请</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={[styles.statusBox, item.status === 1 ? styles.statusUsing : styles.statusIdle]}>
                    <Text style={[styles.statusText, item.status === 1 ? {color: '#2563eb'} : {color: '#059669'}]}>
                      {getStatusText(item.status)}
                    </Text>
                  </View>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}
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
  item: {
    flexDirection: 'row',
    padding: 14,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#ede9fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 22,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 2,
  },
  meta: {
    fontSize: 12,
    color: '#9ca3af',
  },
  statusBox: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusUsing: { backgroundColor: '#dbeafe' },
  statusIdle: { backgroundColor: '#d1fae5' },
  statusText: { fontSize: 11 },
  reqBtn: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  reqBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  }
});
