import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { request } from '../../utils/request';
import { useStore } from '../../store/useStore';
import { useRouter, useLocalSearchParams } from 'expo-router';
import NavHeader from '../../components/NavHeader';

export default function MessageScreen() {
  const { user } = useStore();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState((params.tab as string) || '消息');
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const tabs = ['消息', '通知'];

  const fetchMessages = async () => {
    try {
      const data = await request('/api/messages');
      setMessages(data || []);
    } catch (err) {
      console.error('Failed to fetch messages', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  useEffect(() => {
    if (params.tab && typeof params.tab === 'string') {
      setActiveTab(params.tab);
    }
  }, [params.tab]);

  const handleMarkAsRead = async (id: number) => {
    try {
      await request(`/api/messages/${id}/read`, {
        method: 'PUT'
      });
      // Update local state to mark as read
      setMessages(prev => prev.map(m => m.id === id ? { ...m, isRead: 1 } : m));
    } catch (err) {
      console.error('Failed to mark message as read', err);
    }
  };

  const getMsgTypeGroup = (type: number) => {
    // 0系统消息/1审批通知/2工作协同/3私聊
    return (type === 2 || type === 3) ? '消息' : '通知';
  };

  const filteredMessages = messages.filter(m => {
    if (getMsgTypeGroup(m.type) !== activeTab) return false;
    
    // 权限优化：如果是私聊消息（type=3），只能看到属于自己的记录
    // （即这条记录的 receiverId 必须是当前用户）
    if (m.type === 3 && m.receiverId !== user?.id) {
      return false;
    }

    return true;
  });

  // 去重优化：管理员会拉取到给所有人发的通知，导致同一个通知出现N次。
  // 我们通过 type + title + content 来进行去重，只保留一份。
  const uniqueMessages: any[] = [];
  const seen = new Set();
  const chatSeen = new Set(); // 用于私聊会话去重

  for (const m of filteredMessages) {
    if (m.type === 3) {
      // 私聊消息按对话人(bizId)分组，只保留最新的一条
      const partnerId = m.bizId;
      if (chatSeen.has(partnerId)) continue;
      chatSeen.add(partnerId);
      
      const partnerName = m.title.startsWith('我发给 ') ? m.title.replace('我发给 ', '') : (m.senderName || m.title);
      uniqueMessages.push({
        ...m,
        title: partnerName // 覆盖 title，去掉 "我发给 " 等多余字眼
      });
    } else {
      // 系统通知去重
      const key = `${m.type}-${m.title}-${m.content}`;
      if (seen.has(key)) continue;
      seen.add(key);
      uniqueMessages.push(m);
    }
  }

  const getAvatarInfo = (msg: any) => {
    // 0系统/1审批/2工作/3私聊
    switch (msg.type) {
      case 0: return { type: '系统', bg: '#f3f4f6', color: '#6b7280' };
      case 1: return { type: '通知', bg: '#e0e7ff', color: '#4f46e5' };
      case 2: return { type: '协同', bg: '#d1fae5', color: '#10b981' };
      default: return { type: msg.senderName?.[0] || '聊', bg: '#fef3c7', color: '#f59e0b' };
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <NavHeader 
        title="消息中心" 
        onRefresh={fetchMessages}
      />

      <View style={styles.tabs}>
        {tabs.map((tab, i) => (
          <TouchableOpacity 
            key={i} 
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {uniqueMessages.length === 0 ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Text style={{ color: '#9ca3af' }}>暂无{activeTab}内容</Text>
            </View>
          ) : (
            uniqueMessages.map((msg) => {
              const avatar = getAvatarInfo(msg);
              return (
                <TouchableOpacity 
                  key={msg.id} 
                  style={[styles.msgItem, msg.isRead === 0 && styles.msgUnread]} 
                  onPress={() => {
                    handleMarkAsRead(msg.id);
                    if (msg.type === 3) {
                      const targetId = msg.bizId;
                      // 因为我们已经在前面把 title 覆盖成 partnerName 了，所以直接传 msg.title 即可
                      const targetName = msg.title;
                      router.push({ pathname: '/chat', params: { id: targetId, name: targetName } });
                    }
                  }}
                  activeOpacity={0.6}
                >
                  <View style={[styles.avatar, { backgroundColor: avatar.bg }]}>
                    <Text style={[styles.avatarText, { color: avatar.color }]}>{avatar.type}</Text>
                    {msg.isRead === 0 && (
                      <View style={styles.badge} />
                    )}
                  </View>
                  <View style={styles.msgInfo}>
                    <View style={styles.msgTop}>
                      <Text style={styles.msgTitle}>{msg.title || '系统消息'}</Text>
                      <Text style={styles.msgTime}>
                        {msg.createdAt ? msg.createdAt.split('T')[0] : ''}
                      </Text>
                    </View>
                    <Text style={styles.msgDesc} numberOfLines={1}>{msg.content}</Text>
                  </View>
                </TouchableOpacity>
              );
            })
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
  header: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  tab: {
    paddingVertical: 12,
    marginRight: 24,
    position: 'relative',
  },
  tabActive: {
    borderBottomWidth: 3,
    borderBottomColor: '#4f46e5',
  },
  tabText: {
    fontSize: 16,
    color: '#6b7280',
  },
  tabTextActive: {
    color: '#1f2937',
    fontWeight: '600',
  },
  msgItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    alignItems: 'center',
  },
  msgUnread: {
    backgroundColor: '#f9fafb',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '600',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#ef4444',
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#fff',
  },
  msgInfo: {
    flex: 1,
  },
  msgTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  msgTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  msgTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  msgDesc: {
    fontSize: 13,
    color: '#6b7280',
  }
});
