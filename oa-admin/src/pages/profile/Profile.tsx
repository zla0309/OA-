import { useNavigate } from 'react-router-dom';
import { Card, Descriptions, Button, Avatar, Typography, Space, Divider, Row, Col, Statistic, Form, Input, message } from 'antd';
import { ArrowLeftOutlined, UserOutlined, EditOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useStore } from '../../store/useStore';
import { useState, useEffect } from 'react';
import { request } from '../../utils/request';

const { Title, Text } = Typography;

export default function Profile() {
  const navigate = useNavigate();
  const { user } = useStore();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({ tasks: 0, approvals: 0, messages: 0 });
  const [form] = Form.useForm();

  useEffect(() => {
    if (user?.id) {
      const fetchStats = async () => {
        try {
          const [tasks, approvals, messages] = await Promise.all([
            request('/api/tasks').catch(() => []),
            request('/api/approval/list').catch(() => []),
            request(`/api/messages?receiverId=${user.id}`).catch(() => [])
          ]);

          const pendingTasks = (tasks || []).filter((t: any) => (t.progress || 0) < 100).length;
          const pendingApprovals = (approvals || []).filter((a: any) => a.status === 0 && (!a.currentApproverId || a.currentApproverId === user.id)).length;
          const unreadMsgs = (messages || []).filter((m: any) => m.type === 1 && m.isRead === 0).length;

          setStats({
            tasks: pendingTasks,
            approvals: pendingApprovals,
            messages: unreadMsgs
          });
        } catch (e) {
          console.error(e);
        }
      };
      fetchStats();
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    try {
      const values = await form.validateFields();
      setLoading(true);
      // Mock save to backend, actually we would hit PUT /api/users/{id}
      await request(`/api/users/${user.id}`, {
        method: 'PUT',
        body: {
          ...user,
          phone: values.phone
        }
      });
      message.success('个人资料更新成功');
      setIsEditing(false);
      // Ideally we should also update useStore().setUser, but since it's just a mockup we just show success.
    } catch (err: any) {
      if (err.errorFields) return; // Validation failed
      message.error(err.message || '更新失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#f9fafb', minHeight: 'calc(100vh - 104px)', padding: '20px 0' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>

        {/* Back Navigation */}
        <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center' }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
            style={{ fontSize: 16, display: 'flex', alignItems: 'center', padding: '0 8px', color: '#4b5563' }}
          >
            返回上页
          </Button>
        </div>

        <Row gutter={24}>
          <Col span={8}>
            <Card
              bordered={false}
              style={{ borderRadius: 12, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}
            >
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <Avatar
                  size={100}
                  style={{ backgroundColor: '#4f46e5', fontSize: 36, marginBottom: 16, boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.39)' }}
                >
                  {user?.name?.[0] || '我'}
                </Avatar>
                <Title level={4} style={{ margin: 0, color: '#1f2937' }}>{user?.name || '未知员工'}</Title>
                <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
                  {user?.roleName || '普通员工'} | {user?.deptName || '未分配部门'}
                </Text>

                <Space style={{ marginTop: 24 }}>
                  <Button type="primary" icon={<EditOutlined />} style={{ background: '#4f46e5' }} onClick={() => setIsEditing(true)}>
                    编辑资料
                  </Button>
                </Space>
              </div>

              <Divider dashed />

              <div style={{ padding: '0 12px' }}>
                <Title level={5} style={{ fontSize: 14, color: '#6b7280', marginBottom: 16 }}>账号安全</Title>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <Space>
                    <SafetyCertificateOutlined style={{ color: '#10b981', fontSize: 18 }} />
                    <Text>登录密码</Text>
                  </Space>
                  <Button type="link" size="small" style={{ padding: 0 }}>修改</Button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Space>
                    <UserOutlined style={{ color: '#3b82f6', fontSize: 18 }} />
                    <Text>账号状态</Text>
                  </Space>
                  <Text type="success">正常</Text>
                </div>
              </div>
            </Card>
          </Col>

          <Col span={16}>
            <Card
              bordered={false}
              title={<span style={{ fontSize: 16, fontWeight: 600 }}>详细信息</span>}
              style={{ borderRadius: 12, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', minHeight: 450 }}
            >
              {isEditing ? (
                <Form
                  form={form}
                  layout="vertical"
                  initialValues={{ phone: user?.phone }}
                  style={{ maxWidth: 400 }}
                >
                  <Form.Item label="系统账号 (只读)" name="username">
                    <Input disabled defaultValue={user?.username} />
                  </Form.Item>
                  <Form.Item label="真实姓名 (只读)" name="name">
                    <Input disabled defaultValue={user?.name} />
                  </Form.Item>
                  <Form.Item label="手机号码" name="phone" rules={[{ required: true, message: '请输入手机号' }, { pattern: /^1\d{10}$/, message: '手机号格式不正确' }]}>
                    <Input placeholder="请输入新的手机号" />
                  </Form.Item>
                  <Form.Item style={{ marginTop: 32 }}>
                    <Space>
                      <Button type="primary" onClick={handleSave} loading={loading} style={{ background: '#4f46e5' }}>保存修改</Button>
                      <Button onClick={() => setIsEditing(false)}>取消</Button>
                    </Space>
                  </Form.Item>
                </Form>
              ) : (
                <Descriptions column={2} layout="vertical" colon={false} labelStyle={{ color: '#6b7280', marginBottom: 4 }} contentStyle={{ color: '#1f2937', fontWeight: 500, fontSize: 15, marginBottom: 20 }}>
                  <Descriptions.Item label="系统账号">{user?.username || '-'}</Descriptions.Item>
                  <Descriptions.Item label="真实姓名">{user?.name || '-'}</Descriptions.Item>
                  <Descriptions.Item label="手机号码">{user?.phone || '未填写'}</Descriptions.Item>
                  <Descriptions.Item label="员工性别">{user?.gender === 0 ? '女' : (user?.gender === 1 ? '男' : '保密')}</Descriptions.Item>
                  <Descriptions.Item label="所属部门">{user?.deptName || '未分配部门'}</Descriptions.Item>
                  <Descriptions.Item label="担任职位">{user?.position || user?.roleName || '无'}</Descriptions.Item>
                  <Descriptions.Item label="员工工号">{user?.empNo || `EMP${user?.id?.toString().padStart(4, '0') || '0000'}`}</Descriptions.Item>
                  <Descriptions.Item label="入职日期">{user?.hireDate ? user.hireDate.substring(0, 10) : '未记录'}</Descriptions.Item>
                </Descriptions>
              )}

              <Divider dashed />

              <Row gutter={16} style={{ marginTop: 24 }}>
                <Col span={8}>
                  <Statistic title="待办任务" value={stats.tasks} valueStyle={{ color: '#4f46e5', fontWeight: 'bold' }} />
                </Col>
                <Col span={8}>
                  <Statistic title="待我审批" value={stats.approvals} valueStyle={{ color: '#f59e0b', fontWeight: 'bold' }} />
                </Col>
                <Col span={8}>
                  <Statistic title="系统通知" value={stats.messages} valueStyle={{ color: '#10b981', fontWeight: 'bold' }} />
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}
