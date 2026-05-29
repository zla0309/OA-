import { useState, useEffect } from 'react';
import { Table, Button, Tag, Space, Modal, Form, Input, Select, DatePicker, Slider, Progress, message, Popconfirm } from 'antd';
import { SearchOutlined, ReloadOutlined, PlusOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../utils/request';

export default function Task() {
  const [data, setData] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [form] = Form.useForm();

  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const fetchTasks = async (params: any = {}) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (params.status !== undefined && params.status !== '') {
        queryParams.append('status', params.status);
      }
      if (params.priority !== undefined && params.priority !== '') {
        queryParams.append('priority', params.priority);
      }
      const queryString = queryParams.toString();
      const url = `/api/tasks${queryString ? `?${queryString}` : ''}`;
      const res = await request(url);
      setData(res || []);
    } catch (err: any) {
      message.error('获取任务列表失败: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDependencies = async () => {
    try {
      const [projList, userList] = await Promise.all([
        request('/api/projects'),
        request('/api/users')
      ]);
      setProjects(projList || []);
      setUsers(userList || []);
    } catch (err: any) {
      message.error('获取项目或用户列表失败: ' + err.message);
    }
  };

  useEffect(() => {
    fetchDependencies();
    fetchTasks();
  }, []);

  const handleSearch = () => {
    fetchTasks({
      status: statusFilter,
      priority: priorityFilter
    });
    setSelectedRowKeys([]);
  };

  const handleReset = () => {
    setStatusFilter('');
    setPriorityFilter('');
    fetchTasks();
    setSelectedRowKeys([]);
    message.info('筛选条件已重置');
  };

  const showModal = (task?: any) => {
    if (task) {
      setEditingTask(task);
      form.setFieldsValue({
        title: task.title,
        projectId: task.projectId,
        assigneeId: task.assigneeId,
        priority: task.priority,
        deadline: task.deadline ? dayjs(task.deadline) : null,
        status: task.status,
        progress: task.progress
      });
    } else {
      setEditingTask(null);
      form.resetFields();
      form.setFieldsValue({ priority: 1, status: 0, progress: 0 });
    }
    setIsModalOpen(true);
  };

  const handleOk = () => {
    form.validateFields().then(async values => {
      const formattedValues = {
        title: values.title,
        projectId: values.projectId,
        assigneeId: values.assigneeId,
        priority: Number(values.priority),
        deadline: values.deadline ? values.deadline.toISOString() : null,
        status: Number(values.status),
        progress: values.progress || 0
      };
      
      try {
        if (editingTask) {
          await request(`/api/tasks/${editingTask.id}`, {
            method: 'PUT',
            body: formattedValues
          });
          message.success('任务修改成功！');
        } else {
          await request('/api/tasks', {
            method: 'POST',
            body: formattedValues
          });
          message.success('任务创建成功！');
        }
        setIsModalOpen(false);
        fetchTasks({
          status: statusFilter,
          priority: priorityFilter
        });
      } catch (err: any) {
        message.error('保存任务失败: ' + err.message);
      }
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await request(`/api/tasks/${id}`, {
        method: 'DELETE'
      });
      message.success('任务已成功删除！');
      fetchTasks({
        status: statusFilter,
        priority: priorityFilter
      });
    } catch (err: any) {
      message.error('删除失败: ' + err.message);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      await Promise.all(selectedRowKeys.map(id => 
        request(`/api/tasks/${id}`, { method: 'DELETE' })
      ));
      message.success(`成功批量删除这 ${selectedRowKeys.length} 项任务！`);
      setSelectedRowKeys([]);
      fetchTasks({
        status: statusFilter,
        priority: priorityFilter
      });
    } catch (err: any) {
      message.error('批量删除失败: ' + err.message);
    }
  };

  const handleBatchStatus = async (newStatus: number) => {
    if (selectedRowKeys.length === 0) return;
    try {
      await Promise.all(selectedRowKeys.map(async id => {
        const existing = data.find(t => t.id === id);
        if (existing) {
          const nextProgress = newStatus === 2 ? 100 : newStatus === 0 ? 0 : existing.progress;
          await request(`/api/tasks/${id}`, {
            method: 'PUT',
            body: {
              ...existing,
              status: newStatus,
              progress: nextProgress
            }
          });
        }
      }));
      message.success(`已批量将所选任务的状态更新！`);
      setSelectedRowKeys([]);
      fetchTasks({
        status: statusFilter,
        priority: priorityFilter
      });
    } catch (err: any) {
      message.error('批量更新状态失败: ' + err.message);
    }
  };

  const priorityWeight: Record<number, number> = { 0: 3, 1: 2, 2: 1 };
  const priorityLabels: Record<number, string> = { 0: '高', 1: '中', 2: '低' };
  const priorityColors: Record<number, string> = { 0: 'red', 1: 'gold', 2: 'blue' };

  const statusLabels: Record<number, string> = { 0: '待开始', 1: '进行中', 2: '已完成', 3: '已逾期' };
  const statusColors: Record<number, string> = { 0: 'default', 1: 'processing', 2: 'success', 3: 'error' };

  const columns = [
    { 
      title: '任务编号', 
      dataIndex: 'id', 
      key: 'id', 
      sorter: (a: any, b: any) => a.id - b.id, 
      render: (id: any) => `T-${id}` 
    },
    { title: '任务名称', dataIndex: 'title', key: 'title' },
    { title: '所属项目', dataIndex: 'projectName', key: 'projectName' },
    { title: '负责人', dataIndex: 'assigneeName', key: 'assigneeName' },
    { 
      title: '优先级', 
      dataIndex: 'priority', 
      key: 'priority',
      sorter: (a: any, b: any) => priorityWeight[a.priority] - priorityWeight[b.priority],
      render: (priority: number) => {
        return <Tag color={priorityColors[priority] || 'blue'}>{priorityLabels[priority] || '中'}</Tag>;
      }
    },
    { 
      title: '截止日期', 
      dataIndex: 'deadline', 
      key: 'deadline',
      sorter: (a: any, b: any) => dayjs(a.deadline).unix() - dayjs(b.deadline).unix(),
      render: (deadline: any) => deadline ? dayjs(deadline).format('YYYY-MM-DD') : '无期限'
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      sorter: (a: any, b: any) => a.progress - b.progress,
      render: (progress: number) => <Progress percent={progress} size="small" />
    },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status: number) => {
        return <Tag color={statusColors[status] || 'default'}>{statusLabels[status] || '待开始'}</Tag>;
      }
    },
    {
      key: 'action',
      title: '操作',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" icon={<EditOutlined />} onClick={() => showModal(record)} style={{ padding: 0 }}>编辑</Button>
          <Popconfirm title="确定要删除这个任务吗？" onConfirm={() => handleDelete(record.id)} okText="确定" cancelText="取消">
            <Button type="link" danger icon={<DeleteOutlined />} style={{ padding: 0 }}>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>任务列表</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()} style={{ background: '#4f46e5', border: 'none' }}>新建任务</Button>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>任务状态:</span>
          <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 120 }} placeholder="选择状态" allowClear>
            <Select.Option value="0">待开始</Select.Option>
            <Select.Option value="1">进行中</Select.Option>
            <Select.Option value="2">已完成</Select.Option>
            <Select.Option value="3">已逾期</Select.Option>
          </Select>

          <span>优先级:</span>
          <Select value={priorityFilter} onChange={setPriorityFilter} style={{ width: 120 }} placeholder="选择优先级" allowClear>
            <Select.Option value="0">高</Select.Option>
            <Select.Option value="1">中</Select.Option>
            <Select.Option value="2">低</Select.Option>
          </Select>

          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 个任务项</span>
          <Space>
            <Button size="small" onClick={() => handleBatchStatus(1)}>设为进行中</Button>
            <Button size="small" icon={<CheckCircleOutlined />} onClick={() => handleBatchStatus(2)}>设为已完成</Button>
            <Popconfirm title={`确定批量删除选中的 ${selectedRowKeys.length} 个任务吗？`} onConfirm={handleBatchDelete} okText="确定" cancelText="取消">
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

      <Modal
        title={editingTask ? '编辑任务' : '新建任务'}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={() => setIsModalOpen(false)}
        okText="确认"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" name="taskForm" style={{ marginTop: 16 }}>
          <Form.Item name="title" label="任务名称" rules={[{ required: true, message: '请输入任务名称！' }]}>
            <Input placeholder="请输入任务名称" />
          </Form.Item>
          <Form.Item name="projectId" label="所属项目" rules={[{ required: true, message: '请选择项目！' }]}>
            <Select placeholder="请选择项目">
              {projects.map(p => (
                <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="assigneeId" label="负责人" rules={[{ required: true, message: '请选择负责人！' }]}>
            <Select placeholder="请选择负责人">
              {users.map(u => (
                <Select.Option key={u.id} value={u.id}>{u.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="priority" label="优先级" rules={[{ required: true, message: '请选择优先级！' }]}>
            <Select placeholder="请选择优先级">
              <Select.Option value={0}>高</Select.Option>
              <Select.Option value={1}>中</Select.Option>
              <Select.Option value={2}>低</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="deadline" label="截止日期" rules={[{ required: true, message: '请选择截止日期！' }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="状态" rules={[{ required: true, message: '请选择状态！' }]}>
            <Select placeholder="请选择状态">
              <Select.Option value={0}>待开始</Select.Option>
              <Select.Option value={1}>进行中</Select.Option>
              <Select.Option value={2}>已完成</Select.Option>
              <Select.Option value={3}>已逾期</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="progress" label="任务进度">
            <Slider min={0} max={100} tooltip={{ formatter: (val?: number) => `${val}%` }} />
          </Form.Item>
          <Form.Item name="desc" label="描述">
            <Input.TextArea rows={3} placeholder="任务具体描述..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
