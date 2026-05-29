import { useState, useEffect } from 'react';
import { Table, Button, Card, Row, Col, Space, Input, Modal, Form, Select, Upload, Tag, Popconfirm, message, Spin } from 'antd';
import { FolderOutlined, FileTextOutlined, UploadOutlined, ShareAltOutlined, DownloadOutlined, SearchOutlined, ReloadOutlined, DeleteOutlined } from '@ant-design/icons';
import { request } from '../../utils/request';

export default function Document() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any>(null);

  // Filters State
  const [searchKw, setSearchKw] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [allData, setAllData] = useState<any[]>([]);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await request('/api/documents');
      const formatted = res.map((item: any) => ({
        id: item.id,
        name: item.filename,
        size: item.size > 1024 * 1024 ? `${(item.size / (1024 * 1024)).toFixed(2)} MB` : `${(item.size / 1024).toFixed(2)} KB`,
        uploader: item.uploaderName || '系统',
        time: item.updatedAt ? item.updatedAt.substring(0, 16).replace('T', ' ') : '',
        category: item.type || '其他文档', // Reusing type as category for simplicity
        rawSize: item.size
      }));
      setAllData(formatted);
      setData(formatted);
    } catch (err: any) {
      message.error(err.message || '获取文档列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleSearch = () => {
    let filtered = allData.filter(f => {
      const matchKw = !searchKw || f.name.toLowerCase().includes(searchKw.toLowerCase()) || f.uploader.includes(searchKw);
      const matchCategory = !categoryFilter || f.category === categoryFilter;
      return matchKw && matchCategory;
    });
    setData(filtered);
    setSelectedRowKeys([]);
  };

  const handleReset = () => {
    setSearchKw('');
    setCategoryFilter('');
    setData(allData);
    setSelectedRowKeys([]);
    message.info('筛选条件已重置');
  };

  const openShare = (record: any) => {
    setSelectedFile(record);
    setIsShareOpen(true);
  };

  const handleShareSubmit = () => {
    message.success(`分享链接生成成功！已复制到剪贴板。已对 ${selectedFile?.name} 进行加密分享。`);
    setIsShareOpen(false);
  };

  // Batch operations
  const handleBatchDownload = () => {
    if (selectedRowKeys.length === 0) return;
    message.success(`正在打包下载选中的 ${selectedRowKeys.length} 个文档项目...`);
    setSelectedRowKeys([]);
  };

  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      for (const id of selectedRowKeys) {
        await request(`/api/documents/${id}`, { method: 'DELETE' });
      }
      message.success(`已批量删除选中的 ${selectedRowKeys.length} 个文档`);
      setSelectedRowKeys([]);
      fetchDocuments();
    } catch (err: any) {
      message.error('删除文档失败');
    }
  };

  // Mock Upload Handler
  const handleCustomUpload = async (fileInfo: any) => {
    const defaultCategories = ['项目文档', '公司制度', '部门文档', '个人文档'];
    const randomCat = defaultCategories[Math.floor(Math.random() * defaultCategories.length)];
    
    try {
      await request('/api/documents', {
        method: 'POST',
        body: {
          filename: fileInfo.name,
          type: randomCat, // store category in type field
          size: fileInfo.size,
          permission: 2
        }
      });
      message.success(`[${fileInfo.name}] 上传并解析成功！`);
      fetchDocuments();
    } catch (err: any) {
      message.error(err.message || '上传文档失败');
    }
    return false; // Stop auto uploading
  };

  const parseSize = (sizeStr: string) => {
    const val = parseFloat(sizeStr);
    if (sizeStr.includes('GB')) return val * 1024 * 1024;
    if (sizeStr.includes('MB')) return val * 1024;
    if (sizeStr.includes('KB')) return val;
    return val / 1024;
  };

  const columns = [
    { 
      title: '文档名称', 
      dataIndex: 'name', 
      key: 'name',
      sorter: (a: any, b: any) => a.name.localeCompare(b.name),
      render: (name: string) => (
        <span><FileTextOutlined style={{ marginRight: 8, color: '#999' }} />{name}</span>
      )
    },
    { 
      title: '大小', 
      dataIndex: 'size', 
      key: 'size',
      sorter: (a: any, b: any) => parseSize(a.size) - parseSize(b.size)
    },
    { title: '上传者', dataIndex: 'uploader', key: 'uploader' },
    { 
      title: '分类', 
      dataIndex: 'category', 
      key: 'category',
      sorter: (a: any, b: any) => a.category.localeCompare(b.category),
      render: (cat: string) => <Tag>{cat}</Tag> 
    },
    { 
      title: '更新时间', 
      dataIndex: 'time', 
      key: 'time',
      sorter: (a: any, b: any) => a.time.localeCompare(b.time)
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" icon={<DownloadOutlined />} onClick={() => message.success(`正在下载 [${record.name}] ...`)} style={{ padding: 0 }}>下载</Button>
          <Button type="link" icon={<ShareAltOutlined />} onClick={() => openShare(record)} style={{ padding: 0 }}>分享</Button>
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>云盘文档管理</h2>
        
        <Upload showUploadList={false} beforeUpload={handleCustomUpload}>
          <Button type="primary" icon={<UploadOutlined />} style={{ background: '#4f46e5', border: 'none' }}>上传文档</Button>
        </Upload>
      </div>

      <Spin spinning={loading}>
        <Row gutter={16} style={{ marginBottom: 24 }}>
          {['项目文档', '公司制度', '部门文档', '个人文档'].map(folder => (
            <Col span={6} key={folder}>
              <Card hoverable styles={{ body: { padding: 16 } }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <FolderOutlined style={{ fontSize: 32, color: '#ffb900' }} />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{folder}</div>
                    <span style={{ fontSize: 11, color: '#9ca3af' }}>
                      {data.filter(f => f.category === folder).length} 个文件
                    </span>
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>文档名称/上传者:</span>
          <Input placeholder="输入关键字" value={searchKw} onChange={e => setSearchKw(e.target.value)} style={{ width: 180 }} />
          
          <span>分类:</span>
          <Select value={categoryFilter} onChange={setCategoryFilter} style={{ width: 120 }} placeholder="选择分类" allowClear>
            <Select.Option value="项目文档">项目文档</Select.Option>
            <Select.Option value="公司制度">公司制度</Select.Option>
            <Select.Option value="部门文档">部门文档</Select.Option>
            <Select.Option value="个人文档">个人文档</Select.Option>
          </Select>

          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {/* Batch Operations Bar */}
      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 个文档</span>
          <Space>
            <Button size="small" icon={<DownloadOutlined />} onClick={handleBatchDownload}>批量下载</Button>
            <Popconfirm title={`确定批量删除选中的 ${selectedRowKeys.length} 个文档记录吗？`} onConfirm={handleBatchDelete} okText="确定" cancelText="取消">
              <Button type="primary" danger size="small" icon={<DeleteOutlined />}>批量删除</Button>
            </Popconfirm>
            <Button size="small" onClick={() => setSelectedRowKeys([])}>取消选择</Button>
          </Space>
        </div>
      )}

      <Table 
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys
        }}
        columns={columns} 
        dataSource={data} 
        rowKey="id" 
        pagination={{ pageSize: 5 }}
      />
      </Spin>

      {/* Share Document Modal */}
      <Modal
        title={`分享文档 - ${selectedFile?.name}`}
        open={isShareOpen}
        onOk={handleShareSubmit}
        onCancel={() => setIsShareOpen(false)}
        okText="生成链接"
        cancelText="取消"
      >
        <Form layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item label="分享方式">
            <Select defaultValue="public">
              <Select.Option value="public">任何人可见</Select.Option>
              <Select.Option value="private">仅技术部可见</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="链接有效期">
            <Select defaultValue="7d">
              <Select.Option value="7d">7天</Select.Option>
              <Select.Option value="30d">30天</Select.Option>
              <Select.Option value="permanent">永久</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="权限级别">
            <Select defaultValue="view">
              <Select.Option value="view">仅可预览</Select.Option>
              <Select.Option value="download">允许下载</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
