import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { request } from '../utils/request';
import { useStore } from '../store/useStore';

export default function ChatScreen() {
  const { id, name } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useStore();
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const fetchChat = async () => {
    try {
      const data = await request('/api/messages?type=3');
      // Filter for this specific chat and ensure it belongs to the current logged-in user
      const chatMsgs = (data || []).filter((m: any) => m.bizId === Number(id) && m.receiverId === user?.id);
      setMessages(chatMsgs.reverse());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchChat();
    const timer = setInterval(fetchChat, 3000); // refresh every 3s
    return () => clearInterval(timer);
  }, [id]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText('');
    setShowEmoji(false);
    
    // Optimistic UI update
    const tempMsg = {
      id: Date.now(),
      content: text,
      title: `我发给 ${name}`,
      bizId: Number(id),
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempMsg]);
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      // 1. Send to target
      await request('/api/messages', {
        method: 'POST',
        body: {
          receiverId: Number(id),
          type: 3,
          title: user?.name || '同事',
          content: text,
          bizId: user?.id || 0,
          isRead: 0
        }
      });
      // 2. Save a copy for myself so I can see it in history
      await request('/api/messages', {
        method: 'POST',
        body: {
          receiverId: user?.id,
          type: 3,
          title: `我发给 ${name}`,
          content: text,
          bizId: Number(id),
          isRead: 1
        }
      });
      fetchChat();
    } catch (e) {
      console.error(e);
    }
  };

  const emojis = ['😀','😂','😍','😎','😭','😡','👍','🙏','🎉','❤️','🔥','🤔'];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 10 }}>
          <Ionicons name="chevron-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{name}</Text>
        <View style={{ width: 44 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView 
          ref={scrollViewRef}
          style={styles.chatArea} 
          contentContainerStyle={{ padding: 16 }}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg, idx) => {
            const isMe = msg.title.startsWith('我发给');
            return (
              <View key={msg.id || idx} style={[styles.msgRow, isMe ? styles.msgRowMe : styles.msgRowOther]}>
                {!isMe && (
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{(name as string)?.[0] || 'T'}</Text>
                  </View>
                )}
                <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleOther]}>
                  <Text style={[styles.msgText, isMe ? styles.msgTextMe : styles.msgTextOther]}>{msg.content}</Text>
                </View>
                {isMe && (
                  <View style={[styles.avatar, styles.avatarMe]}>
                    <Text style={styles.avatarTextMe}>{user?.name?.[0] || '我'}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.inputArea}>
          <TouchableOpacity onPress={() => setShowEmoji(!showEmoji)} style={styles.iconBtn}>
            <Ionicons name="happy-outline" size={28} color="#4b5563" />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="发消息..."
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity onPress={handleSend} style={styles.sendBtn}>
            <Ionicons name="send" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        {showEmoji && (
          <View style={styles.emojiPanel}>
            {emojis.map(e => (
              <TouchableOpacity key={e} onPress={() => setInputText(prev => prev + e)} style={styles.emojiBtn}>
                <Text style={{ fontSize: 28 }}>{e}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 50,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6'
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#1f2937' },
  chatArea: { flex: 1 },
  msgRow: { flexDirection: 'row', marginBottom: 16, alignItems: 'flex-start' },
  msgRowMe: { justifyContent: 'flex-end' },
  msgRowOther: { justifyContent: 'flex-start' },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e0e7ff', alignItems: 'center', justifyContent: 'center' },
  avatarMe: { backgroundColor: '#4f46e5', marginLeft: 12 },
  avatarText: { color: '#4f46e5', fontSize: 16, fontWeight: '600' },
  avatarTextMe: { color: '#fff', fontSize: 16, fontWeight: '600' },
  bubble: { maxWidth: '75%', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16 },
  bubbleMe: { backgroundColor: '#4f46e5', borderTopRightRadius: 4, marginRight: 0 },
  bubbleOther: { backgroundColor: '#fff', borderTopLeftRadius: 4, marginLeft: 12 },
  msgText: { fontSize: 16, lineHeight: 22 },
  msgTextMe: { color: '#fff' },
  msgTextOther: { color: '#1f2937' },
  inputArea: { flexDirection: 'row', padding: 12, backgroundColor: '#fff', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  iconBtn: { padding: 8, marginRight: 4 },
  input: { flex: 1, backgroundColor: '#f9fafb', height: 40, borderRadius: 20, paddingHorizontal: 16, fontSize: 16 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center', marginLeft: 12, paddingLeft: 4 },
  emojiPanel: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  emojiBtn: { width: '16.6%', alignItems: 'center', paddingVertical: 12 }
});
