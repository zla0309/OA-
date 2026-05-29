import { useState, useEffect } from 'react';
import { Table, Button, Card, Row, Col, Space, Tag, Modal, Form, Input, Select, Popconfirm, message, Spin } from 'antd';
import { PlusOutlined, SearchOutlined, ReloadOutlined, DeleteOutlined, GiftOutlined, InboxOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../utils/request';

export default function Asset() {
  const [data, setData] = useState<any[]>([]);
  const [allData, setAllData] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [form] = Form.useForm();
  const [assignForm] = Form.useForm();

  // Filters State
  const [searchKw, setSearchKw] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const res = await request('/api/assets');
      const formatted = res.map((item: any) => {
        let statusStr = '闲置';
        if (item.status === 1) statusStr = '使用中';
        if (item.status === 2) statusStr = '维修中';
        
        return {
          id: item.id,
          assetNo: item.assetNo || `AST-${item.id}`,
          name: item.name,
          model: '标准配置',
          type: item.type || '通用',
          user: item.userName || '-',
          userId: item.userId,
          status: statusStr,
          statusId: item.status,
          buyDate: item.createdAt ? item.createdAt.substring(0, 10) : '-'
        };
      });
      setAllData(formatted);
      setData(formatted);
    } catch (err: any) {
      message.error(err.message || '获取资产列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await request('/api/users');
      setUsers(res || []);
    } catch (err: any) {
      console.error('Failed to fetch users:', err);
    }
  };

  useEffect(() => {
    fetchAssets();
    fetchUsers();
  }, []);

  const handleSearch = () => {
    let filtered = allData.filter(item => {
      const matchKw = !searchKw || item.name.toLowerCase().includes(searchKw.toLowerCase()) || item.user.includes(searchKw);
      const matchStatus = !statusFilter || item.status === statusFilter;
      const matchType = !typeFilter || item.type === typeFilter;
      return matchKw && matchStatus && matchType;
    });
    setData(filtered);
    setSelectedRowKeys([]);
  };

  const handleReset = () => {
    setSearchKw('');
    setStatusFilter('');
    setTypeFilter('');
    setData(allData);
    setSelectedRowKeys([]);
    message.info('筛选条件已重置');
  };

  const handleCreate = () => {
    form.validateFields().then(async values => {
      try {
        const { name, type } = values;
        await request('/api/assets', {
          method: 'POST',
          body: {
            name,
            type,
            assetNo: `AST-${new Date().getTime().toString().substring(5)}`,
            status: 0,
            userId: 0
          }
        });
        message.success('新购固定资产录入成功！');
        setIsModalOpen(false);
        fetchAssets();
      } catch (err: any) {
        message.error(err.message || '录入失败');
      }
    });
  };

  const openAssign = (record: any) => {
    setSelectedAsset(record);
    assignForm.resetFields();
    setIsAssignOpen(true);
  };

  const handleAssign = () => {
    assignForm.validateFields().then(async values => {
      try {
        const { user } = values;
        const targetUser = users.find((u: any) => u.name === user);
        if (!targetUser) {
          message.error('未找到该员工，请重新选择');
          return;
        }

        await request(`/api/assets/${selectedAsset.id}`, {
          method: 'PUT',
          body: {
            name: selectedAsset.name,
            type: selectedAsset.type,
            assetNo: selectedAsset.assetNo,
            status: 1, // 使用中
            userId: targetUser.id
          }
        });
        message.success(`资产 [${selectedAsset.name}] 已成功派发给员工：${user}`);
        setIsAssignOpen(false);
        fetchAssets();
      } catch (err: any) {
        message.error(err.message || '派发失败');
      }
    });
  };

  const handleReturn = async (record: any) => {
    try {
      await request(`/api/assets/${record.id}`, {
        method: 'PUT',
        body: {
          name: record.name,
          type: record.type,
          assetNo: record.assetNo,
          status: 0, // 闲置
          userId: 0
        }
      });
      message.success(`资产 [${record.name}] 归还退库成功！`);
      fetchAssets();
    } catch (err: any) {
      message.error(err.message || '退库失败');
    }
  };

  const handleDeRegister = async (id: number) => {
    try {
      await request(`/api/assets/${id}`, { method: 'DELETE' });
      message.success('资产项目已成功注销！');
      fetchAssets();
    } catch (err: any) {
      message.error(err.message || '注销失败');
    }
  };

  // Batch operations
  const handleBatchReturn = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      for (const id of selectedRowKeys) {
        const item = allData.find(x => x.id === id);
        if (item && item.status === '使用中') {
          await request(`/api/assets/${item.id}`, {
            method: 'PUT',
            body: {
              name: item.name,
              type: item.type,
              assetNo: item.assetNo,
              status: 0,
              userId: 0
            }
          });
        }
      }
      message.success(`已批量对选中的在用资产办理退库归还手续`);
      setSelectedRowKeys([]);
      fetchAssets();
    } catch (err: any) {
      message.error('批量归还失败');
    }
  };

  const handleBatchDeRegister = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      for (const id of selectedRowKeys) {
        await request(`/api/assets/${id}`, { method: 'DELETE' });
      }
      message.success(`已成功批量注销这 ${selectedRowKeys.length} 件资产设备`);
      setSelectedRowKeys([]);
      fetchAssets();
    } catch (err: any) {
      message.error('批量注销失败');
    }
  };

  const columns = [
    { title: '资产编号', dataIndex: 'assetNo', key: 'assetNo', sorter: (a: any, b: any) => a.assetNo.localeCompare(b.assetNo) },
    { title: '资产名称', dataIndex: 'name', key: 'name', fontWeight: 'bold' },
    { title: '规格型号', dataIndex: 'model', key: 'model' },
    { 
      title: '类型', 
      dataIndex: 'type', 
      key: 'type',
      sorter: (a: any, b: any) => a.type.localeCompare(b.type),
      render: (t: string) => <Tag>{t}</Tag> 
    },
    { title: '当前使用者', dataIndex: 'user', key: 'user' },
    { 
      title: '资产状态', 
      dataIndex: 'status', 
      key: 'status',
      sorter: (a: any, b: any) => a.status.localeCompare(b.status),
      render: (status: string) => {
        const colors: Record<string, string> = { '使用中': 'processing', '闲置': 'success', '维修中': 'error' };
        return <Tag color={colors[status]}>{status}</Tag>;
      }
    },
    { 
      title: '购入日期', 
      dataIndex: 'buyDate', 
      key: 'buyDate',
      sorter: (a: any, b: any) => dayjs(a.buyDate).unix() - dayjs(b.buyDate).unix(),
      render: (val: string) => val !== '-' ? val : 'N/A'
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          {record.status === '闲置' && (
            <Button type="link" onClick={() => openAssign(record)} style={{ padding: 0 }}>派发</Button>
          )}
          {record.status === '使用中' && (
            <Popconfirm title="确认办理资产归还吗？" onConfirm={() => handleReturn(record)} okText="确认" cancelText="取消">
              <Button type="link" style={{ color: '#f59e0b', padding: 0 }}>退库</Button>
            </Popconfirm>
          )}
          <Popconfirm title="确认注销此资产设备吗？" onConfirm={() => handleDeRegister(record.id)} okText="确认" cancelText="取消">
            <Button type="link" danger style={{ padding: 0 }}>注销</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <Spin spinning={loading}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>公司资产设备管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setIsModalOpen(true); }} style={{ background: '#4f46e5', border: 'none' }}>新购资产入库</Button>
      </div>

      {/* Asset Status Overview Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <span style={{ fontSize: 12, color: '#9ca3af' }}>资产总数</span>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{data.length} 件</div>
          </Card>
        </Col>
        <Col span={8}>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <span style={{ fontSize: 12, color: '#9ca3af' }}>在用设备</span>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#4f46e5' }}>{data.filter(x => x.status === '使用中').length} 件</div>
          </Card>
        </Col>
        <Col span={8}>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <span style={{ fontSize: 12, color: '#9ca3af' }}>库存闲置</span>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#10b981' }}>{data.filter(x => x.status === '闲置').length} 件</div>
          </Card>
        </Col>
      </Row>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>资产名称/使用者:</span>
          <Input placeholder="输入资产名称/领用人" value={searchKw} onChange={e => setSearchKw(e.target.value)} style={{ width: 180 }} />
          
          <span>资产分类:</span>
          <Select value={typeFilter} onChange={setTypeFilter} style={{ width: 120 }} placeholder="选择类别" allowClear>
            <Select.Option value="电子设备">电子设备</Select.Option>
            <Select.Option value="办公配件">办公配件</Select.Option>
            <Select.Option value="行政家具">行政家具</Select.Option>
          </Select>

          <span>资产状态:</span>
          <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 120 }} placeholder="选择状态" allowClear>
            <Select.Option value="使用中">使用中</Select.Option>
            <Select.Option value="闲置">闲置</Select.Option>
            <Select.Option value="维修中">维修中</Select.Option>
          </Select>

          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {/* Batch Operations Bar */}
      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 件资产</span>
          <Space>
            <Popconfirm title="确定要将选中的在用资产全部办理归还退库吗？" onConfirm={handleBatchReturn} okText="确定" cancelText="取消">
              <Button size="small" icon={<InboxOutlined />}>批量退库</Button>
            </Popconfirm>
            <Popconfirm title={`确定批量注销选中的 ${selectedRowKeys.length} 个资产设备吗？`} onConfirm={handleBatchDeRegister} okText="确定" cancelText="取消">
              <Button type="primary" danger size="small" icon={<DeleteOutlined />}>批量注销</Button>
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

      {/* Add Asset Modal */}
      <Modal
        title="固定资产录入"
        open={isModalOpen}
        onOk={handleCreate}
        onCancel={() => setIsModalOpen(false)}
        okText="录入"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" name="assetForm" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="资产名称" rules={[{ required: true, message: '资产名称为必填项！' }]}>
            <Input placeholder="如：MacBook Pro 14" />
          </Form.Item>
          <Form.Item name="model" label="型号/配置" rules={[{ required: true, message: '设备型号规格为必填项！' }]}>
            <Input placeholder="具体配置参数" />
          </Form.Item>
          <Form.Item name="type" label="类别" rules={[{ required: true, message: '请选择资产类别！' }]}>
            <Select placeholder="选择类别">
              <Select.Option value="电子设备">电子设备</Select.Option>
              <Select.Option value="办公配件">办公配件</Select.Option>
              <Select.Option value="行政家具">行政家具</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Assign Asset Modal */}
      <Modal
        title={`领用派发 - ${selectedAsset?.name}`}
        open={isAssignOpen}
        onOk={handleAssign}
        onCancel={() => setIsAssignOpen(false)}
        okText="确认派发"
        cancelText="取消"
      >
        <Form form={assignForm} layout="vertical" name="assignForm" style={{ marginTop: 16 }}>
          <Form.Item name="user" label="领用人姓名" rules={[{ required: true, message: '请选择领用员工！' }]}>
            <Select placeholder="请选择领用资产的员工" showSearch optionFilterProp="children">
              {users.map(u => (
                <Select.Option key={u.id} value={u.name}>{u.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
      </Spin>
    </div>
  );
}
