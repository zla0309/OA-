import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, Select, Popconfirm, message, Spin } from 'antd';
import { PlusOutlined, SearchOutlined, ReloadOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../utils/request';

export default function Handover() {
  const [data, setData] = useState<any[]>([]);
  const [allData, setAllData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [form] = Form.useForm();

  // Filters State
  const [searchKw, setSearchKw] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [handoverRes, userRes] = await Promise.all([
        request('/api/handovers'),
        request('/api/users')
      ]);
      setUsers(userRes || []);
      const formatted = handoverRes.map((item: any) => ({
        id: item.id,
        fromUserId: item.fromUserId,
        fromUserName: item.fromUserName || '未知',
        toUserId: item.toUserId,
        toUserName: item.toUserName || '未知',
        content: item.content || '-',
        status: item.status,
        createdAt: item.createdAt ? dayjs(item.createdAt).format('YYYY-MM-DD HH:mm:ss') : '-'
      }));
      setAllData(formatted);
      setData(formatted);
    } catch (err: any) {
      message.error(err.message || '获取工作交接列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSearch = () => {
    let filtered = allData.filter(item => {
      const matchKw = !searchKw || item.fromUserName.includes(searchKw) || item.toUserName.includes(searchKw) || item.content.includes(searchKw);
      const matchStatus = statusFilter === '' ? true : item.status === Number(statusFilter);
      return matchKw && matchStatus;
    });
    setData(filtered);
    setSelectedRowKeys([]);
  };

  const handleReset = () => {
    setSearchKw('');
    setStatusFilter('');
    setData(allData);
    setSelectedRowKeys([]);
    message.info('筛选条件已重置');
  };

  const openModal = (record?: any) => {
    setSelectedRecord(record || null);
    form.resetFields();
    if (record) {
      form.setFieldsValue({
        fromUserId: record.fromUserId,
        toUserId: record.toUserId,
        content: record.content,
        status: record.status
      });
    } else {
      form.setFieldsValue({ status: 0 });
    }
    setIsModalOpen(true);
  };

  const handleOk = () => {
    form.validateFields().then(async values => {
      try {
        if (selectedRecord) {
          // Update
          await request(`/api/handovers/${selectedRecord.id}`, {
            method: 'PUT',
            body: { ...values, id: selectedRecord.id }
          });
          message.success('交接记录更新成功');
        } else {
          // Create
          await request('/api/handovers', {
            method: 'POST',
            body: values
          });
          message.success('交接记录创建成功');
        }
        setIsModalOpen(false);
        fetchData();
      } catch (err: any) {
        message.error(err.message || '操作失败');
      }
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await request(`/api/handovers/${id}`, { method: 'DELETE' });
      message.success('记录已删除');
      fetchData();
    } catch (err: any) {
      message.error(err.message || '删除失败');
    }
  };

  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      for (const id of selectedRowKeys) {
        await request(`/api/handovers/${id}`, { method: 'DELETE' });
      }
      message.success(`已批量删除 ${selectedRowKeys.length} 条记录`);
      setSelectedRowKeys([]);
      fetchData();
    } catch (err: any) {
      message.error('批量删除失败');
    }
  };

  const columns = [
    { title: '交接人', dataIndex: 'fromUserName', key: 'fromUserName' },
    { title: '接收人', dataIndex: 'toUserName', key: 'toUserName' },
    { title: '交接内容', dataIndex: 'content', key: 'content', ellipsis: true },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', sorter: (a: any, b: any) => dayjs(a.createdAt).unix() - dayjs(b.createdAt).unix() },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status: number) => {
        const statusMap: Record<number, { text: string, color: string }> = {
          0: { text: '待交接', color: 'default' },
          1: { text: '进行中', color: 'processing' },
          2: { text: '已完成', color: 'success' }
        };
        return <Tag color={statusMap[status]?.color || 'default'}>{statusMap[status]?.text || '未知'}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" icon={<EditOutlined />} onClick={() => openModal(record)} style={{ padding: 0 }}>编辑</Button>
          <Popconfirm title="确认删除此交接记录吗？" onConfirm={() => handleDelete(record.id)} okText="确认" cancelText="取消">
            <Button type="link" danger icon={<DeleteOutlined />} style={{ padding: 0 }}>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <Spin spinning={loading}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>工作交接管理</h2>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()} style={{ background: '#4f46e5', border: 'none' }}>新增交接</Button>
        </div>

        <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
          <Space wrap>
            <span>关键词:</span>
            <Input placeholder="姓名/交接内容" value={searchKw} onChange={e => setSearchKw(e.target.value)} style={{ width: 180 }} />
            
            <span>状态:</span>
            <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 120 }} placeholder="选择状态" allowClear>
              <Select.Option value="0">待交接</Select.Option>
              <Select.Option value="1">进行中</Select.Option>
              <Select.Option value="2">已完成</Select.Option>
            </Select>

            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
          </Space>
        </div>

        {selectedRowKeys.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
            <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 项</span>
            <Space>
              <Popconfirm title={`确定批量删除这 ${selectedRowKeys.length} 项记录吗？`} onConfirm={handleBatchDelete} okText="确定" cancelText="取消">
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
          pagination={{ pageSize: 10 }}
        />

        <Modal
          title={selectedRecord ? '编辑交接记录' : '新增交接记录'}
          open={isModalOpen}
          onOk={handleOk}
          onCancel={() => setIsModalOpen(false)}
          okText="保存"
          cancelText="取消"
        >
          <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
            <Form.Item name="fromUserId" label="交接人" rules={[{ required: true, message: '请选择交接人！' }]}>
              <Select placeholder="选择交接人" showSearch optionFilterProp="children">
                {users.map(u => <Select.Option key={u.id} value={u.id}>{u.name}</Select.Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="toUserId" label="接收人" rules={[{ required: true, message: '请选择接收人！' }]}>
              <Select placeholder="选择接收人" showSearch optionFilterProp="children">
                {users.map(u => <Select.Option key={u.id} value={u.id}>{u.name}</Select.Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="status" label="交接状态">
              <Select>
                <Select.Option value={0}>待交接</Select.Option>
                <Select.Option value={1}>进行中</Select.Option>
                <Select.Option value={2}>已完成</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item name="content" label="交接内容" rules={[{ required: true, message: '请输入交接内容！' }]}>
              <Input.TextArea rows={4} placeholder="描述交接的具体工作事项..." />
            </Form.Item>
          </Form>
        </Modal>
      </Spin>
    </div>
  );
}
