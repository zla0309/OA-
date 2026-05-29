import { useState, useEffect } from 'react';
import { Search, Bell, User, CheckCircle, Info } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useNavigate, useLocation } from 'react-router-dom';
import { request } from '../utils/request';
import { Modal, message } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

export default function Topbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [msgOpen, setMsgOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const { user, logout } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const fetchMessages = async () => {
    try {
      const data = await request(`/api/messages${user?.id ? `?receiverId=${user.id}` : ''}`);
      const notificationsOnly = (data || []).filter((m: any) => m.type === 1);
      setMessages(notificationsOnly);
    } catch (e) {
      console.error('Failed to fetch messages', e);
    }
  };

  useEffect(() => {
    fetchMessages();
    const timer = setInterval(fetchMessages, 30000); // refresh every 30s
    return () => clearInterval(timer);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await request('/api/messages/read-all', { method: 'POST' });
      fetchMessages();
    } catch (e) {}
  };

  const handleLogout = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    Modal.confirm({
      title: '确认退出',
      icon: <ExclamationCircleOutlined />,
      content: '您确定要安全退出当前登录账号吗？',
      okText: '确认退出',
      cancelText: '取消',
      onOk() {
        logout();
        navigate('/login');
        message.success('已成功退出系统');
      }
    });
  };

  const getPageName = () => {
    const map: Record<string, string> = {
      '/': '仪表盘',
      '/users': '用户管理',
      '/personnel': '人事管理',
      '/attendance': '考勤管理',
      '/approval': '审批管理',
      '/profile': '个人中心',
    };
    return map[location.pathname] || '仪表盘';
  };

  return (
    <div className="topbar">
      <div className="breadcrumb">
        首页 / <span>{getPageName()}</span>
      </div>
      <div className="topbar-right">
        <div className="tb-icon">
          <Search size={18} />
        </div>
        <div className="tb-icon" onClick={() => { setMsgOpen(!msgOpen); if(!msgOpen) fetchMessages(); }} style={{ position: 'relative' }}>
          <Bell size={18} />
          {messages.filter(m => m.isRead === 0).length > 0 && (
            <span className="tb-badge">{messages.filter(m => m.isRead === 0).length}</span>
          )}
          
          {msgOpen && (
            <div className="message-popover" style={{
              position: 'absolute', 
              top: '120%', 
              right: -10, 
              width: 320, 
              backgroundColor: '#fff', 
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)', 
              borderRadius: 12, 
              zIndex: 100,
              border: '1px solid #e5e7eb',
              overflow: 'hidden',
              cursor: 'default'
            }} onClick={e => e.stopPropagation()}>
              <div style={{ padding: '16px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: '#1f2937' }}>消息中心</h3>
                <span onClick={handleMarkAllRead} style={{ fontSize: 12, color: '#4f46e5', cursor: 'pointer' }}>全部已读</span>
              </div>
              
              <div style={{ maxHeight: 350, overflowY: 'auto' }}>
                {messages.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#9ca3af', padding: '40px 0', fontSize: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                    <Bell size={24} color="#d1d5db" />
                    暂无未读消息
                  </div>
                ) : (
                  messages.map(msg => (
                    <div key={msg.id} style={{ 
                      padding: '12px 16px', 
                      borderBottom: '1px solid #f3f4f6', 
                      backgroundColor: msg.isRead === 0 ? '#f0fdf4' : '#fff',
                      display: 'flex',
                      gap: 12
                    }}>
                      <div style={{ marginTop: 2 }}>
                        {msg.type === 0 ? <Info size={16} color="#3b82f6" /> : 
                         msg.type === 1 ? <Bell size={16} color="#f59e0b" /> : 
                         <CheckCircle size={16} color="#10b981" />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: msg.isRead === 0 ? 600 : 400, color: '#1f2937', marginBottom: 4 }}>
                          {msg.title || '系统消息'}
                        </div>
                        <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4, lineHeight: 1.4 }}>
                          {msg.content}
                        </div>
                        <div style={{ fontSize: 11, color: '#9ca3af' }}>
                          {msg.createdAt ? msg.createdAt.split('T')[0] : ''}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              <div onClick={() => navigate('/notification')} style={{ padding: '12px', borderTop: '1px solid #f3f4f6', textAlign: 'center', fontSize: 13, color: '#6b7280', cursor: 'pointer', backgroundColor: '#f9fafb' }}>
                去发送消息通知
              </div>
            </div>
          )}
        </div>
        <div className="tb-user" onClick={() => setMenuOpen(!menuOpen)}>
          <div className="tb-avatar">{user?.name?.[0] || '管'}</div>
          <span style={{ fontSize: '13px' }}>{user?.name || '管理员'}</span>
          
          {menuOpen && (
            <div className="dropdown-menu" style={{ display: 'block' }}>
              <div className="dropdown-item" onClick={() => { setMenuOpen(false); navigate('/profile'); }}><User size={14} /> 个人中心</div>
              <div className="dropdown-item" onClick={handleLogout}>退出登录</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
