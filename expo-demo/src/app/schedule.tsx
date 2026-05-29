import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, ActivityIndicator, TouchableOpacity, Modal, TextInput, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import NavHeader from '../components/NavHeader';
import { request } from '../utils/request';

export default function ScheduleScreen() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDateStr, setSelectedDateStr] = useState(new Date().toISOString().split('T')[0]);

  // Form states for New Schedule
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [scheduleType, setScheduleType] = useState('success'); // 'success' | 'error' | 'warning' | 'processing'
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const res = await request('/api/schedules');
      setSchedules(res || []);
    } catch (err) {
      console.error('Failed to fetch schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const getDatesOfWeek = () => {
    const days = ['日', '一', '二', '三', '四', '五', '六'];
    const current = new Date();
    const result = [];
    for (let i = -3; i <= 3; i++) {
      const d = new Date();
      d.setDate(current.getDate() + i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const dateVal = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${dateVal}`;
      
      result.push({
        week: days[d.getDay()],
        day: String(d.getDate()),
        dateStr: dateStr
      });
    }
    return result;
  };

  const dates = getDatesOfWeek();

  const getScheduleItems = () => {
    const daySchedules = schedules.filter(s => {
      if (!s.date) return false;
      const d = new Date(s.date);
      const sDateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return sDateStr === selectedDateStr;
    });

    const colorsMap: Record<string, string> = {
      error: '#ef4444',     // Red - Meeting
      warning: '#f59e0b',   // Yellow - Personal
      success: '#10b981',   // Green - Task
      processing: '#3b82f6'  // Blue - Other
    };

    return daySchedules.map((s) => ({
      id: s.id,
      time: s.startTime ? s.startTime.substring(0, 5) : '09:00',
      dotColor: colorsMap[s.color] || '#8b5cf6',
      title: s.title,
      desc: s.description || '暂无详细描述',
      colorType: s.color || 'success'
    })).sort((a, b) => a.time.localeCompare(b.time));
  };

  const scheduleItems = getScheduleItems();

  const handleAddSchedule = async () => {
    if (!title.trim()) {
      if (Platform.OS === 'web') window.alert('提示: 请输入日程主题');
      else Alert.alert('提示', '请输入日程主题');
      return;
    }

    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!timeRegex.test(startTime)) {
      if (Platform.OS === 'web') window.alert('提示: 时间格式不正确，请输入 HH:MM 格式，如 09:30');
      else Alert.alert('提示', '时间格式不正确，请输入 HH:MM 格式，如 09:30');
      return;
    }

    setSubmitting(true);
    try {
      const formattedEndTime = startTime.split(':').map((val, idx) => {
        if (idx === 0) {
          const hour = (parseInt(val, 10) + 1) % 24;
          return String(hour).padStart(2, '0');
        }
        return val;
      }).join(':');

      await request('/api/schedules', {
        method: 'POST',
        body: {
          title: title.trim(),
          date: selectedDateStr,
          startTime: startTime,
          endTime: formattedEndTime,
          color: scheduleType,
          description: description.trim()
        }
      });

      if (Platform.OS === 'web') window.alert('成功: 日程创建成功！');
      else Alert.alert('成功', '日程创建成功！');
      setIsModalOpen(false);
      
      // Reset form
      setTitle('');
      setStartTime('09:00');
      setScheduleType('success');
      setDescription('');
      
      fetchSchedules();
    } catch (err: any) {
      if (Platform.OS === 'web') window.alert('失败: ' + (err.message || '创建日程失败'));
      else Alert.alert('失败', err.message || '创建日程失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSchedule = (id: number) => {
    if (Platform.OS === 'web') {
      if (window.confirm('确定要删除这条日程吗？')) {
        request(`/api/schedules/${id}`, { method: 'DELETE' })
          .then(() => fetchSchedules())
          .catch(err => window.alert('错误: ' + (err.message || '删除失败')));
      }
      return;
    }

    Alert.alert('删除确认', '确定要删除这条日程吗？', [
      { text: '取消', style: 'cancel' },
      { 
        text: '确定', 
        style: 'destructive',
        onPress: async () => {
          try {
            await request(`/api/schedules/${id}`, { method: 'DELETE' });
            fetchSchedules();
          } catch (err: any) {
            Alert.alert('错误', err.message || '删除失败');
          }
        } 
      }
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader 
        title="日程总结" 
        actionIcon="add" 
        onActionPress={() => setIsModalOpen(true)}
      />
      
      {/* 7 Days top calendar navigation */}
      <View style={styles.dateScroll}>
        {dates.map((d, i) => {
          const isSelected = d.dateStr === selectedDateStr;
          return (
            <TouchableOpacity 
              key={i} 
              style={[styles.sdItem, isSelected && styles.sdItemToday]}
              onPress={() => setSelectedDateStr(d.dateStr)}
            >
              <Text style={[styles.sdWeek, isSelected && styles.sdTextToday]}>{d.week}</Text>
              <Text style={[styles.sdDay, isSelected && styles.sdTextToday]}>{d.day}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.sectionTitleBox}>
        <Text style={styles.sectionTitle}>
          {selectedDateStr === new Date().toISOString().split('T')[0] ? '今日日程' : `${selectedDateStr.substring(5)} 日程`}
        </Text>
        <Text style={styles.more}>{scheduleItems.length}项安排</Text>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : scheduleItems.length === 0 ? (
        <ScrollView contentContainerStyle={styles.emptyContainer} showsVerticalScrollIndicator={false}>
          <Ionicons name="calendar-outline" size={64} color="#cbd5e1" style={{ marginBottom: 16 }} />
          <Text style={styles.emptyText}>当天暂无日程安排</Text>
          <Text style={styles.emptySubText}>点击右上角“+”即可新建一条工作日程</Text>
        </ScrollView>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
          {scheduleItems.map((item, i) => (
            <TimelineItem key={i} {...item} onDelete={() => handleDeleteSchedule(item.id)} />
          ))}
        </ScrollView>
      )}

      {/* New Schedule Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>新建工作日程</Text>
              <TouchableOpacity onPress={() => setIsModalOpen(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>日程主题 *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="请输入日程主题"
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.fieldLabel}>日期</Text>
              <View style={styles.staticField}>
                <Ionicons name="calendar-outline" size={16} color="#6b7280" style={{ marginRight: 8 }} />
                <Text style={styles.staticFieldText}>{selectedDateStr}</Text>
              </View>

              <Text style={styles.fieldLabel}>开始时间 * (HH:MM)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="例如 09:00"
                value={startTime}
                onChangeText={setStartTime}
                maxLength={5}
              />

              <Text style={styles.fieldLabel}>日程类型</Text>
              <View style={styles.typeSelector}>
                {[
                  { key: 'success', label: '任务', color: '#10b981' },
                  { key: 'error', label: '会议', color: '#ef4444' },
                  { key: 'warning', label: '个人', color: '#f59e0b' },
                  { key: 'processing', label: '其他', color: '#3b82f6' }
                ].map((t) => (
                  <TouchableOpacity
                    key={t.key}
                    style={[
                      styles.typeBtn,
                      scheduleType === t.key && { backgroundColor: t.color, borderColor: t.color }
                    ]}
                    onPress={() => setScheduleType(t.key)}
                  >
                    <Text style={[styles.typeBtnText, scheduleType === t.key && { color: '#fff' }]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>详情描述</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="请输入日程详情描述..."
                value={description}
                onChangeText={setDescription}
                multiline={true}
                numberOfLines={3}
              />

              <TouchableOpacity 
                style={styles.submitBtn}
                onPress={handleAddSchedule}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.submitBtnText}>保存日程</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function TimelineItem({ time, dotColor, title, desc, onDelete }: any) {
  return (
    <View style={styles.tlItem}>
      <Text style={styles.tlTime}>{time}</Text>
      <View style={[styles.tlDot, { backgroundColor: dotColor }]} />
      <View style={styles.tlContent}>
        <View style={styles.tlHeader}>
          <Text style={styles.tlTitle}>{title}</Text>
          <TouchableOpacity onPress={onDelete}>
            <Ionicons name="trash-outline" size={16} color="#ef4444" />
          </TouchableOpacity>
        </View>
        <Text style={styles.tlDesc}>{desc}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dateScroll: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  sdItem: {
    width: 44,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 12,
  },
  sdItemToday: {
    backgroundColor: '#4f46e5',
  },
  sdWeek: {
    fontSize: 11,
    color: '#9ca3af',
  },
  sdDay: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 4,
  },
  sdTextToday: {
    color: '#fff',
  },
  sectionTitleBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  more: {
    fontSize: 12,
    color: '#4f46e5',
  },
  tlItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  tlTime: {
    width: 48,
    fontSize: 13,
    color: '#4f46e5',
    fontWeight: '500',
    textAlign: 'right',
    paddingTop: 2,
  },
  tlDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 6,
  },
  tlContent: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  tlHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  tlTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
    flex: 1,
    marginRight: 8,
  },
  tlDesc: {
    fontSize: 12,
    color: '#6b7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    marginTop: 64,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
  },
  emptySubText: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  modalForm: {
    padding: 18,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#475569',
    marginBottom: 6,
    marginTop: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#1e293b',
    backgroundColor: '#f8fafc',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  staticField: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#f1f5f9',
  },
  staticFieldText: {
    fontSize: 14,
    color: '#64748b',
  },
  typeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  typeBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  typeBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748b',
  },
  submitBtn: {
    backgroundColor: '#4f46e5',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#4f46e5',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 3,
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  }
});
