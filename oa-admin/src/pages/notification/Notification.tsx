import React, { useState } from 'react';
import { Card, Form, Input, Button, message, Select } from 'antd';
import { request } from '../../utils/request';
import { BellOutlined, SendOutlined } from '@ant-design/icons';

export default function Notification() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSend = async (values: any) => {
    setLoading(true);
    try {
      // 1. Fetch all active users
      const users: any[] = await request('/api/users');
      
      if (!users || users.length === 0) {
        message.warning('当前没有可发送的用户');
        setLoading(false);
        return;
      }

      // 2. Broadcast message to all users
      const promises = users.map(u => 
        request('/api/messages', {
          method: 'POST',
          body: {
            receiverId: u.id,
            title: values.title,
            content: values.content,
            type: values.type || 1, // Default to Notification (1)
            isRead: 0
          }
        })
      );

      await Promise.all(promises);
      
      message.success(`成功向全公司 ${users.length} 名员工发送通知！`);
      form.resetFields();
    } catch (error: any) {
      message.error(error.message || '发送失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 800 }}>
      <h2 style={{ marginBottom: 20, fontSize: 20, color: '#1f2937', display: 'flex', alignItems: 'center', gap: 8 }}>
        <BellOutlined /> 全公司消息通知
      </h2>
      <Card title="发送新通知" bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
        <Form form={form} layout="vertical" onFinish={handleSend}>
          <Form.Item 
            label="通知标题" 
            name="title" 
            rules={[{ required: true, message: '请输入通知标题' }]}
          >
            <Input placeholder="例如：端午节放假安排通知" size="large" />
          </Form.Item>
          
          <Form.Item 
            label="消息类型" 
            name="type" 
            initialValue={1}
          >
            <Select size="large">
              <Select.Option value={0}>系统消息</Select.Option>
              <Select.Option value={1}>全员通知</Select.Option>
              <Select.Option value={2}>工作协同</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item 
            label="通知正文内容" 
            name="content" 
            rules={[{ required: true, message: '请输入正文内容' }]}
          >
            <Input.TextArea 
              placeholder="请输入具体的通知内容..." 
              autoSize={{ minRows: 6, maxRows: 12 }} 
              size="large"
            />
          </Form.Item>

          <Form.Item style={{ marginTop: 30 }}>
            <Button type="primary" htmlType="submit" size="large" icon={<SendOutlined />} loading={loading} block>
              立即群发通知
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
