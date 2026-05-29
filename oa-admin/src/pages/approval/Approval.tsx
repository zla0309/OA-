import { useState, useEffect } from 'react';
import { Table, Button, Tabs, Tag, Space, Modal, Form, Input, Select, message, Popconfirm, Row, Col, InputNumber, Divider } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, EyeOutlined, SearchOutlined, PlusOutlined, InfoCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../utils/request';

const typeMapToFrontend: Record<string, string> = {
  'LEAVE': '请假',
  'EXPENSE': '报销',
  'TRAVEL': '出差',
  'OVERTIME': '加班',
  'PURCHASE': '采购',
  'SEAL': '印章',
};

const typeMapToBackend: Record<string, string> = {
  '请假': 'LEAVE',
  '报销': 'EXPENSE',
  '出差': 'TRAVEL',
  '加班': 'OVERTIME',
  '采购': 'PURCHASE',
  '印章': 'SEAL',
};

export default function Approval() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedApproval, setSelectedApproval] = useState<any>(null);
  
  // Modals visibility
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  const [form] = Form.useForm();
  const [createForm] = Form.useForm();
  const [salaryForm] = Form.useForm();

  // Salary data mapping for Approval Details
  const [selectedSalaryId, setSelectedSalaryId] = useState<number | null>(null);
  const [salaryData, setSalaryData] = useState<any>(null);

  // Filters State
  const [searchKw, setSearchKw] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Batch Selection State
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  // Personnel List for choosing Approvers
  const [users, setUsers] = useState<any[]>([]);

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      let url = '/api/approval/list';
      const params = new URLSearchParams();
      
      if (activeTab === 'pending') {
        params.append('isTodo', 'true');
      } else if (activeTab === 'approved') {
        params.append('status', '1');
      } else if (activeTab === 'rejected') {
        params.append('status', '2');
      }

      if (typeFilter) {
        const backendType = typeMapToBackend[typeFilter];
        if (backendType) {
          params.append('type', backendType);
        }
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const res = await request(url);
      
      const formatted = res.map((item: any) => {
        const statusMap = ['待审批', '已通过', '已拒绝'];
        
        let reason = '';
        try {
          if (item.content) {
            const parsed = JSON.parse(item.content);
            reason = parsed.reason || parsed.remark || item.title || '无描述';
          }
        } catch (e) {
          reason = item.content || '无描述';
        }

        return {
          id: item.id,
          approvalNo: item.approvalNo,
          type: typeMapToFrontend[item.type] || item.type,
          title: item.title,
          user: item.applicantName || '员工',
          dept: item.deptName || '技术部',
          time: item.createdAt ? dayjs(item.createdAt).format('YYYY-MM-DD HH:mm') : '',
          status: statusMap[item.status] || '待审批',
          reason: reason
        };
      });

      // Client-side search keyword filtering
      const filtered = formatted.filter((a: any) => {
        return !searchKw || 
          a.title.toLowerCase().includes(searchKw.toLowerCase()) || 
          a.user.toLowerCase().includes(searchKw.toLowerCase()) || 
          String(a.id).includes(searchKw) ||
          (a.approvalNo && a.approvalNo.includes(searchKw));
      });

      setData(filtered);
    } catch (err: any) {
      message.error(err.message || '获取审批列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await request('/api/users');
      setUsers(res || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  useEffect(() => {
    fetchApprovals();
    fetchUsers();
  }, [activeTab, typeFilter]);

  const handleSearch = () => {
    fetchApprovals();
    setSelectedRowKeys([]);
  };

  const handleReset = () => {
    setSearchKw('');
    setTypeFilter('');
    setSelectedRowKeys([]);
    setTimeout(() => {
      fetchApprovals();
    }, 0);
  };

  const handleApprove = async (record: any, action: '已通过' | '已拒绝') => {
    try {
      const resultVal = action === '已通过' ? 1 : 2;
      await request(`/api/approval/${record.id}/approve`, {
        method: 'POST',
        body: {
          result: resultVal,
          comment: '快速审批通过'
        }
      });
      message.success(`审批操作成功：${action}`);
      fetchApprovals();
    } catch (err: any) {
      message.error(err.message || '审批操作失败');
    }
  };

  const showApproveModal = async (record: any) => {
    setSelectedApproval(record);
    form.resetFields();
    
    // If it's a Salary Approval, load the salary details
    if (record.type === '薪资发放') {
      try {
        const details = await request(`/api/approval/${record.id}`);
        const contentStr = details.approval?.content || details.content;
        if (contentStr) {
          const contentObj = JSON.parse(contentStr);
          if (contentObj.salaryId) {
            setSelectedSalaryId(contentObj.salaryId);
            const salaryRes = await request(`/api/salary/${contentObj.salaryId}`);
            setSalaryData(salaryRes);
            salaryForm.setFieldsValue(salaryRes);
          }
        }
      } catch(e) {}
    } else {
      setSelectedSalaryId(null);
      setSalaryData(null);
    }

    setIsModalOpen(true);
  };

  const handleModalSubmit = async (action: '已通过' | '已拒绝') => {
    if (!selectedApproval) return;
    try {
      const remark = form.getFieldValue('remark') || '';
      const resultVal = action === '已通过' ? 1 : 2;
      
      // Save salary modifications if it's a salary approval
      if (selectedSalaryId) {
        try {
          const values = await salaryForm.validateFields();
          await request(`/api/salary/${selectedSalaryId}`, {
            method: 'PUT',
            body: { ...salaryData, ...values, id: selectedSalaryId }
          });
        } catch (e: any) {
          if (e.message) message.error(e.message || '更新薪资数据失败，无法完成审批');
          return;
        }
      }

      await request(`/api/approval/${selectedApproval.id}/approve`, {
        method: 'POST',
        body: {
          result: resultVal,
          comment: remark
        }
      });
      message.success(`审批已处理：${action}`);
      setIsModalOpen(false);
      fetchApprovals();
    } catch (err: any) {
      message.error(err.message || '处理审批失败');
    }
  };

  const showDetailModal = async (record: any) => {
    try {
      const details = await request(`/api/approval/${record.id}`);
      setSelectedApproval({
        ...record,
        nodes: details.nodes || []
      });
      setIsDetailOpen(true);
      
      // If it's a Salary Approval, load the salary details
      const contentStr = details.approval?.content || details.content;
      if (record.type === '薪资发放' && contentStr) {
        try {
          const contentObj = JSON.parse(contentStr);
          if (contentObj.salaryId) {
            setSelectedSalaryId(contentObj.salaryId);
            const salaryRes = await request(`/api/salary/${contentObj.salaryId}`);
            setSalaryData(salaryRes);
            salaryForm.setFieldsValue(salaryRes);
          }
        } catch(e) {}
      } else {
        setSelectedSalaryId(null);
        setSalaryData(null);
      }
    } catch (err: any) {
      message.error(err.message || '获取审批详情失败');
    }
  };

  const handleBatchApprove = async (action: '已通过' | '已拒绝') => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择需要批量处理的审批记录！');
      return;
    }
    
    let successCount = 0;
    const resultVal = action === '已通过' ? 1 : 2;
    
    for (const key of selectedRowKeys) {
      try {
        await request(`/api/approval/${key}/approve`, {
          method: 'POST',
          body: {
            result: resultVal,
            comment: '批量自动处理'
          }
        });
        successCount++;
      } catch (err) {
        console.error(`Batch approval failed for id ${key}:`, err);
      }
    }

    message.success(`批量处理完成：成功更新 ${successCount} 项审批状态为 [${action}]`);
    setSelectedRowKeys([]);
    fetchApprovals();
  };

  const handleCreateSubmit = () => {
    createForm.validateFields().then(async values => {
      const { title, type, reason, approverIds } = values;
      try {
        setLoading(true);
        await request('/api/approval/submit', {
          method: 'POST',
          body: {
            title,
            type,
            content: JSON.stringify({ reason }),
            approverIds
          }
        });
        message.success('审批申请已提交，双端同步成功！');
        setIsCreateModalOpen(false);
        createForm.resetFields();
        fetchApprovals();
      } catch (err: any) {
        message.error(err.message || '提交审批申请失败');
      } finally {
        setLoading(false);
      }
    });
  };

  const columns = [
    { 
      title: '审批编号', 
      dataIndex: 'approvalNo', 
      key: 'approvalNo',
      render: (text: string, record: any) => text || `AP00${record.id}`,
      sorter: (a: any, b: any) => a.id - b.id
    },
    { 
      title: '类型', 
      dataIndex: 'type', 
      key: 'type',
      render: (type: string) => {
        const colors: Record<string, string> = { '请假': 'blue', '报销': 'orange', '出差': 'green', '加班': 'purple', '采购': 'pink', '印章': 'cyan' };
        return <Tag color={colors[type] || 'default'}>{type}</Tag>;
      }
    },
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '申请人', dataIndex: 'user', key: 'user' },
    { title: '部门', dataIndex: 'dept', key: 'dept' },
    { 
      title: '申请时间', 
      dataIndex: 'time', 
      key: 'time',
      sorter: (a: any, b: any) => dayjs(a.time).unix() - dayjs(b.time).unix()
    },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, string> = { '待审批': 'warning', '已通过': 'success', '已拒绝': 'error' };
        return <Tag color={colors[status]}>{status}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          {record.status === '待审批' ? (
            <>
              <Button type="link" icon={<CheckCircleOutlined />} onClick={() => showApproveModal(record)} style={{ padding: 0 }}>处理</Button>
              <Popconfirm title="确定直接通过吗？" onConfirm={() => handleApprove(record, '已通过')} okText="确定" cancelText="取消">
                <Button type="link" style={{ color: '#10b981', padding: 0 }}>快速通过</Button>
              </Popconfirm>
            </>
          ) : (
            <Button type="link" icon={<EyeOutlined />} onClick={() => showDetailModal(record)} style={{ padding: 0 }}>详情</Button>
          )}
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>审批管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={async () => { await fetchUsers(); setIsCreateModalOpen(true); }} style={{ background: '#4f46e5', border: 'none' }}>
          发起新审批
        </Button>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>关键词:</span>
          <Input placeholder="标题/申请人/审批号" value={searchKw} onChange={e => setSearchKw(e.target.value)} style={{ width: 180 }} onPressEnter={handleSearch} />
          
          <span>审批类型:</span>
          <Select value={typeFilter} onChange={setTypeFilter} style={{ width: 120 }} placeholder="选择类型" allowClear>
            <Select.Option value="请假">请假</Select.Option>
            <Select.Option value="报销">报销</Select.Option>
            <Select.Option value="出差">出差</Select.Option>
            <Select.Option value="加班">加班</Select.Option>
            <Select.Option value="采购">采购</Select.Option>
            <Select.Option value="印章">印章</Select.Option>
          </Select>

          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {/* Batch Operations Bar */}
      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 项记录</span>
          <Space>
            <Popconfirm title="确定要批量通过选中的审批项吗？" onConfirm={() => handleBatchApprove('已通过')} okText="确定" cancelText="取消">
              <Button type="primary" size="small" style={{ background: '#10b981', borderColor: '#10b981' }}>批量同意</Button>
            </Popconfirm>
            <Popconfirm title="确定要批量拒绝选中的审批项吗？" onConfirm={() => handleBatchApprove('已拒绝')} okText="确定" cancelText="取消">
              <Button type="primary" danger size="small">批量拒绝</Button>
            </Popconfirm>
            <Button size="small" onClick={() => setSelectedRowKeys([])}>取消选择</Button>
          </Space>
        </div>
      )}

      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        items={[
          { key: 'all', label: '全部' },
          { key: 'pending', label: '待我审批' },
          { key: 'approved', label: '已通过' },
          { key: 'rejected', label: '已拒绝' },
        ]}
      />

      <Table 
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys
        }}
        columns={columns} 
        dataSource={data} 
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 5 }}
      />

      {/* 发起新审批 Modal */}
      <Modal
        title="发起新审批申请"
        open={isCreateModalOpen}
        onCancel={() => setIsCreateModalOpen(false)}
        onOk={handleCreateSubmit}
        okText="提交申请"
        cancelText="取消"
        okButtonProps={{ style: { background: '#4f46e5', border: 'none' } }}
      >
        <Form form={createForm} layout="vertical" style={{ paddingTop: 12 }}>
          <Form.Item name="title" label="审批主题" rules={[{ required: true, message: '请输入审批主题，例如: 赵铁柱的请假申请' }]}>
            <Input placeholder="请输入审批主题" />
          </Form.Item>
          <Form.Item name="type" label="审批类型" rules={[{ required: true, message: '请选择审批类型' }]}>
            <Select placeholder="选择审批类型">
              <Select.Option value="LEAVE">请假</Select.Option>
              <Select.Option value="EXPENSE">报销</Select.Option>
              <Select.Option value="TRAVEL">出差</Select.Option>
              <Select.Option value="OVERTIME">加班</Select.Option>
              <Select.Option value="PURCHASE">采购</Select.Option>
              <Select.Option value="SEAL">印章</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="reason" label="申请详情说明 / 原因说明" rules={[{ required: true, message: '请写明详细申请事由' }]}>
            <Input.TextArea placeholder="请输入详细描述理由，若是报销请写明金额和用途" rows={4} />
          </Form.Item>
          <Form.Item name="approverIds" label="选择审批人 (多选 / 按顺序审核)" rules={[{ required: true, message: '请选择至少一个审批人' }]}>
            <Select 
              mode="multiple" 
              placeholder="请搜索或选择审批人" 
              style={{ width: '100%' }}
              showSearch
              optionFilterProp="children"
              listHeight={350}
            >
              {users.map(u => (
                <Select.Option key={u.id} value={u.id}>{u.name} ({u.deptName || '无部门'})</Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Approve Action Modal */}
      <Modal
        title={`审批处理 - ${selectedApproval?.title}`}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        width={selectedSalaryId ? 800 : 520}
        footer={[
          <Button key="back" onClick={() => setIsModalOpen(false)}>暂不处理</Button>,
          <Button key="reject" type="primary" danger onClick={() => handleModalSubmit('已拒绝')}>拒绝</Button>,
          <Button key="approve" type="primary" style={{ background: '#10b981', borderColor: '#10b981' }} onClick={() => handleModalSubmit('已通过')}>通过</Button>
        ]}
      >
        <div style={{ padding: '16px 0' }}>
          <p><strong>申请人：</strong>{selectedApproval?.user} ({selectedApproval?.dept})</p>
          <p><strong>申请时间：</strong>{selectedApproval?.time}</p>
          <p><strong>申请原因：</strong>{selectedApproval?.reason}</p>
          <Form form={form} layout="vertical">
            <Form.Item name="remark" label="审批意见">
              <Input.TextArea placeholder="请输入审批意见..." rows={3} />
            </Form.Item>
          </Form>

          {selectedSalaryId && (
            <div style={{ marginTop: 24, borderTop: '1px solid #e5e7eb', paddingTop: 16 }}>
              <h3 style={{ marginBottom: 16, color: '#4f46e5' }}>薪资核算明细 (可修改)</h3>
              <Form form={salaryForm} layout="vertical">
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
                  <Col span={24}>
                    <Form.Item name="remarks" label="发放备注">
                      <Input placeholder="例如：考勤全勤，绩效评级A" />
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
              <div style={{ background: '#fffbeb', padding: '8px 12px', borderRadius: 4, marginTop: 12, border: '1px solid #fde68a', color: '#d97706', fontSize: 13 }}>
                <InfoCircleOutlined style={{ marginRight: 6 }} />
                系统会自动计算各项汇总数据，您修改完毕后直接点击底部的“通过”按钮即可生效并同步至薪资页。
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Details Modal */}
      <Modal
        title={`审批详情 - ${selectedApproval?.title}`}
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        width={selectedSalaryId ? 800 : 520}
        footer={[
          <Button key="close" onClick={() => setIsDetailOpen(false)}>关闭</Button>
        ]}
      >
        <div style={{ padding: '16px 0' }}>
          <p><strong>审批编号：</strong>{selectedApproval?.approvalNo || `AP00${selectedApproval?.id}`}</p>
          <p><strong>类型：</strong>{selectedApproval?.type}</p>
          <p><strong>申请人：</strong>{selectedApproval?.user} ({selectedApproval?.dept})</p>
          <p><strong>申请时间：</strong>{selectedApproval?.time}</p>
          <p><strong>申请原因：</strong>{selectedApproval?.reason}</p>
          <p>
            <strong>审批状态：</strong>
            <Tag color={selectedApproval?.status === '已通过' ? 'success' : selectedApproval?.status === '已拒绝' ? 'error' : 'warning'}>
              {selectedApproval?.status}
            </Tag>
          </p>
          
          {selectedSalaryId && (
            <div style={{ marginTop: 24, borderTop: '1px solid #e5e7eb', paddingTop: 16 }}>
              <h3 style={{ marginBottom: 16, color: '#4f46e5' }}>薪资核算明细 (只读)</h3>
              <Form form={salaryForm} layout="vertical" disabled={true}>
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
                  <Col span={24}>
                    <Form.Item name="remarks" label="发放备注">
                      <Input placeholder="例如：考勤全勤，绩效评级A" />
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </div>
          )}
          
          {selectedApproval?.nodes && selectedApproval.nodes.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <strong style={{ display: 'block', marginBottom: 8 }}>审批链流转记录：</strong>
              <div style={{ background: '#f9fafb', padding: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}>
                {selectedApproval.nodes.map((node: any, idx: number) => {
                  const nodeStatus = ['待审', '同意', '拒绝'][node.result] || '待审';
                  const nodeColor = ['gold', 'green', 'red'][node.result] || 'gold';
                  return (
                    <div key={node.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: idx < selectedApproval.nodes.length - 1 ? 8 : 0, fontSize: 13 }}>
                      <span><strong>步骤 {node.nodeOrder}</strong>: {node.approverName || '审批人'}</span>
                      <span>
                        <Tag color={nodeColor}>{nodeStatus}</Tag>
                        {node.comment && <span style={{ marginLeft: 8, color: '#6b7280' }}>({node.comment})</span>}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
