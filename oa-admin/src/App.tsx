import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/login/Login';
import Dashboard from './pages/dashboard/Dashboard';
import Users from './pages/users/Users';
import Departments from './pages/departments/Departments';
import Approval from './pages/approval/Approval';
import Personnel from './pages/personnel/Personnel';
import Attendance from './pages/attendance/Attendance';
import Task from './pages/task/Task';
import Project from './pages/project/Project';
import Process from './pages/process/Process';
import Meeting from './pages/meeting/Meeting';
import Schedule from './pages/schedule/Schedule';
import Document from './pages/document/Document';
import Performance from './pages/performance/Performance';
import Salary from './pages/salary/Salary';
import Asset from './pages/asset/Asset';
import Contract from './pages/contract/Contract';
import Handover from './pages/handover/Handover';
import Settings from './pages/settings/Settings';
import Notification from './pages/notification/Notification';
import Profile from './pages/profile/Profile';

function App() {
  return (
    <ConfigProvider 
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 8,
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="departments" element={<Departments />} />
            <Route path="approval" element={<Approval />} />
            <Route path="personnel" element={<Personnel />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="task" element={<Task />} />
            <Route path="project" element={<Project />} />
            <Route path="process" element={<Process />} />
            <Route path="meeting" element={<Meeting />} />
            <Route path="schedule" element={<Schedule />} />
            <Route path="document" element={<Document />} />
            <Route path="notification" element={<Notification />} />
            <Route path="performance" element={<Performance />} />
            <Route path="salary" element={<Salary />} />
            <Route path="asset" element={<Asset />} />
            <Route path="contract" element={<Contract />} />
            <Route path="handover" element={<Handover />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<div style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>功能页面开发中...</div>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
