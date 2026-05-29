import { useState, useEffect } from 'react';
import { Table, Button, Tag, Space, Modal, Form, Input, Select, DatePicker, message, Popconfirm } from 'antd';
import { SearchOutlined, ReloadOutlined, PlusOutlined, EditOutlined, EyeOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../utils/request';
import { pinyin } from 'pinyin-pro';

export default function Personnel() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<any>(null);
  const [form] = Form.useForm();

  // Filters State
  const [searchKw, setSearchKw] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const statusLabels = ['离职', '正式在职', '试用期'];
  const statusColors = ['error', 'success', 'warning'];

  const fetchPersonnel = async () => {
    setLoading(true);
    try {
      let url = '/api/users';
      const params = new URLSearchParams();
      if (searchKw) params.append('name', searchKw);
      if (deptFilter !== '') params.append('deptId', deptFilter);
      if (statusFilter !== '') params.append('status', statusFilter);
      
      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
      
      const res = await request(url);
      setData(res || []);
    } catch (err: any) {
      message.error(err.message || '获取人事档案失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPersonnel();
  }, []);

  const handleSearch = () => {
    fetchPersonnel();
  };

  const handleReset = () => {
    setSearchKw('');
    setDeptFilter('');
    setStatusFilter('');
    setSelectedRowKeys([]);
    setTimeout(() => {
      fetchPersonnel();
    }, 50);
    message.info('筛选条件已重置');
  };

  const showModal = (employee?: any) => {
    if (employee) {
      setEditingEmployee(employee);
      form.setFieldsValue({
        name: employee.name,
        username: employee.username,
        gender: String(employee.gender),
        deptId: String(employee.deptId),
        position: employee.position,
        status: String(employee.status),
        phone: employee.phone,
        hireDate: employee.hireDate ? dayjs(employee.hireDate) : null
      });
    } else {
      setEditingEmployee(null);
      form.resetFields();
      form.setFieldsValue({ gender: '1', deptId: '1', status: '2' });
    }
    setIsModalOpen(true);
  };

  const handleOk = () => {
    form.validateFields().then(async values => {
      const { name, username, gender, deptId, position, status, phone, hireDate } = values;
      const formattedValues = {
        name,
        username,
        gender: Number(gender),
        deptId: Number(deptId),
        position,
        status: Number(status),
        phone,
        hireDate: hireDate ? hireDate.toISOString() : dayjs().toISOString(),
        roleId: 2, // Standard employee
        password: editingEmployee ? undefined : '123456', // default password
        empNo: editingEmployee ? editingEmployee.empNo : `EMP-${Date.now().toString().substring(8)}`
      };

      try {
        setLoading(true);
        if (editingEmployee) {
          await request(`/api/users/${editingEmployee.id}`, {
            method: 'PUT',
            body: formattedValues
          });
          message.success('人事档案修改成功！');
        } else {
          await request('/api/users', {
            method: 'POST',
            body: formattedValues
          });
          message.success('入职手续办理成功，已生成工号并双端同步！');
        }
        setIsModalOpen(false);
        form.resetFields();
        fetchPersonnel();
      } catch (err: any) {
        message.error(err.message || '办理入职/更新员工失败');
      } finally {
        setLoading(false);
      }
    });
  };

  const showDetails = (record: any) => {
    setEditingEmployee(record);
    setIsDetailOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      await request(`/api/users/${id}`, {
        method: 'DELETE'
      });
      message.success('员工档案已被移除！');
      fetchPersonnel();
    } catch (err: any) {
      message.error(err.message || '删除员工失败');
    } finally {
      setLoading(false);
    }
  };

  // Batch resign
  const handleBatchResign = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      setLoading(true);
      await Promise.all(
        selectedRowKeys.map(id =>
          request(`/api/users/${id}`, {
            method: 'PUT',
            body: { status: 0 } // 0: 离职
          })
        )
      );
      message.success(`已成功为选中的 ${selectedRowKeys.length} 名员工办理离职手续！`);
      setSelectedRowKeys([]);
      fetchPersonnel();
    } catch (err: any) {
      message.error('部分员工状态更新失败');
    } finally {
      setLoading(false);
    }
  };

  // Batch transfer dept
  const handleBatchDept = async (newDeptId: number, newDeptName: string) => {
    if (selectedRowKeys.length === 0) return;
    try {
      setLoading(true);
      await Promise.all(
        selectedRowKeys.map(id =>
          request(`/api/users/${id}`, {
            method: 'PUT',
            body: { deptId: newDeptId }
          })
        )
      );
      message.success(`已将选中的 ${selectedRowKeys.length} 名员工调岗至：${newDeptName}`);
      setSelectedRowKeys([]);
      fetchPersonnel();
    } catch (err: any) {
      message.error('部分员工调岗失败');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: '工号', dataIndex: 'empNo', key: 'empNo', sorter: (a: any, b: any) => a.empNo.localeCompare(b.empNo) },
    { title: '姓名', dataIndex: 'name', key: 'name' },
    { title: '用户名/账号', dataIndex: 'username', key: 'username' },
    { 
      title: '性别', 
      dataIndex: 'gender', 
      key: 'gender',
      render: (gender: number) => gender === 0 ? '女' : '男'
    },
    { title: '部门', dataIndex: 'deptName', key: 'deptName', render: (val: any) => val || '未分配' },
    { 
      title: '岗位', 
      dataIndex: 'position', 
      key: 'position',
      render: (val: string, record: any) => val || record.roleName || (record.roleId === 1 ? '管理员' : '普通员工')
    },
    { 
      title: '入职日期', 
      dataIndex: 'hireDate', 
      key: 'hireDate',
      sorter: (a: any, b: any) => dayjs(a.hireDate || a.createdAt).unix() - dayjs(b.hireDate || b.createdAt).unix(),
      render: (date: any, record: any) => {
        const d = date || record.createdAt;
        return d ? dayjs(d).format('YYYY-MM-DD') : '-';
      }
    },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      sorter: (a: any, b: any) => a.status - b.status,
      render: (status: number) => {
        return <Tag color={statusColors[status] || 'default'}>{statusLabels[status] || '在职'}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" icon={<EyeOutlined />} onClick={() => showDetails(record)} style={{ padding: 0 }}>详情</Button>
          <Button type="link" icon={<EditOutlined />} onClick={() => showModal(record)} style={{ padding: 0 }}>编辑/调岗</Button>
          <Popconfirm title="确定要永久删除该员工档案吗？" onConfirm={() => handleDelete(record.id)} okText="确定" cancelText="取消">
            <Button type="link" danger icon={<DeleteOutlined />} style={{ padding: 0 }}>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>人事档案管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()} style={{ background: '#4f46e5', border: 'none' }}>办理入职</Button>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>姓名:</span>
          <Input placeholder="输入员工姓名" value={searchKw} onChange={e => setSearchKw(e.target.value)} style={{ width: 180 }} />
          
          <span>部门:</span>
          <Select value={deptFilter} onChange={setDeptFilter} style={{ width: 120 }} placeholder="选择部门" allowClear>
            <Select.Option value="1">技术部</Select.Option>
            <Select.Option value="2">市场部</Select.Option>
            <Select.Option value="3">行政部</Select.Option>
            <Select.Option value="4">财务部</Select.Option>
          </Select>

          <span>员工状态:</span>
          <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 120 }} placeholder="选择状态" allowClear>
            <Select.Option value="0">已离职</Select.Option>
            <Select.Option value="1">正式在职</Select.Option>
            <Select.Option value="2">试用期</Select.Option>
          </Select>

          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {/* Batch Operations Bar */}
      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 个档案项</span>
          <Space>
            <Button size="small" onClick={() => handleBatchDept(1, '技术部')}>一键调岗至技术部</Button>
            <Button size="small" onClick={() => handleBatchDept(2, '市场部')}>一键调岗至市场部</Button>
            <Popconfirm title={`确定批量对选中的 ${selectedRowKeys.length} 人办理离职吗？`} onConfirm={handleBatchResign} okText="确定" cancelText="取消">
              <Button type="primary" danger size="small">批量离职办理</Button>
            </Popconfirm>
            <Button size="small" onClick={() => setSelectedRowKeys([])}>取消选择</Button>
          </Space>
        </div>
      )}

      <Table 
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        columns={columns} 
        dataSource={data} 
        rowKey="id" 
        pagination={{ pageSize: 5 }}
        loading={loading}
      />

      {/* Form Modal */}
      <Modal
        title={editingEmployee ? '员工调岗/编辑' : '办理新员工入职'}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={() => setIsModalOpen(false)}
        okText="保存"
        cancelText="取消"
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" name="personnelForm" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名！' }]}>
            <Input 
              placeholder="员工真实姓名" 
              onChange={(e) => {
                if (!editingEmployee) {
                  const val = e.target.value;
                  if (val) {
                    const py = pinyin(val, { toneType: 'none', type: 'array' }).join('').replace(/\s+/g, '');
                    form.setFieldsValue({ username: py });
                  } else {
                    form.setFieldsValue({ username: '' });
                  }
                }
              }}
            />
          </Form.Item>
          <Form.Item name="username" label="用户名/账号" rules={[{ required: true, message: '请输入账号！' }]}>
            <Input placeholder="作为系统登录账号名" disabled={!!editingEmployee} />
          </Form.Item>
          <Form.Item name="phone" label="手机号" rules={[{ required: true, message: '请输入手机号！' }]}>
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item name="gender" label="性别" rules={[{ required: true, message: '请选择性别！' }]}>
            <Select>
              <Select.Option value="1">男</Select.Option>
              <Select.Option value="0">女</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="deptId" label="部门" rules={[{ required: true, message: '请选择部门！' }]}>
            <Select>
              <Select.Option value="1">技术部</Select.Option>
              <Select.Option value="2">市场部</Select.Option>
              <Select.Option value="3">行政部</Select.Option>
              <Select.Option value="4">财务部</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="position" label="岗位" rules={[{ required: true, message: '请选择岗位！' }]}>
            <Select placeholder="选择岗位" allowClear>
              <Select.Option value="普通员工">普通员工</Select.Option>
              <Select.Option value="部门经理">部门经理</Select.Option>
              <Select.Option value="管理员">管理员</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="hireDate" label="入职日期" rules={[{ required: true, message: '请选择入职日期！' }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="状态" rules={[{ required: true, message: '请选择状态！' }]}>
            <Select>
              <Select.Option value="1">正式在职</Select.Option>
              <Select.Option value="2">试用期</Select.Option>
              <Select.Option value="0">离职</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Details Modal */}
      <Modal
        title={`员工详情 - ${editingEmployee?.name}`}
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailOpen(false)}>关闭</Button>
        ]}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', padding: '16px 0' }}>
          <p><strong>工号：</strong>{editingEmployee?.empNo}</p>
          <p><strong>真实姓名：</strong>{editingEmployee?.name}</p>
          <p><strong>系统账号：</strong>{editingEmployee?.username}</p>
          <p><strong>性别：</strong>{editingEmployee?.gender === 0 ? '女' : '男'}</p>
          <p><strong>所属部门：</strong>{editingEmployee?.deptName || '未分配'}</p>
          <p><strong>职位：</strong>{editingEmployee?.position || editingEmployee?.roleName || (editingEmployee?.roleId === 1 ? '管理员' : '普通员工')}</p>
          <p><strong>入职日期：</strong>{(editingEmployee?.hireDate || editingEmployee?.createdAt) ? dayjs(editingEmployee.hireDate || editingEmployee.createdAt).format('YYYY-MM-DD') : '-'}</p>
          <p><strong>手机号：</strong>{editingEmployee?.phone || '-'}</p>
          <p><strong>用工状态：</strong>{statusLabels[editingEmployee?.status] || '在职'}</p>
        </div>
      </Modal>
    </div>
  );
}
