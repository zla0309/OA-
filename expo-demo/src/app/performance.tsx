import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, ActivityIndicator, TouchableOpacity } from 'react-native';
import NavHeader from '../components/NavHeader';
import { request } from '../utils/request';

export default function PerformanceScreen() {
  const [performances, setPerformances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const fetchPerformances = async () => {
    try {
      const data = await request('/api/performance');
      setPerformances(data || []);
    } catch (err) {
      console.error('Failed to fetch performances', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformances();
  }, []);

  const activePerformance = performances[selectedIdx];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="绩效管理" actionIcon="document-text-outline" onRefresh={fetchPerformances} />
      
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : performances.length === 0 ? (
        <View style={styles.center}>
          <Text style={{ color: '#9ca3af' }}>暂无绩效数据</Text>
        </View>
      ) : (
        <>
          <View style={styles.tabsScroll}>
            {performances.map((p, idx) => (
              <TouchableOpacity 
                key={p.id} 
                style={[styles.tab, selectedIdx === idx && styles.tabActive]}
                onPress={() => setSelectedIdx(idx)}
              >
                <Text style={[styles.tabText, selectedIdx === idx && styles.tabTextActive]}>
                  {p.month}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {activePerformance && (
              <>
                <View style={styles.summaryBox}>
                  <View style={styles.scoreBox}>
                    <Text style={styles.scoreNum}>{activePerformance.totalScore || 0}</Text>
                    <Text style={styles.scoreLabel}>综合绩效评分</Text>
                  </View>
                  <View style={styles.barBg}>
                    <View style={[styles.barFill, { width: `${activePerformance.totalScore || 0}%` }]} />
                  </View>
                  <View style={styles.summaryFooter}>
                    <Text style={styles.footerText}>绩效等级: {activePerformance.grade || 'C'}</Text>
                    <Text style={styles.footerText}>评语: {activePerformance.remark || '继续努力！'}</Text>
                  </View>
                </View>

                <Text style={styles.sectionTitle}>考核维度</Text>
                <View style={styles.dimGrid}>
                  <DimCard name="工作业绩" score={activePerformance.workScore || 0} />
                  <DimCard name="工作态度" score={activePerformance.attitudeScore || 0} />
                  <DimCard name="团队协作" score={activePerformance.teamworkScore || 0} />
                  <DimCard name="创新能力" score={activePerformance.innovationScore || 0} />
                </View>

                <Text style={styles.sectionTitle}>历史趋势</Text>
                <View style={styles.historyBox}>
                  <View style={styles.historyRow}>
                    {performances.slice(0, 4).map((p, idx) => (
                      <HistoryItem key={p.id} score={p.totalScore || 0} month={p.month} active={selectedIdx === idx} />
                    ))}
                  </View>
                </View>
              </>
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

function DimCard({ name, score }: { name: string, score: number }) {
  return (
    <View style={styles.dimCard}>
      <Text style={styles.dimName}>{name}</Text>
      <Text style={styles.dimScore}>{score}</Text>
    </View>
  );
}

function HistoryItem({ score, month, active }: { score: number, month: string, active?: boolean }) {
  return (
    <View style={styles.hItem}>
      <Text style={[styles.hScore, active && { color: '#4f46e5' }]}>{score}</Text>
      <Text style={styles.hMonth}>{month}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsScroll: {
    flexDirection: 'row',
    padding: 8,
    paddingHorizontal: 16,
    gap: 8,
    backgroundColor: '#fff',
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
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
    fontSize: 12,
    fontWeight: 'bold',
  },
  summaryBox: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  scoreBox: {
    alignItems: 'center',
  },
  scoreNum: {
    fontSize: 56,
    fontWeight: '700',
    color: '#4f46e5',
  },
  scoreLabel: {
    fontSize: 13,
    color: '#9ca3af',
  },
  barBg: {
    height: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    marginVertical: 16,
    marginBottom: 8,
  },
  barFill: {
    height: '100%',
    backgroundColor: '#4f46e5',
    borderRadius: 4,
  },
  summaryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: {
    fontSize: 11,
    color: '#9ca3af',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dimGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 11,
  },
  dimCard: {
    width: '45%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    margin: 5,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  dimName: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 6,
  },
  dimScore: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
  },
  historyBox: {
    marginHorizontal: 16,
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  hItem: {
    alignItems: 'center',
  },
  hScore: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
  },
  hMonth: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 4,
  }
});
