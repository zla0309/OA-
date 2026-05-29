import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { useStore } from '../store/useStore';
import { request } from '../utils/request';

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('sidebar_collapsed') === 'true';
  });
  
  const user = useStore(state => state.user);
  const setPendingApprovals = useStore(state => state.setPendingApprovals);
  const navigate = useNavigate();

  const fetchPendingCount = async () => {
    if (!user) return;
    try {
      const res = await request('/api/approval/list?isTodo=true');
      setPendingApprovals(res.length);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPendingCount();
    // Poll every 10 seconds for real-time updates
    const timer = setInterval(fetchPendingCount, 10000);
    return () => clearInterval(timer);
  }, [user]);

  const handleCollapse = (val: boolean) => {
    setCollapsed(val);
    localStorage.setItem('sidebar_collapsed', String(val));
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="layout">
      <Sidebar collapsed={collapsed} setCollapsed={handleCollapse} />
      <div className="content-wrapper">
        <Topbar />
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
