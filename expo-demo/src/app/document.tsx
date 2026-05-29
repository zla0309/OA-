import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TextInput, TouchableOpacity, ActivityIndicator, Alert, Modal, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import NavHeader from '../components/NavHeader';
import { request } from '../utils/request';
import { useStore } from '../store/useStore';

export default function DocumentScreen() {
  const { user } = useStore();
  const [activeTab, setActiveTab] = useState('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Upload Modal State
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [filename, setFilename] = useState('');
  const [docType, setDocType] = useState('个人文档');
  const [uploading, setUploading] = useState(false);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      let url = '/api/documents';
      if (activeTab === '我的文档' && user) {
        url += `?uploaderId=${user.id}`;
      }
      const data = await request(url);
      setDocuments(data || []);
    } catch (err) {
      console.error('Failed to fetch documents', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [activeTab]);

  const getDocType = (name: string) => {
    if (!name) return { type: 'F', bg: '#f3f4f6', color: '#6b7280' };
    const ext = name.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'doc':
      case 'docx':
        return { type: 'W', bg: '#dbeafe', color: '#3b82f6' };
      case 'xls':
      case 'xlsx':
        return { type: 'X', bg: '#d1fae5', color: '#10b981' };
      case 'ppt':
      case 'pptx':
        return { type: 'P', bg: '#fef3c7', color: '#f59e0b' };
      case 'pdf':
        return { type: 'D', bg: '#fee2e2', color: '#ef4444' };
      case 'zip':
      case 'rar':
        return { type: 'Z', bg: '#ede9fe', color: '#8b5cf6' };
      default:
        return { type: 'F', bg: '#f3f4f6', color: '#6b7280' };
    }
  };

  const filteredDocs = documents.filter(doc => {
    return doc.filename?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const tabs = ['全部', '我的文档', '共享文档'];

  const handleDownload = (doc: any) => {
    Alert.alert('文档查看', `模拟打开或下载文件：${doc.filename}\n大小：${doc.fileSize || '未知'}`);
  };

  const handleUpload = async () => {
    if (!filename.trim()) {
      if (Platform.OS === 'web') window.alert('提示: 请输入文件名称');
      else Alert.alert('提示', '请输入文件名称');
      return;
    }

    setUploading(true);
    try {
      await request('/api/documents', {
        method: 'POST',
        body: {
          filename: filename.trim(),
          type: docType,
          size: Math.floor(Math.random() * 5 * 1024 * 1024) + 1024, // Random size
          permission: 2
        }
      });
      
      setUploadModalVisible(false);
      setFilename('');
      
      if (Platform.OS === 'web') window.alert('上传成功');
      else Alert.alert('成功', '上传文档成功');
      
      fetchDocuments();
    } catch (err: any) {
      if (Platform.OS === 'web') window.alert('错误: ' + err.message);
      else Alert.alert('错误', err.message || '上传失败');
    } finally {
      setUploading(false);
    }
  };

  const formatSize = (size: number) => {
    if (!size) return '未知';
    if (size > 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    return `${(size / 1024).toFixed(2)} KB`;
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <NavHeader title="文档管理" actionIcon="add" onActionPress={() => setUploadModalVisible(true)} onRefresh={fetchDocuments} />
      
      <View style={styles.searchBar}>
        <Ionicons name="search" size={16} color="#9ca3af" />
        <TextInput 
          style={styles.input}
          placeholder="搜索文档名称" 
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#9ca3af"
        />
      </View>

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
          {filteredDocs.length === 0 ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Text style={{ color: '#9ca3af' }}>未找到相关文档</Text>
            </View>
          ) : (
            filteredDocs.map((doc) => {
              const dt = getDocType(doc.filename);
              return (
                <TouchableOpacity key={doc.id} style={styles.docItem} onPress={() => handleDownload(doc)}>
                  <View style={[styles.docIcon, { backgroundColor: dt.bg }]}>
                    <Text style={{color: dt.color, fontWeight: 'bold', fontSize: 18}}>{dt.type}</Text>
                  </View>
                  <View style={styles.docInfo}>
                    <Text style={styles.docName} numberOfLines={1}>{doc.filename}</Text>
                    <Text style={styles.docMeta}>
                      上传者: {doc.uploaderName || '系统'} · 大小: {formatSize(doc.size)} · {doc.createdAt ? doc.createdAt.split('T')[0] : ''}
                    </Text>
                  </View>
                  <Ionicons name="download-outline" size={18} color="#6b7280" />
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      )}

      {/* Upload Document Modal */}
      <Modal
        visible={uploadModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setUploadModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>上传新文档</Text>
              <TouchableOpacity onPress={() => setUploadModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalForm}>
              <Text style={styles.formLabel}>文件名称 (包含后缀，例如 .pdf) *</Text>
              <TextInput 
                style={styles.formInput} 
                placeholder="例如：2026年销售计划书.pdf" 
                placeholderTextColor="#9ca3af"
                value={filename}
                onChangeText={setFilename}
              />

              <Text style={styles.formLabel}>文档分类 *</Text>
              <View style={styles.typeGrid}>
                {['项目文档', '公司制度', '部门文档', '个人文档'].map(cat => (
                  <TouchableOpacity 
                    key={cat} 
                    style={[styles.typeBtn, docType === cat && styles.typeBtnActive]}
                    onPress={() => setDocType(cat)}
                  >
                    <Text style={[styles.typeBtnText, docType === cat && styles.typeBtnTextActive]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity 
                style={styles.submitBtn} 
                onPress={handleUpload}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.submitBtnText}>确认上传并同步</Text>
                )}
              </TouchableOpacity>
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
  searchBar: {
    margin: 12,
    marginHorizontal: 16,
    height: 36,
    backgroundColor: '#fff',
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: '#1f2937',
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
  docItem: {
    flexDirection: 'row',
    padding: 14,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    alignItems: 'center',
    gap: 12,
  },
  docIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docInfo: {
    flex: 1,
  },
  docName: {
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 2,
  },
  docMeta: {
    fontSize: 11,
    color: '#9ca3af',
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
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  modalForm: {
    marginBottom: 10,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginTop: 12,
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1f2937',
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeBtn: {
    width: '48%',
    paddingVertical: 10,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  typeBtnActive: {
    backgroundColor: '#eef2ff',
    borderColor: '#4f46e5',
  },
  typeBtnText: {
    fontSize: 13,
    color: '#4b5563',
  },
  typeBtnTextActive: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: '#4f46e5',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  }
});
