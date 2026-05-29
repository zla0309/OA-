import { useState, useEffect } from 'react';
import { Table, Button, Progress, Tag, Space, Modal, Form, Input, Select, DatePicker, Slider, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../utils/request';

export default function Project() {
  const [data, setData] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [form] = Form.useForm();

  // Filters State
  const [searchKw, setSearchKw] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const statusLabels = ['规划中', '进行中', '已完成'];
  const statusColors = ['default', 'blue', 'success'];

  const fetchProjects = async () => {
    setLoading(true);
    try {
      let url = '/api/projects';
      const params = new URLSearchParams();
      if (searchKw) params.append('name', searchKw);
      if (statusFilter !== '') params.append('status', statusFilter);
      
      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
      
      const res = await request(url);
      setData(res || []);
    } catch (err: any) {
      message.error(err.message || '获取项目列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await request('/api/users');
      setUsers(res || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchUsers();
  }, []);

  const handleSearch = () => {
    fetchProjects();
  };

  const handleReset = () => {
    setSearchKw('');
    setStatusFilter('');
    setSelectedRowKeys([]);
    setTimeout(() => {
      fetchProjects();
    }, 50);
    message.info('筛选条件已重置');
  };

  const showModal = (project?: any) => {
    if (project) {
      setEditingProject(project);
      
      let initialDeptIds = ['技术部'];
      if (project.deptIds) {
        initialDeptIds = Array.isArray(project.deptIds) 
          ? project.deptIds 
          : project.deptIds.split(/[、,，]/); // Handle various separators
      }

      form.setFieldsValue({
        name: project.name,
        leaderId: project.leaderId,
        deptIds: initialDeptIds,
        progress: project.progress || 0,
        status: String(project.status),
        range: [dayjs(project.startDate), dayjs(project.endDate)]
      });
    } else {
      setEditingProject(null);
      form.resetFields();
      form.setFieldsValue({ progress: 0, status: '0', deptIds: ['技术部'] });
    }
    setIsModalOpen(true);
  };

  const handleOk = () => {
    form.validateFields().then(async values => {
      const { range, name, leaderId, deptIds, progress, status } = values;
      const formatted = {
        name,
        leaderId: Number(leaderId),
        deptIds: Array.isArray(deptIds) ? deptIds.join('、') : deptIds,
        progress: Number(progress),
        status: Number(status),
        startDate: range[0].toISOString(),
        endDate: range[1].toISOString()
      };

      try {
        setLoading(true);
        if (editingProject) {
          await request(`/api/projects/${editingProject.id}`, {
            method: 'PUT',
            body: formatted
          });
          message.success('项目信息更新成功！');
        } else {
          await request('/api/projects', {
            method: 'POST',
            body: formatted
          });
          message.success('新项目创建成功并已双端同步！');
        }
        setIsModalOpen(false);
        form.resetFields();
        fetchProjects();
      } catch (err: any) {
        message.error(err.message || '操作项目失败');
      } finally {
        setLoading(false);
      }
    });
  };

  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      await request(`/api/projects/${id}`, {
        method: 'DELETE'
      });
      message.success('项目已成功删除！');
      fetchProjects();
    } catch (err: any) {
      message.error(err.message || '删除项目失败');
    } finally {
      setLoading(false);
    }
  };

  // Batch operations
  const handleBatchArchive = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      setLoading(true);
      await Promise.all(
        selectedRowKeys.map(id =>
          request(`/api/projects/${id}`, {
            method: 'PUT',
            body: { status: 2, progress: 100 } // 2: 已完成
          })
        )
      );
      message.success(`已成功批量将选中的 ${selectedRowKeys.length} 个项目标记为“已结项”`);
      setSelectedRowKeys([]);
      fetchProjects();
    } catch (err: any) {
      message.error('部分项目更新失败');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      setLoading(true);
      await Promise.all(
        selectedRowKeys.map(id =>
          request(`/api/projects/${id}`, {
            method: 'DELETE'
          })
        )
      );
      message.success(`已成功批量删除选中的 ${selectedRowKeys.length} 个项目记录`);
      setSelectedRowKeys([]);
      fetchProjects();
    } catch (err: any) {
      message.error('部分项目删除失败');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: '项目编号', dataIndex: 'id', key: 'id', sorter: (a: any, b: any) => a.id - b.id },
    { title: '项目名称', dataIndex: 'name', key: 'name', fontWeight: 'bold' },
    { title: '负责人', dataIndex: 'leaderName', key: 'leaderName', render: (val: any) => val || '未知' },
    { title: '参与部门', dataIndex: 'deptIds', key: 'deptIds' },
    { 
      title: '项目进度', 
      dataIndex: 'progress', 
      key: 'progress',
      sorter: (a: any, b: any) => a.progress - b.progress,
      render: (progress: number) => (
        <Progress percent={progress} strokeColor={progress === 100 ? '#10b981' : '#4f46e5'} />
      )
    },
    { 
      title: '开始日期', 
      dataIndex: 'startDate', 
      key: 'startDate',
      sorter: (a: any, b: any) => dayjs(a.startDate).unix() - dayjs(b.startDate).unix(),
      render: (date: any) => date ? dayjs(date).format('YYYY-MM-DD') : '-'
    },
    { 
      title: '截止日期', 
      dataIndex: 'endDate', 
      key: 'endDate',
      sorter: (a: any, b: any) => dayjs(a.endDate).unix() - dayjs(b.endDate).unix(),
      render: (date: any) => date ? dayjs(date).format('YYYY-MM-DD') : '-'
    },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      sorter: (a: any, b: any) => a.status - b.status,
      render: (status: number) => (
        <Tag color={statusColors[status] || 'default'}>{statusLabels[status] || '规划中'}</Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" icon={<EditOutlined />} onClick={() => showModal(record)} style={{ padding: 0 }}>编辑</Button>
          <Popconfirm title="确定要删除这个项目吗？" onConfirm={() => handleDelete(record.id)} okText="确定" cancelText="取消">
            <Button type="link" danger icon={<DeleteOutlined />} style={{ padding: 0 }}>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>项目管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()} style={{ background: '#4f46e5', border: 'none' }}>新建项目</Button>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>项目关键词:</span>
          <Input placeholder="输入项目名称搜索" value={searchKw} onChange={e => setSearchKw(e.target.value)} style={{ width: 180 }} />
          
          <span>项目状态:</span>
          <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 120 }} placeholder="选择状态" allowClear>
            <Select.Option value="0">规划中</Select.Option>
            <Select.Option value="1">进行中</Select.Option>
            <Select.Option value="2">已完成</Select.Option>
          </Select>

          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {/* Batch Operations Bar */}
      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 个项目</span>
          <Space>
            <Button size="small" onClick={handleBatchArchive}>批量设置为“已结项”</Button>
            <Popconfirm title={`确定批量删除这 ${selectedRowKeys.length} 个项目记录吗？`} onConfirm={handleBatchDelete} okText="确定" cancelText="取消">
              <Button type="primary" danger size="small">批量删除</Button>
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
        loading={loading}
      />

      {/* Project Form Modal */}
      <Modal
        title={editingProject ? '编辑项目' : '新建项目'}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={() => setIsModalOpen(false)}
        okText="保存"
        cancelText="取消"
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" name="projectForm" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="项目名称" rules={[{ required: true, message: '请输入项目名称！' }]}>
            <Input placeholder="例如：智能OA系统开发" />
          </Form.Item>
          <Form.Item name="leaderId" label="负责人" rules={[{ required: true, message: '请选择负责人！' }]}>
            <Select placeholder="选择负责人">
              {users.map(u => (
                <Select.Option key={u.id} value={String(u.id)}>{u.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="deptIds" label="参与部门" rules={[{ required: true, message: '请选择参与部门！' }]}>
            <Select mode="tags" placeholder="选择或输入参与部门">
              <Select.Option value="技术部">技术部</Select.Option>
              <Select.Option value="产品部">产品部</Select.Option>
              <Select.Option value="设计部">设计部</Select.Option>
              <Select.Option value="运营部">运营部</Select.Option>
              <Select.Option value="市场部">市场部</Select.Option>
              <Select.Option value="销售部">销售部</Select.Option>
              <Select.Option value="财务部">财务部</Select.Option>
              <Select.Option value="人事部">人事部</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="progress" label="项目进度">
            <Slider disabled={!editingProject} min={0} max={100} tooltip={{ formatter: (val?: number) => `${val}%` }} />
          </Form.Item>
          <Form.Item name="range" label="项目周期" rules={[{ required: true, message: '请选择项目周期！' }]}>
            <DatePicker.RangePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="项目状态" rules={[{ required: true, message: '请选择项目状态！' }]}>
            <Select>
              <Select.Option value="0">规划中</Select.Option>
              <Select.Option value="1">进行中</Select.Option>
              {editingProject && <Select.Option value="2">已完成</Select.Option>}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
