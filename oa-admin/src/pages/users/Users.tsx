import { useState, useEffect } from 'react';
import { Table, Button, Input, Select, Space, Tag, Modal, Form, message, Popconfirm } from 'antd';
import { SearchOutlined, ReloadOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../utils/request';
import { pinyin } from 'pinyin-pro';

// Remove hardcoded maps, we will fetch dynamically
const roleMapToBackend: Record<string, number> = {
  '管理员': 1,
  '普通用户': 2,
  '普通员工': 2,
};

const roleMapToFrontend: Record<number, string> = {
  1: '管理员',
  2: '普通员工',
};

const statusMapToBackend: Record<string, number> = {
  '正常': 1,
  '禁用': 0,
};

const statusMapToFrontend: Record<number, string> = {
  1: '正常',
  0: '禁用',
  2: '正常',
};

export default function Users() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [form] = Form.useForm();

  // Filters State
  const [searchKw, setSearchKw] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [departments, setDepartments] = useState<any[]>([]);

  const fetchDepartments = async () => {
    try {
      const res = await request('/api/departments');
      setDepartments(res || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      let url = '/api/users';
      const params = new URLSearchParams();
      
      if (searchKw) {
        params.append('name', searchKw);
      }
      if (deptFilter) {
        const foundDept = departments.find(d => d.name === deptFilter);
        if (foundDept) params.append('deptId', String(foundDept.id));
      }
      if (statusFilter) {
        const statusVal = statusMapToBackend[statusFilter];
        if (statusVal !== undefined) params.append('status', String(statusVal));
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const res = await request(url);
      
      const formatted = res.map((u: any) => ({
        id: u.id,
        empNo: u.empNo,
        name: u.name,
        dept: u.deptName || departments.find(d => d.id === u.deptId)?.name || '未指派',
        position: u.position || '员工',
        phone: u.phone || '-',
        role: u.roleName || roleMapToFrontend[u.roleId] || '普通员工',
        status: statusMapToFrontend[u.status] || '正常',
        date: u.hireDate ? dayjs(u.hireDate).format('YYYY-MM-DD') : (u.createdAt ? dayjs(u.createdAt).format('YYYY-MM-DD') : ''),
        username: u.username,
        gender: u.gender,
        deptId: u.deptId,
        roleId: u.roleId,
        statusVal: u.status
      }));

      setData(formatted);
    } catch (err: any) {
      message.error(err.message || '获取用户数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments().then(() => {
      fetchUsers();
    });
  }, []);

  const handleSearch = () => {
    fetchUsers();
    setSelectedRowKeys([]);
  };

  const handleReset = () => {
    setSearchKw('');
    setDeptFilter('');
    setStatusFilter('');
    setSelectedRowKeys([]);
    setTimeout(() => {
      fetchUsers();
    }, 0);
    message.info('筛选条件已重置');
  };

  const showModal = (user?: any) => {
    if (user) {
      setEditingUser(user);
      form.setFieldsValue({
        name: user.name,
        username: user.username,
        dept: user.dept,
        position: user.position === '员工' ? '普通员工' : user.position,
        phone: user.phone === '-' ? '' : user.phone,
        role: user.role === '管理员' ? '管理员' : '普通用户',
        status: user.status
      });
    } else {
      setEditingUser(null);
      form.resetFields();
      form.setFieldsValue({ role: '普通用户', status: '正常' });
    }
    setIsModalOpen(true);
  };

  const handleOk = () => {
    form.validateFields().then(async (values) => {
      try {
        const body: any = {
          name: values.name,
          username: values.username, // Pass username explicitly to prevent backend empty errors
          deptId: departments.find(d => d.name === values.dept)?.id || null,
          position: values.position,
          phone: values.phone,
          roleId: roleMapToBackend[values.role] || 2,
          status: statusMapToBackend[values.status] || 1,
        };

        if (editingUser) {
          // Update
          await request(`/api/users/${editingUser.id}`, {
            method: 'PUT',
            body: body
          });
          message.success('用户信息已更新！');
        } else {
          // Create
          body.username = values.username;
          body.password = '123456'; // Default password
          body.empNo = 'EMP-' + Math.floor(100 + Math.random() * 900);
          body.gender = 1;
          body.hireDate = new Date().toISOString().split('T')[0];
          
          await request('/api/users', {
            method: 'POST',
            body: body
          });
          message.success('用户创建成功！默认登录密码为123456');
        }
        setIsModalOpen(false);
        fetchUsers();
      } catch (err: any) {
        message.error(err.message || '操作失败');
      }
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await request(`/api/users/${id}`, {
        method: 'DELETE'
      });
      message.success('用户已成功删除');
      fetchUsers();
    } catch (err: any) {
      message.error(err.message || '删除失败');
    }
  };

  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    
    let successCount = 0;
    for (const key of selectedRowKeys) {
      try {
        await request(`/api/users/${key}`, {
          method: 'DELETE'
        });
        successCount++;
      } catch (e) {
        console.error(e);
      }
    }
    message.success(`成功批量删除 ${successCount} 个用户`);
    setSelectedRowKeys([]);
    fetchUsers();
  };

  const handleBatchStatus = async (newStatus: '正常' | '禁用') => {
    if (selectedRowKeys.length === 0) return;
    
    const statusVal = statusMapToBackend[newStatus];
    let successCount = 0;
    
    for (const key of selectedRowKeys) {
      try {
        await request(`/api/users/${key}/status`, {
          method: 'PUT',
          body: { status: statusVal }
        });
        successCount++;
      } catch (e) {
        console.error(e);
      }
    }
    
    message.success(`已将选中的 ${successCount} 个用户状态修改为：${newStatus}`);
    setSelectedRowKeys([]);
    fetchUsers();
  };

  const columns = [
    { title: '工号', dataIndex: 'empNo', key: 'empNo', render: (text: string, record: any) => text || `EMP-${record.id}` },
    { title: '姓名', dataIndex: 'name', key: 'name' },
    { title: '部门', dataIndex: 'dept', key: 'dept' },
    { title: '职位', dataIndex: 'position', key: 'position' },
    { title: '手机号', dataIndex: 'phone', key: 'phone' },
    { title: '角色', dataIndex: 'role', key: 'role' },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status: string) => (
        <Tag color={status === '正常' ? 'success' : 'error'}>{status}</Tag>
      )
    },
    { 
      title: '创建时间', 
      dataIndex: 'date', 
      key: 'date',
      sorter: (a: any, b: any) => dayjs(a.date).unix() - dayjs(b.date).unix()
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" icon={<EditOutlined />} onClick={() => showModal(record)} style={{ padding: 0 }}>编辑</Button>
          <Popconfirm
            title="确定要删除该用户吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />} style={{ padding: 0 }}>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      {/* Title & Header Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>用户管理</h2>
        <Space>
          <Button onClick={() => message.success('数据导出成功！')}>📤 导出</Button>
          <Button onClick={() => message.success('请选择需要导入的文件')}>📄 导入</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()} style={{ background: '#4f46e5', border: 'none' }}>新增用户</Button>
        </Space>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>关键词:</span>
          <Input placeholder="姓名/手机号" value={searchKw} onChange={e => setSearchKw(e.target.value)} style={{ width: 180 }} onPressEnter={handleSearch} />
          
          <span>部门:</span>
          <Select value={deptFilter} onChange={setDeptFilter} style={{ width: 120 }} placeholder="选择部门" allowClear>
            {departments.map(d => <Select.Option key={d.id} value={d.name}>{d.name}</Select.Option>)}
          </Select>

          <span>状态:</span>
          <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 120 }} placeholder="选择状态" allowClear>
            <Select.Option value="正常">正常</Select.Option>
            <Select.Option value="禁用">禁用</Select.Option>
          </Select>

          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {/* Batch Operations Bar */}
      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 个用户</span>
          <Space>
            <Button size="small" onClick={() => handleBatchStatus('正常')}>批量启用</Button>
            <Button size="small" onClick={() => handleBatchStatus('禁用')}>批量禁用</Button>
            <Popconfirm title={`确定批量删除选中的 ${selectedRowKeys.length} 个用户吗？`} onConfirm={handleBatchDelete} okText="确定" cancelText="取消">
              <Button type="primary" danger size="small">批量删除</Button>
            </Popconfirm>
            <Button size="small" onClick={() => setSelectedRowKeys([])}>取消选择</Button>
          </Space>
        </div>
      )}

      {/* Table */}
      <Table 
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        columns={columns} 
        dataSource={data} 
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 5 }}
      />

      {/* Add/Edit Modal */}
      <Modal 
        title={editingUser ? '编辑用户' : '新增用户'} 
        open={isModalOpen} 
        onOk={handleOk} 
        onCancel={() => setIsModalOpen(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" name="userForm" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名！' }]}>
            <Input 
              placeholder="请输入姓名" 
              onChange={(e) => {
                if (!editingUser) {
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
            <Input placeholder="登录账号（默认由姓名拼音生成）" disabled={!!editingUser} />
          </Form.Item>
          <Form.Item name="dept" label="部门" rules={[{ required: true, message: '请选择部门！' }]}>
            <Select 
              placeholder="选择部门"
              onChange={() => form.setFieldsValue({ position: undefined })}
            >
              {departments.map(d => <Select.Option key={d.id} value={d.name}>{d.name}</Select.Option>)}
            </Select>
          </Form.Item>
          
          <Form.Item noStyle shouldUpdate={(prevValues, currentValues) => prevValues.dept !== currentValues.dept}>
            {({ getFieldValue }) => {
              const currentDept = getFieldValue('dept');
              const positionOptions = ['普通员工', '前端开发', '后端开发', '销售经理', 'HR', '财务', '管理员', '部门经理', '总监']; // Just provide a generic list or make it completely free input
              return (
                <Form.Item name="position" label="职位" rules={[{ required: true, message: '请选择或输入职位！' }]}>
                  <Select placeholder="选择或输入职位" mode="tags" maxCount={1} allowClear>
                    {positionOptions.map(pos => (
                      <Select.Option key={pos} value={pos}>{pos}</Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              );
            }}
          </Form.Item>
          <Form.Item 
            name="phone" 
            label="手机号" 
            rules={[
              { required: true, message: '请输入手机号！' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的11位手机号格式！' }
            ]}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item name="role" label="角色" rules={[{ required: true, message: '请选择角色！' }]}>
            <Select placeholder="选择角色">
              <Select.Option value="普通用户">普通用户</Select.Option>
              <Select.Option value="管理员">管理员</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="status" label="状态" rules={[{ required: true, message: '请选择状态！' }]}>
            <Select placeholder="选择状态">
              <Select.Option value="正常">正常</Select.Option>
              <Select.Option value="禁用">禁用</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
