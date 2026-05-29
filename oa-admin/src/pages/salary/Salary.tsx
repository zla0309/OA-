import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, InputNumber, Popconfirm, message, Spin, Row, Col, Divider, Select } from 'antd';
import { SendOutlined, EditOutlined, SearchOutlined, ReloadOutlined, DeleteOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { request } from '../../utils/request';

export default function Salary() {
  const [data, setData] = useState<any[]>([]);
  const [allData, setAllData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [form] = Form.useForm();

  const [searchKw, setSearchKw] = useState('');

  const fetchSalaries = async () => {
    setLoading(true);
    try {
      const res = await request('/api/salary');
      const formatted = res.map((item: any) => ({
        ...item,
        name: item.userName || '未知员工',
        dept: item.deptName || '未知部门',
        key: item.id
      }));
      setAllData(formatted);
      setData(formatted);
    } catch (err: any) {
      message.error(err.message || '获取薪资列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalaries();
  }, []);

  const handleSearch = () => {
    let filtered = allData.filter(s => {
      return !searchKw || s.name.includes(searchKw) || s.dept.includes(searchKw);
    });
    setData(filtered);
    setSelectedRowKeys([]);
  };

  const handleReset = () => {
    setSearchKw('');
    setData(allData);
    setSelectedRowKeys([]);
  };

  const openEdit = (record: any) => {
    setSelectedRecord(record);
    form.resetFields();
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      await request(`/api/salary/${selectedRecord.id}`, {
        method: 'PUT',
        body: {
          ...values,
          userId: selectedRecord.userId,
          month: selectedRecord.month
        }
      });
      message.success(`[${selectedRecord.name}] 的工资明细已调整！`);
      setIsModalOpen(false);
      fetchSalaries();
    } catch (err: any) {
      if (err.name !== 'ValidationError') {
        message.error(err.message || '调整失败');
      }
    }
  };

  const generateMonthBills = async () => {
    setLoading(true);
    try {
      const users = await request('/api/users');
      const currentMonth = new Date().toISOString().substring(0, 7);
      
      let generated = 0;
      const targetUsers = users.filter((u: any) => u.role !== '管理员' && u.username !== 'admin');
      for (const u of targetUsers) {
        if (!allData.find(s => s.userId === u.id && s.month === currentMonth)) {
          // Mock data matching the Excel template
          const base = 8000 + Math.floor(Math.random() * 5000);
          const pos = 2000 + Math.floor(Math.random() * 2000);
          const perf = 1000 + Math.floor(Math.random() * 4000);
          
          await request('/api/salary', {
            method: 'POST',
            body: {
              userId: u.id,
              month: currentMonth,
              baseSalary: base,
              positionSalary: pos,
              performanceSalary: perf,
              overtimePay: Math.floor(Math.random() * 1000),
              allowances: 1500, // Meal/Transit
              bonus: 0,
              
              pensionPersonal: base * 0.08,
              medicalPersonal: base * 0.02,
              unemploymentPersonal: base * 0.005,
              housingFundPersonal: base * 0.12,
              personalTax: 300 + Math.floor(Math.random() * 1000),
              otherDeductions: 0,
              status: 0, // 0: 待发
              remarks: '全勤，绩效系数 1.0'
            }
          });
          generated++;
        }
      }
      if (generated > 0) {
        message.success(`已成功为 ${generated} 名员工生成了本月（${currentMonth}）极其详细的工资表！`);
        fetchSalaries();
      } else {
        message.info('所有在职员工本月的工资表均已生成，无需重复生成。');
      }
    } catch (err: any) {
      message.error(err.message || '生成失败');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      for (const id of selectedRowKeys) {
        await request(`/api/salary/${id}`, { method: 'DELETE' });
      }
      message.success(`已删除 ${selectedRowKeys.length} 条记录`);
      setSelectedRowKeys([]);
      fetchSalaries();
    } catch (err: any) {
      message.error(err.message || '删除失败');
    }
  };

  const statusMap: any = {
    0: { text: '待发放', color: 'default' },
    1: { text: '待审批', color: 'processing' },
    2: { text: '已审批', color: 'processing' },
    3: { text: '已发放', color: 'success' },
    4: { text: '已签收', color: 'success' }
  };

  const columns = [
    { title: '姓名', dataIndex: 'name', key: 'name', fixed: 'left' as any, width: 100 },
    { title: '部门', dataIndex: 'dept', key: 'dept', width: 120 },
    { title: '薪资月份', dataIndex: 'month', key: 'month', width: 100 },
    { 
      title: '基本工资', 
      dataIndex: 'baseSalary', 
      key: 'baseSalary',
      render: (val: number) => `¥${(val || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}` 
    },
    { 
      title: '岗位工资', 
      dataIndex: 'positionSalary', 
      key: 'positionSalary',
      render: (val: number) => `¥${(val || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}` 
    },
    { 
      title: '应发合计', 
      dataIndex: 'totalPayable', 
      key: 'totalPayable',
      render: (val: number) => <span style={{color: '#d97706'}}>¥{(val || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
    },
    { 
      title: '代扣合计', 
      dataIndex: 'totalDeductions', 
      key: 'totalDeductions',
      render: (val: number) => <span style={{color: '#dc2626'}}>- ¥{(val || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
    },
    { 
      title: '实发薪资', 
      dataIndex: 'netSalary', 
      key: 'netSalary',
      render: (val: number) => <strong style={{ color: '#4f46e5', fontSize: 16 }}>¥{(val || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</strong> 
    },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status: number) => (
        <Tag color={statusMap[status]?.color || 'default'}>{statusMap[status]?.text || '未知'}</Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right' as any,
      width: 150,
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)} style={{ padding: 0 }}>明细</Button>
          <Popconfirm title="确定要删除该薪资记录吗？" onConfirm={() => {
            setSelectedRowKeys([record.id]);
            handleBatchDelete();
          }} okText="确认" cancelText="取消">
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
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>薪资管理 (工资条)</h2>
        <Space>
          <Button type="primary" onClick={generateMonthBills} icon={<SendOutlined />} style={{ background: '#4f46e5', border: 'none' }}>一键生成本月工资条</Button>
        </Space>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>姓名/部门:</span>
          <Input placeholder="员工姓名/所属部门" value={searchKw} onChange={e => setSearchKw(e.target.value)} style={{ width: 180 }} />
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 个记录</span>
          <Space>
            <Popconfirm title={`确定批量删除这 ${selectedRowKeys.length} 项？`} onConfirm={handleBatchDelete}>
              <Button type="primary" danger size="small" icon={<DeleteOutlined />}>批量删除</Button>
            </Popconfirm>
            <Button size="small" onClick={() => setSelectedRowKeys([])}>取消</Button>
          </Space>
        </div>
      )}

      <Table 
        rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
        columns={columns} 
        dataSource={data} 
        rowKey="id" 
        scroll={{ x: 1200 }}
        pagination={{ pageSize: 8 }}
      />

      <Modal
        title={<div><EditOutlined /> {selectedRecord?.name} 的薪资核算明细 ({selectedRecord?.month})</div>}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={() => setIsModalOpen(false)}
        width={800}
        okText="保存并重新核算"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Divider orientation={'left' as any} style={{ margin: '12px 0' }}>应发项（税前）</Divider>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="baseSalary" label="基本工资"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="positionSalary" label="岗位工资"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="performanceSalary" label="绩效工资"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="overtimePay" label="加班费"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="allowances" label="各项补贴"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="bonus" label="奖金/提成"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
          </Row>

          <Divider orientation={'left' as any} style={{ margin: '12px 0' }}>代扣项（五险一金及个税）</Divider>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="pensionPersonal" label="养老保险 (个人)"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="medicalPersonal" label="医疗保险 (个人)"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="unemploymentPersonal" label="失业保险 (个人)"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="housingFundPersonal" label="住房公积金 (个人)"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="personalTax" label="个人所得税"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="otherDeductions" label="其他扣款 (考勤/罚款等)"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
          </Row>
          
          <Divider orientation={'left' as any} style={{ margin: '12px 0' }}>附加信息</Divider>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="status" label="工资单状态">
                <Select placeholder="选择状态">
                  <Select.Option value={0}>待发放</Select.Option>
                  <Select.Option value={1}>待审批</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item name="remarks" label="发放备注">
                <Input placeholder="例如：考勤全勤，绩效评级A" />
              </Form.Item>
            </Col>
          </Row>
          
          <div style={{ padding: '12px', background: '#fffbeb', border: '1px solid #fef3c7', borderRadius: 8, marginTop: 10 }}>
            <InfoCircleOutlined style={{ color: '#d97706', marginRight: 8 }} />
            <span style={{ color: '#92400e', fontSize: 13 }}>系统会自动帮您累加以上各项，算出“应发合计”、“代扣合计”以及最终的“实发工资”。无需手动计算！</span>
          </div>
        </Form>
      </Modal>
      </Spin>
    </div>
  );
}
