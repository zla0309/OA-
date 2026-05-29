import { useState, useEffect } from 'react';
import { Table, Button, Tag, Space, Modal, Form, InputNumber, Input, Select, Popconfirm, message, Spin } from 'antd';
import { EditOutlined, EyeOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { request } from '../../utils/request';

export default function Performance() {
  const [data, setData] = useState<any[]>([]);
  const [allData, setAllData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [form] = Form.useForm();

  // Filters State
  const [searchKw, setSearchKw] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchPerformances = async () => {
    setLoading(true);
    try {
      const res = await request('/api/performance');
      const formatted = res.map((item: any) => {
        let status = '待自评';
        if (item.workScore > 0 && item.attitudeScore === 0) status = '待主管评分';
        if (item.workScore > 0 && item.attitudeScore > 0) status = '已归档';
        if (item.grade && item.grade !== '-') status = '已归档';

        return {
          id: item.id,
          userId: item.userId,
          name: item.userName || '未知',
          dept: item.deptName || '未知',
          period: item.month,
          selfScore: item.workScore || 0,
          managerScore: item.attitudeScore || 0,
          finalScore: item.totalScore || 0,
          level: item.grade || '-',
          status: status
        };
      });
      setAllData(formatted);
      setData(formatted);
    } catch (err: any) {
      message.error(err.message || '获取绩效列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformances();
  }, []);

  const handleSearch = () => {
    let filtered = allData.filter(p => {
      const matchKw = !searchKw || p.name.includes(searchKw);
      const matchStatus = !statusFilter || p.status === statusFilter;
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

  const openAppraisal = (record: any) => {
    setSelectedRecord(record);
    form.resetFields();
    form.setFieldsValue({
      selfScore: record.selfScore || 80,
      managerScore: record.managerScore || 80
    });
    setIsModalOpen(true);
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const { selfScore, managerScore, remark } = values;
      const finalScore = Number(((selfScore * 0.3) + (managerScore * 0.7)).toFixed(1));
      let level = 'C';
      if (finalScore >= 90) level = 'A';
      else if (finalScore >= 80) level = 'B';
      else if (finalScore >= 60) level = 'C';
      else level = 'D';

      await request(`/api/performance/${selectedRecord.id}`, {
        method: 'PUT',
        body: {
          userId: selectedRecord.userId,
          month: selectedRecord.period,
          workScore: selfScore,
          attitudeScore: managerScore,
          teamworkScore: managerScore, // simulate some values
          innovationScore: selfScore,
          totalScore: finalScore,
          grade: level
        }
      });

      message.success(`[${selectedRecord.name}] 评分完成！最终得分：${finalScore} (${level})`);
      setIsModalOpen(false);
      fetchPerformances();
    } catch (err: any) {
      if (err.name !== 'ValidationError') {
        message.error(err.message || '评分失败');
      }
    }
  };

  // Batch operations
  const handleInitiateNewRound = async () => {
    setLoading(true);
    try {
      // 1. Fetch all users
      const users = await request('/api/users');
      // 2. Determine current period
      const currentPeriod = '2026-Q2';
      
      let generated = 0;
      for (const u of users) {
        if (!allData.find(p => p.userId === u.id && p.period === currentPeriod)) {
          // Generate empty performance and post
          await request('/api/performance', {
            method: 'POST',
            body: {
              userId: u.id,
              month: currentPeriod,
              workScore: 0,
              attitudeScore: 0,
              teamworkScore: 0,
              innovationScore: 0,
              totalScore: 0,
              grade: '-'
            }
          });
          generated++;
        }
      }
      if (generated > 0) {
        message.success(`已发起 ${currentPeriod} 绩效考评！通知已发送至全体员工。`);
        fetchPerformances();
      } else {
        message.info(`所有员工 ${currentPeriod} 的绩效考评已存在。`);
      }
    } catch (err: any) {
      message.error(err.message || '发起失败');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchArchive = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      for (const id of selectedRowKeys) {
        const item = allData.find(p => p.id === id);
        if (item) {
          const finalScore = item.finalScore > 0 ? item.finalScore : 80;
          let level = item.level !== '-' ? item.level : 'B';
          await request(`/api/performance/${id}`, {
            method: 'PUT',
            body: {
              userId: item.userId,
              month: item.period,
              workScore: item.selfScore || 80,
              attitudeScore: item.managerScore || 80,
              totalScore: finalScore,
              grade: level
            }
          });
        }
      }
      message.success(`已批量归档所选的 ${selectedRowKeys.length} 个绩效考核`);
      setSelectedRowKeys([]);
      fetchPerformances();
    } catch (err: any) {
      message.error('归档失败');
    }
  };

  const handleBatchReset = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      for (const id of selectedRowKeys) {
        await request(`/api/performance/${id}`, { method: 'DELETE' }); // Simulating reset by deleting or we can PUT zeros. DELETE is fine to completely restart.
      }
      message.success(`已批量删除所选 ${selectedRowKeys.length} 项评分，员工需重新填写`);
      setSelectedRowKeys([]);
      fetchPerformances();
    } catch (err: any) {
      message.error('重置失败');
    }
  };

  const columns = [
    { 
      title: '姓名', 
      dataIndex: 'name', 
      key: 'name',
      sorter: (a: any, b: any) => a.name.localeCompare(b.name)
    },
    { title: '部门', dataIndex: 'dept', key: 'dept' },
    { title: '考核周期', dataIndex: 'period', key: 'period' },
    { title: '自评分', dataIndex: 'selfScore', key: 'selfScore', render: (val: number) => val || '-' },
    { title: '主管评分', dataIndex: 'managerScore', key: 'managerScore', render: (val: number) => val || '-' },
    { 
      title: '综合得分', 
      dataIndex: 'finalScore', 
      key: 'finalScore',
      sorter: (a: any, b: any) => a.finalScore - b.finalScore,
      render: (val: number) => val || '-' 
    },
    { 
      title: '考核等级', 
      dataIndex: 'level', 
      key: 'level',
      sorter: (a: any, b: any) => a.level.localeCompare(b.level),
      render: (level: string) => {
        const colors: Record<string, string> = { 'A': 'success', 'B': 'processing', 'C': 'warning', 'D': 'error' };
        return level !== '-' ? <Tag color={colors[level]}>{level}</Tag> : '-';
      }
    },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      sorter: (a: any, b: any) => a.status.localeCompare(b.status),
      render: (status: string) => {
        const color = status === '已归档' ? 'default' : 'warning';
        return <Tag color={color}>{status}</Tag>;
      }
    },
    {
      key: 'action',
      title: '操作',
      render: (_: any, record: any) => (
        <Space size="middle">
          {record.status !== '已归档' ? (
            <Button type="link" icon={<EditOutlined />} onClick={() => openAppraisal(record)} style={{ padding: 0 }}>评分</Button>
          ) : (
            <Button type="link" icon={<EyeOutlined />} onClick={() => message.info(`[${record.name}] 的考评结果为 ${record.level}，已归档成功。`)} style={{ padding: 0 }}>详情</Button>
          )}
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <Spin spinning={loading}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>绩效考核管理</h2>
        <Button type="primary" style={{ background: '#4f46e5', border: 'none' }} onClick={handleInitiateNewRound}>
          发起新一轮绩效
        </Button>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>员工姓名:</span>
          <Input placeholder="输入员工姓名" value={searchKw} onChange={e => setSearchKw(e.target.value)} style={{ width: 180 }} />
          
          <span>考核状态:</span>
          <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 150 }} placeholder="选择状态" allowClear>
            <Select.Option value="待自评">待自评</Select.Option>
            <Select.Option value="待主管评分">待主管评分</Select.Option>
            <Select.Option value="已归档">已归档</Select.Option>
          </Select>

          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {/* Batch Operations Bar */}
      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 个绩效记录</span>
          <Space>
            <Button size="small" onClick={handleBatchArchive}>批量一键归档</Button>
            <Popconfirm title={`确定要重置这 ${selectedRowKeys.length} 个员工的评分吗？`} onConfirm={handleBatchReset} okText="确定" cancelText="取消">
              <Button type="primary" danger size="small">批量重置评分</Button>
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

      {/* Appraisal Modal */}
      <Modal
        title={`绩效评分 - ${selectedRecord?.name} (${selectedRecord?.period})`}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={() => setIsModalOpen(false)}
        okText="提交评分"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" name="appraisalForm" style={{ marginTop: 16 }}>
          <Form.Item 
            name="selfScore" 
            label="自评分数 (权重30%)" 
            rules={[
              { required: true, message: '请录入自评分！' },
              { type: 'number', min: 0, max: 100, message: '分数必须在 0 ~ 100 之间！' }
            ]}
          >
            <InputNumber min={0} max={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item 
            name="managerScore" 
            label="主管评分 (权重70%)" 
            rules={[
              { required: true, message: '请录入主管评分！' },
              { type: 'number', min: 0, max: 100, message: '分数必须在 0 ~ 100 之间！' }
            ]}
          >
            <InputNumber min={0} max={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="remark" label="评语反馈">
            <Input.TextArea placeholder="请输入对员工的详细考核评价与改进建议..." rows={3} />
          </Form.Item>
        </Form>
      </Modal>
      </Spin>
    </div>
  );
}
