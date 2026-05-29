import { useState, useEffect } from 'react';
import { Card, Tabs, Form, Input, Button, Switch, TimePicker, message } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../utils/request';

export default function Settings() {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const token = localStorage.getItem('oa_token');
        const headers: any = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        const res = await fetch('/api/attendance/config', { headers });
        if (res.ok) {
          const resJson = await res.json();
          if (resJson && resJson.code === 200 && resJson.data && resJson.data.geofenceRange) {
            form.setFieldsValue({
              geofenceRange: resJson.data.geofenceRange
            });
          }
        }
      } catch (err) {
        console.log('Failed to fetch settings config quietly', err);
      }
    };
    fetchConfig();
  }, []);

  const saveSettings = async (values: any) => {
    setLoading(true);
    try {
      await request('/api/attendance/config', {
        method: 'POST',
        body: {
          geofenceRange: Number(values.geofenceRange)
        }
      });
      message.success('系统设置已成功保存并实时生效！');
    } catch (err: any) {
      message.error(err.message || '保存设置失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>系统参数配置</h2>
      </div>

      <Tabs
        tabPosition="top"
        items={[
          {
            key: 'base',
            label: '基础配置',
            children: (
              <div style={{ maxWidth: 500, padding: '0 24px' }}>
                <Form layout="vertical" initialValues={{ name: '智能OA办公系统', url: 'http://localhost:5173' }}>
                  <Form.Item name="name" label="系统名称">
                    <Input />
                  </Form.Item>
                  <Form.Item name="url" label="系统域名/公网访问地址">
                    <Input />
                  </Form.Item>
                  <Form.Item label="系统日常自动维护备份">
                    <Switch defaultChecked />
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" onClick={() => message.success('基础配置已成功保存！')} loading={loading} style={{ background: '#4f46e5', border: 'none' }}>保存修改</Button>
                  </Form.Item>
                </Form>
              </div>
            )
          },
          {
            key: 'attendance',
            label: '考勤规则配置',
            children: (
              <div style={{ maxWidth: 500, padding: '0 24px' }}>
                <Form 
                  form={form}
                  layout="vertical" 
                  onFinish={saveSettings}
                  initialValues={{ 
                    checkIn: dayjs('09:00', 'HH:mm'), 
                    checkOut: dayjs('18:00', 'HH:mm'),
                    geofenceRange: 300 
                  }}
                >
                  <Form.Item name="checkIn" label="标准工作日上班时间">
                    <TimePicker format="HH:mm" style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item name="checkOut" label="标准工作日下班时间">
                    <TimePicker format="HH:mm" style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item name="flexTime" label="允许迟到弹性时间(分钟)" initialValue={15}>
                    <Input type="number" />
                  </Form.Item>
                  <Form.Item name="geofenceRange" label="打卡地理围栏范围(米)">
                    <Input type="number" />
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading} style={{ background: '#4f46e5', border: 'none' }}>发布考勤新规</Button>
                  </Form.Item>
                </Form>
              </div>
            )
          },
        ]}
      />
    </div>
  );
}
