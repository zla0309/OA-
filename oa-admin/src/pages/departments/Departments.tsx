import { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { request } from '../../utils/request';
import dayjs from 'dayjs';

export default function Departments() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await request('/api/departments');
      setData(res.map((item: any) => ({
        ...item,
        key: item.id,
        createdAt: item.createdAt ? dayjs(item.createdAt).format('YYYY-MM-DD HH:mm') : ''
      })));
    } catch (err: any) {
      message.error(err.message || '获取部门列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleAdd = () => {
    setEditingDept(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditingDept(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await request(`/api/departments/${id}`, { method: 'DELETE' });
      message.success('删除成功');
      fetchDepartments();
    } catch (err: any) {
      message.error(err.message || '删除失败');
    }
  };

  const handleModalSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingDept) {
        await request(`/api/departments/${editingDept.id}`, {
          method: 'PUT',
          body: values
        });
        message.success('更新成功');
      } else {
        await request('/api/departments', {
          method: 'POST',
          body: values
        });
        message.success('添加成功');
      }
      setIsModalOpen(false);
      fetchDepartments();
    } catch (err: any) {
      if (err.message) message.error(err.message || '保存失败');
    }
  };

  const columns = [
    { title: '部门ID', dataIndex: 'id', key: 'id', width: 100 },
    { title: '部门名称', dataIndex: 'name', key: 'name' },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)} style={{ padding: 0 }}>编辑</Button>
          <Popconfirm title="确定要删除该部门吗？" onConfirm={() => handleDelete(record.id)} okText="确认" cancelText="取消">
            <Button type="link" danger icon={<DeleteOutlined />} style={{ padding: 0 }}>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>部门管理</h2>
        <Button type="primary" onClick={handleAdd} icon={<PlusOutlined />} style={{ background: '#4f46e5', border: 'none' }}>
          新增部门
        </Button>
      </div>

      <Table 
        columns={columns} 
        dataSource={data} 
        loading={loading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingDept ? '编辑部门' : '新增部门'}
        open={isModalOpen}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="部门名称" rules={[{ required: true, message: '请输入部门名称' }]}>
            <Input placeholder="例如：技术部" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
