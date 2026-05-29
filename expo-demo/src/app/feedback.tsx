import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import NavHeader from '../components/NavHeader';

export default function FeedbackScreen() {
  const router = useRouter();
  
  const [feedbackType, setFeedbackType] = useState('功能建议');
  const [content, setContent] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    if (!content.trim()) {
      Alert.alert('提示', '请填写反馈内容');
      return;
    }
    
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      if (Platform.OS === 'web') {
        window.alert('提交成功！\n\n我们已收到您的问题/建议，会尽快处理并完善系统体验。');
        router.back();
      } else {
        Alert.alert('提交成功', '我们已收到您的问题/建议，会尽快处理并完善系统体验。', [
          { text: '好的', onPress: () => router.back() }
        ]);
      }
    }, 1500);
  };

  const faqs = [
    { q: '如何修改登录密码？', a: '您可以在【我的】->【账号安全】->【修改登录密码】中进行密码修改。' },
    { q: '审批一直没有处理怎么办？', a: '您可以进入审批详情页，查看当前卡在哪个审批节点，并可线下提醒对应审批人。' },
    { q: '打卡定位不准如何解决？', a: '请确保系统已开启 GPS 定位权限，并尽量在空旷、信号良好的地方进行打卡。' }
  ];

  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="帮助与反馈" />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        style={{ flex: 1 }}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
          
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>常见问题 (FAQ)</Text>
            <View style={styles.card}>
              {faqs.map((faq, index) => {
                const isExpanded = expandedFaq === index;
                return (
                  <View key={index}>
                    <TouchableOpacity 
                      style={styles.faqItem} 
                      onPress={() => setExpandedFaq(isExpanded ? null : index)}
                    >
                      <Text style={[styles.faqQ, isExpanded && { color: '#4f46e5' }]}>{faq.q}</Text>
                      <Ionicons 
                        name={isExpanded ? 'chevron-up' : 'chevron-down'} 
                        size={18} 
                        color={isExpanded ? '#4f46e5' : '#9ca3af'} 
                      />
                    </TouchableOpacity>
                    {isExpanded && (
                      <View style={styles.faqAContainer}>
                        <Text style={styles.faqA}>{faq.a}</Text>
                      </View>
                    )}
                    {index < faqs.length - 1 && <View style={styles.divider} />}
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>意见反馈</Text>
            <View style={styles.formCard}>
              
              <Text style={styles.label}>问题类型</Text>
              <View style={styles.typeGrid}>
                {['功能异常', '体验问题', '功能建议', '其他问题'].map((type) => {
                  const isActive = feedbackType === type;
                  return (
                    <TouchableOpacity 
                      key={type} 
                      style={[styles.typePill, isActive && styles.typePillActive]}
                      onPress={() => setFeedbackType(type)}
                    >
                      <Text style={[styles.typePillText, isActive && styles.typePillTextActive]}>{type}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.label}>问题描述 <Text style={{color: '#ef4444'}}>*</Text></Text>
              <TextInput
                style={styles.textArea}
                placeholder="请详细描述您遇到的问题或建议，我们将不断改进（至少 10 个字）。"
                placeholderTextColor="#9ca3af"
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                value={content}
                onChangeText={setContent}
              />

              <Text style={styles.label}>联系方式 <Text style={styles.optional}>（选填）</Text></Text>
              <TextInput
                style={styles.input}
                placeholder="请留下您的手机号或邮箱，方便我们联系您"
                placeholderTextColor="#9ca3af"
                value={contact}
                onChangeText={setContact}
              />

              <TouchableOpacity 
                style={[styles.submitBtn, loading && { opacity: 0.7 }]} 
                onPress={handleSubmit}
                disabled={loading}
              >
                <Text style={styles.submitBtnText}>{loading ? '正在提交...' : '提交反馈'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.contactService}>
            <Text style={styles.serviceText}>需要人工帮助？请联系 IT 部门支持：</Text>
            <TouchableOpacity style={styles.serviceLink}>
              <Ionicons name="call-outline" size={16} color="#4f46e5" style={{marginRight: 4}} />
              <Text style={styles.servicePhone}>010-88886666</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingTop: 16,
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
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  faqItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  faqQ: {
    fontSize: 15,
    color: '#1f2937',
    fontWeight: '500',
    flex: 1,
    paddingRight: 16,
  },
  faqAContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 0,
    backgroundColor: '#fafafa',
  },
  faqA: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 22,
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginHorizontal: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginTop: 16,
    marginBottom: 10,
  },
  optional: {
    color: '#9ca3af',
    fontWeight: 'normal',
    fontSize: 13,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  typePill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  typePillActive: {
    backgroundColor: '#eef2ff',
    borderColor: '#4f46e5',
  },
  typePillText: {
    fontSize: 13,
    color: '#4b5563',
  },
  typePillTextActive: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  textArea: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 14,
    fontSize: 15,
    color: '#1f2937',
    height: 120,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 14,
    fontSize: 15,
    color: '#1f2937',
  },
  submitBtn: {
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#4f46e5',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  contactService: {
    alignItems: 'center',
    marginTop: 12,
  },
  serviceText: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 6,
  },
  serviceLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  servicePhone: {
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: '600',
  }
});
