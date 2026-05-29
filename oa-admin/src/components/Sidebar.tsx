import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Users, UserCheck, Clock, Mail, GitMerge, 
  Calendar, CheckSquare, CalendarDays, FileText, Briefcase, 
  TrendingUp, DollarSign, Monitor, FileSignature, Repeat, Settings,
  ChevronRight, ChevronLeft, Bell, Building
} from 'lucide-react';
import { useStore } from '../store/useStore';

const menuData = [
  { group: '概览', items: [{ id: '/', icon: LayoutDashboard, label: '仪表盘' }] },
  { group: '组织管理', items: [
    { id: '/users', icon: Users, label: '用户管理' },
    { id: '/departments', icon: Building, label: '部门管理' },
    { id: '/personnel', icon: UserCheck, label: '人事管理' },
    { id: '/notification', icon: Bell, label: '消息通知' }
  ] },
  { group: '办公管理', items: [
    { id: '/attendance', icon: Clock, label: '考勤管理' },
    { id: '/approval', icon: Mail, label: '\u5ba1\u6279\u7ba1\u7406', badge: true },
    { id: '/process', icon: GitMerge, label: '流程管理' },
    { id: '/meeting', icon: Calendar, label: '会议管理' },
    { id: '/task', icon: CheckSquare, label: '任务管理' },
    { id: '/schedule', icon: CalendarDays, label: '日程管理' },
    { id: '/document', icon: FileText, label: '文档管理' }
  ] },
  { group: '业务管理', items: [
    { id: '/project', icon: Briefcase, label: '项目管理' },
    { id: '/performance', icon: TrendingUp, label: '绩效管理' },
    { id: '/salary', icon: DollarSign, label: '薪资管理' },
    { id: '/asset', icon: Monitor, label: '资产管理' },
    { id: '/contract', icon: FileSignature, label: '合同管理' },
    { id: '/handover', icon: Repeat, label: '工作交接管理' }
  ] },
  { group: '系统', items: [{ id: '/settings', icon: Settings, label: '系统设置' }] }
];

export default function Sidebar({ collapsed, setCollapsed }: { collapsed: boolean, setCollapsed: (v: boolean) => void }) {
  const [openGroups, setOpenGroups] = useState<string[]>(menuData.map(g => g.group));
  const pendingApprovals = useStore(state => state.pendingApprovals);

  const toggleGroup = (group: string) => {
    setOpenGroups(prev => prev.includes(group) ? prev.filter(g => g !== group) : [...prev, group]);
  };

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">OA</div>
        <div>
          <div className="logo-text">智能OA</div>
          <div className="logo-sub">管理后台 v1.0</div>
        </div>
      </div>
      
      <div className="sidebar-menu">
        {menuData.map(g => (
          <div key={g.group}>
            <div className="menu-group" onClick={() => toggleGroup(g.group)}>
              <span>{g.group}</span>
              <ChevronRight className={`mi-arrow ${openGroups.includes(g.group) ? 'open' : ''}`} size={12} />
            </div>
            
            {openGroups.includes(g.group) && (
              <div className="menu-group-items">
                {g.items.map(item => (
                  <NavLink 
                    key={item.id} 
                    to={item.id} 
                    className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}
                    end={item.id === '/'}
                  >
                    <span className="mi-icon"><item.icon size={16} /></span>
                    <span>{item.label}</span>
                    {item.badge && pendingApprovals > 0 && !collapsed && (
                      <span className="mi-badge">{pendingApprovals}</span>
                    )}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ padding: '12px', display: 'flex', justifyContent: 'center' }}>
        <button 
          onClick={() => setCollapsed(!collapsed)} 
          style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#4f46e5', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </div>
  );
}
