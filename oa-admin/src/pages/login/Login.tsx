import { useState, useEffect } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { request } from '../../utils/request';

export default function Login() {
  const [captcha, setCaptcha] = useState('');
  const [loading, setLoading] = useState(false);
  const setUserAndToken = useStore(state => state.setUserAndToken);
  const navigate = useNavigate();

  // Generate a random 4-letter captcha
  const generateCaptcha = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptcha(code);
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const onFinish = async (values: any) => {
    const { username, password, code } = values;
    if (code.toLowerCase() !== captcha.toLowerCase()) {
      message.error('验证码错误！');
      generateCaptcha();
      return;
    }

    setLoading(true);
    try {
      const data = await request('/api/auth/login', {
        method: 'POST',
        body: { username, password }
      });
      setUserAndToken(data.user, data.token);
      message.success('登录成功，欢迎回来！');
      navigate('/');
    } catch (err: any) {
      message.error(err.message || '登录失败，请检查账号和密码');
      generateCaptcha();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #1a1a2e 0%, #4f46e5 100%)'
    }}>
      <Card style={{ width: 400, borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{
            width: 56,
            height: 56,
            background: '#4f46e5',
            borderRadius: 14,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 24,
            fontWeight: 700,
            marginBottom: 12
          }}>OA</div>
          <h2 style={{ fontSize: 22, color: '#1f2937', margin: 0 }}>智能OA办公系统</h2>
          <p style={{ fontSize: 13, color: '#9ca3af', marginTop: 4, marginBottom: 0 }}>管理后台登录</p>
        </div>

        <Form name="login_form" initialValues={{ username: 'admin', password: '' }} onFinish={onFinish} size="large">
          <Form.Item name="username" rules={[{ required: true, message: '请输入账号！' }]}>
            <Input prefix={<UserOutlined style={{ color: '#bfbfbf' }} />} placeholder="账号" />
          </Form.Item>

          <Form.Item name="password" rules={[{ required: true, message: '请输入密码！' }]}>
            <Input.Password prefix={<LockOutlined style={{ color: '#bfbfbf' }} />} placeholder="密码" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <Form.Item name="code" rules={[{ required: true, message: '请输入验证码！' }]} noStyle>
                <Input prefix={<SafetyCertificateOutlined style={{ color: '#bfbfbf' }} />} placeholder="验证码" style={{ flex: 1 }} />
              </Form.Item>
              <div 
                onClick={generateCaptcha} 
                style={{
                  width: 100,
                  height: 40,
                  background: '#f3f4f6',
                  border: '1px solid #d9d9d9',
                  borderRadius: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  letterSpacing: 2,
                  color: '#4f46e5',
                  userSelect: 'none'
                }}
              >
                {captcha}
              </div>
            </div>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} style={{ width: '100%', height: 42, background: '#4f46e5', border: 'none' }}>
              登 录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
