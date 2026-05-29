import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import NavHeader from '../components/NavHeader';

export default function ProcessScreen() {
  const [activeTab, setActiveTab] = useState('发起申请');
  const tabs = ['发起申请', '我的流程', '流程模板'];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="流程管理" actionIcon="add" />
      
      <View style={styles.tabsScroll}>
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        {activeTab === '我的流程' && (
          <>
            <Text style={styles.sectionTitle}>进行中的流程</Text>
            <View style={styles.list}>
              <ProcessCard name="请假申请" steps={[{label: '发起', status: 'done'}, {label: '主管', status: 'active'}, {label: '总监', status: 'wait'}, {label: 'HR', status: 'wait'}]} />
              <ProcessCard name="出差申请" steps={[{label: '发起', status: 'done'}, {label: '主管', status: 'done'}, {label: '总监', status: 'active'}, {label: '行政', status: 'wait'}]} />
            </View>
            <Text style={styles.sectionTitle}>已完成的流程</Text>
            <View style={styles.list}>
              <ProcessCard name="报销申请" steps={[{label: '发起', status: 'done'}, {label: '主管', status: 'done'}, {label: '财务', status: 'done'}, {label: '出纳', status: 'done'}]} />
            </View>
          </>
        )}

        {activeTab !== '我的流程' && (
          <>
            <Text style={styles.sectionTitle}>常用流程</Text>
            <View style={styles.list}>
              <TemplateCard name="请假申请" />
              <TemplateCard name="报销申请" />
              <TemplateCard name="出差申请" />
            </View>

            <Text style={styles.sectionTitle}>全部流程模板</Text>
            <View style={styles.list}>
              <TemplateCard name="请假申请" />
              <TemplateCard name="报销申请" />
              <TemplateCard name="出差申请" />
              <TemplateCard name="加班申请" />
              <TemplateCard name="采购申请" />
              <TemplateCard name="用章申请" />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const dotStatusStyles: Record<string, any> = {
  done: { backgroundColor: '#10b981' },
  active: { backgroundColor: '#4f46e5' },
  wait: { backgroundColor: '#e5e7eb' },
};

function ProcessCard({ name, steps }: any) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardName}>{name}</Text>
      <View style={styles.steps}>
        {steps.map((step: any, i: number) => (
          <React.Fragment key={i}>
            <View style={styles.step}>
              <View style={[styles.dot, dotStatusStyles[step.status]]}>
                <Text style={[styles.dotText, step.status==='wait' && {color: '#9ca3af'}]}>{step.status === 'done' ? '✓' : i + 1}</Text>
              </View>
              <Text style={styles.stepLabel}>{step.label}</Text>
            </View>
            {i < steps.length - 1 && (
              <View style={[styles.line, step.status === 'done' && styles.lineDone]} />
            )}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}

function TemplateCard({ name }: { name: string }) {
  return (
    <TouchableOpacity style={[styles.card, { paddingVertical: 14 }]} activeOpacity={0.7}>
      <Text style={{ color: '#4f46e5', fontSize: 15, fontWeight: '500' }}>+ {name}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tabsScroll: {
    flexDirection: 'row',
    padding: 8,
    paddingHorizontal: 16,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  tabText: {
    fontSize: 13,
    color: '#374151',
  },
  tabTextActive: {
    color: '#fff',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
    marginTop: 8,
  },
  list: {
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  cardName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 12,
  },
  steps: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  step: {
    alignItems: 'center',
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },
  stepLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 4,
  },
  line: {
    width: 30,
    height: 2,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 4,
    marginBottom: 14,
  },
  lineDone: {
    backgroundColor: '#10b981',
  }
});
