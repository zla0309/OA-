import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, ActivityIndicator, Alert, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import NavHeader from '../components/NavHeader';
import { request } from '../utils/request';
import { useStore } from '../store/useStore';

export default function MeetingScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('全部');
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const tabs = ['全部', '进行中', '历史'];

  // Form Fields
  const [title, setTitle] = useState('');
  const [room, setRoom] = useState('会议室A');
  const [dateStr, setDateStr] = useState('');
  const [startTimeStr, setStartTimeStr] = useState('09:00');
  const [endTimeStr, setEndTimeStr] = useState('10:00');
  const [attendeeIds, setAttendeeIds] = useState('1,2');

  const fetchMeetings = async () => {
    setLoading(true);
    try {
      const data = await request('/api/meetings');
      setMeetings(data || []);
    } catch (err) {
      console.error('Failed to fetch meetings', err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const token = useStore.getState().token;
      if (!token) {
        router.replace('/login');
        return;
      }
      fetchMeetings();
    }, [])
  );

  const filteredMeetings = meetings.filter(m => {
    if (activeTab === '进行中') {
      return m.status === 0 || m.status === 1;
    } else if (activeTab === '历史') {
      return m.status === 2 || m.status === 3;
    }
    return true;
  });

  const getStatusText = (status: number) => {
    if (status === 0) return '未开始';
    if (status === 1) return '进行中';
    if (status === 2) return '已结束';
    return '已取消';
  };

  const getStatusColor = (status: number) => {
    if (status === 0) return '#4f46e5';
    if (status === 1) return '#10b981';
    if (status === 2) return '#9ca3af';
    return '#f59e0b';
  };

  const handleCreateMeeting = async () => {
    if (!title.trim()) {
      Alert.alert('提示', '请输入会议主题！');
      return;
    }
    if (!room.trim()) {
      Alert.alert('提示', '请选择会议室！');
      return;
    }

    // Dates validation
    const dateReg = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateReg.test(dateStr.trim())) {
      Alert.alert('提示', '日期格式必须为 YYYY-MM-DD，例如: 2026-05-20');
      return;
    }

    const timeReg = /^\d{2}:\d{2}$/;
    if (!timeReg.test(startTimeStr.trim()) || !timeReg.test(endTimeStr.trim())) {
      Alert.alert('提示', '时间格式必须为 HH:mm，例如: 09:30');
      return;
    }

    try {
      setLoading(true);
      
      const combinedStart = new Date(`${dateStr.trim()}T${startTimeStr.trim()}:00.000Z`).toISOString();
      const combinedEnd = new Date(`${dateStr.trim()}T${endTimeStr.trim()}:00.000Z`).toISOString();

      await request('/api/meetings', {
        method: 'POST',
        body: {
          title,
          room,
          startTime: combinedStart,
          endTime: combinedEnd,
          attendeeIds,
          status: 0 // 0: 未开始/预约中
        }
      });

      // Reset
      setTitle('');
      setDateStr('');
      setStartTimeStr('09:00');
      setEndTimeStr('10:00');
      setAttendeeIds('1,2');
      setModalVisible(false);

      Alert.alert('成功', '会议预约成功！');
      fetchMeetings();
    } catch (err: any) {
      Alert.alert('错误', err.message || '预约失败');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    // Prefill with today's date
    const today = new Date().toISOString().split('T')[0];
    setDateStr(today);
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="会议管理" actionIcon="add" onActionPress={openAddModal} />
      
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
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
          {filteredMeetings.length === 0 ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Text style={{ color: '#9ca3af' }}>暂无会议记录</Text>
            </View>
          ) : (
            filteredMeetings.map(m => {
              const color = getStatusColor(m.status);
              const formattedTime = `${m.startTime ? m.startTime.replace('T', ' ').substring(0, 16) : ''} - ${m.endTime ? m.endTime.split('T')[1]?.substring(0, 5) || '' : ''}`;
              return (
                <View key={m.id} style={[styles.card, m.status === 2 && { opacity: 0.6 }]}>
                  <View style={[styles.timeBox, { backgroundColor: color }]}>
                    <Ionicons name="calendar" size={14} color="#fff" />
                    <Text style={styles.timeText}>{formattedTime} | {m.room || '未指定会议室'}</Text>
                  </View>
                  <View style={styles.body}>
                    <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8}}>
                      <Text style={styles.title}>{m.title}</Text>
                      <Text style={[styles.statusLabel, {color: color}]}>{getStatusText(m.status)}</Text>
                    </View>
                    <View style={styles.infoBox}>
                      <Text style={styles.infoText}>👤 组织者: {m.organizerName || '系统管理员'}</Text>
                    </View>
                    {m.status !== 2 && m.status !== 3 && (
                      <TouchableOpacity style={styles.btn} onPress={() => Alert.alert('进入会议', '模拟进入音视频会议或签到')}>
                        <Text style={styles.btnText}>进入会议</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}

      {/* Book Meeting Form Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>预约会议室</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.formScroll}>
              <Text style={styles.formLabel}>会议主题 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="请输入会议主题" 
                placeholderTextColor="#9ca3af"
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.formLabel}>选择会议室 *</Text>
              <View style={styles.chipScroll}>
                {['会议室A', '会议室B', '会议室C'].map(r => {
                  const isSelected = room === r;
                  return (
                    <TouchableOpacity 
                      key={r} 
                      style={[styles.chip, isSelected && styles.chipActive]} 
                      onPress={() => setRoom(r)}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{r}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.formLabel}>会议日期 *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="格式: YYYY-MM-DD" 
                placeholderTextColor="#9ca3af"
                value={dateStr}
                onChangeText={setDateStr}
              />

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formLabel}>开始时间 *</Text>
                  <TextInput 
                    style={styles.formInput} 
                    placeholder="例如: 09:30" 
                    placeholderTextColor="#9ca3af"
                    value={startTimeStr}
                    onChangeText={setStartTimeStr}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formLabel}>结束时间 *</Text>
                  <TextInput 
                    style={styles.formInput} 
                    placeholder="例如: 11:00" 
                    placeholderTextColor="#9ca3af"
                    value={endTimeStr}
                    onChangeText={setEndTimeStr}
                  />
                </View>
              </View>

              <View style={styles.formActions}>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={() => setModalVisible(false)}>
                  <Text style={styles.btnCancelText}>取消</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnSubmit]} onPress={handleCreateMeeting}>
                  <Text style={styles.btnSubmitText}>提交预约</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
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
  tabs: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    justifyContent: 'space-around',
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 14,
  },
  tabActive: {
    backgroundColor: '#4f46e5',
  },
  tabText: {
    fontSize: 12,
    color: '#374151',
  },
  tabTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  timeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    paddingHorizontal: 16,
    gap: 6,
  },
  timeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  body: {
    padding: 14,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  infoBox: {
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#6b7280',
  },
  btn: {
    marginTop: 12,
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#ede9fe',
    alignItems: 'center',
  },
  btnText: {
    color: '#4f46e5',
    fontSize: 13,
    fontWeight: '500',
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
    maxHeight: '90%',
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
  chipScroll: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 18,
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
  }
});
