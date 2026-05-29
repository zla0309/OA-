import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, List, Table, Timeline, Progress, Badge, Avatar } from 'antd';
import { UserOutlined, ClockCircleOutlined, MailOutlined, ProjectOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { request } from '../../utils/request';
import dayjs from 'dayjs';

export default function Dashboard() {
  const [data, setData] = useState({
    userCount: 0,
    attendanceCount: 0,
    pendingCount: 0,
    ongoingProjectCount: 0,
    todos: [] as any[],
    projects: [] as any[],
    activities: [] as any[],
    trend: [] as any[]
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, attRes, appRes, projRes, msgRes] = await Promise.all([
          request('/api/users').catch(() => []),
          request('/api/attendance/records').catch(() => []),
          request('/api/approval/list?isTodo=true').catch(() => []),
          request('/api/projects').catch(() => []),
          request('/api/messages').catch(() => [])
        ]);
        
        // Import dayjs at the top or use it here
        const today = dayjs().format('YYYY-MM-DD');
        const safeAttRes = Array.isArray(attRes) ? attRes : [];
        const todayAtt = safeAttRes.filter((a: any) => a.date && dayjs(a.date).format('YYYY-MM-DD') === today);
        const safeProjRes = Array.isArray(projRes) ? projRes : [];
        const ongoingProj = safeProjRes.filter((p: any) => p.status === 1);

        const safeAppRes = Array.isArray(appRes) ? appRes : [];
        const formattedTodos = safeAppRes.slice(0, 5).map((a: any) => ({
          title: `${a.applicantName || '员工'}提交的${a.type}审批`,
          time: a.createdAt ? a.createdAt.split('T')[0] : '刚刚',
          priority: 'high'
        }));

        const formattedProjects = safeProjRes.slice(0, 5).map((p: any) => ({
          key: p.id,
          name: p.name,
          manager: p.leaderName || '未分配',
          progress: p.progress || 0,
          status: p.status === 2 ? '已完成' : (p.status === 1 ? '进行中' : '规划中')
        }));

        const safeMsgRes = Array.isArray(msgRes) ? msgRes : [];
        const systemNotices = safeMsgRes.filter((m: any) => m.type === 1);
        
        // Deduplicate notices by title (to handle broadcasts sent to multiple users)
        const uniqueNotices: any[] = [];
        const seenTitles = new Set();
        for (const m of systemNotices) {
          const title = m.title || m.content;
          if (!seenTitles.has(title)) {
            seenTitles.add(title);
            uniqueNotices.push(m);
          }
        }

        const formattedActivities = uniqueNotices.slice(0, 5).map((m: any) => ({
          time: m.createdAt ? m.createdAt.substring(0, 16).replace('T', ' ') : '刚刚',
          text: m.title || m.content
        }));

        // 7 days trend
        const trendData = Array(5).fill(0).map((_, i) => {
          const d = dayjs().subtract(4 - i, 'day');
          const dateStr = d.format('YYYY-MM-DD');
          
          // Count unique users who punched in on this date
          const userIds = new Set();
          safeAttRes.forEach((a: any) => {
            if (a.date && dayjs(a.date).format('YYYY-MM-DD') === dateStr) {
              userIds.add(a.userId);
            }
          });
          
          const count = userIds.size;
          const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
          const safeUsersRes = Array.isArray(usersRes) ? usersRes : [];
          return {
            day: days[d.day()],
            count,
            percent: safeUsersRes.length > 0 ? Math.round((count / safeUsersRes.length) * 100) : 0
          };
        });

        setData({
          userCount: Array.isArray(usersRes) ? usersRes.length : 0,
          attendanceCount: todayAtt.length,
          pendingCount: Array.isArray(appRes) ? appRes.length : 0,
          ongoingProjectCount: ongoingProj.length,
          todos: formattedTodos,
          projects: formattedProjects,
          activities: formattedActivities,
          trend: trendData
        });

      } catch (err) {
        console.error('Fetch dashboard data failed', err);
      }
    };
    fetchData();
  }, []);

  // Stat Card Config
  const stats = [
    { title: '员工总数', value: data.userCount, prefix: <UserOutlined />, color: '#8b5cf6', bg: '#ede9fe', change: '最新数据', type: 'up' },
    { title: '今日出勤', value: data.attendanceCount, prefix: <ClockCircleOutlined />, color: '#10b981', bg: '#d1fae5', change: '最新数据', type: 'up' },
    { title: '待审批', value: data.pendingCount, prefix: <MailOutlined />, color: '#d97706', bg: '#fef3c7', change: '待处理', type: 'down' },
    { title: '进行中项目', value: data.ongoingProjectCount, prefix: <ProjectOutlined />, color: '#3b82f6', bg: '#dbeafe', change: '最新数据', type: 'up' },
  ];

  // Project Progress Table columns
  const projectColumns = [
    { title: '项目名称', dataIndex: 'name', key: 'name', fontWeight: 'bold' },
    { title: '负责人', dataIndex: 'manager', key: 'manager' },
    { 
      title: '当前进度', 
      dataIndex: 'progress', 
      key: 'progress',
      render: (progress: number) => (
        <div style={{ width: 150 }}>
          <Progress percent={progress} size="small" strokeColor={progress === 100 ? '#10b981' : '#4f46e5'} />
        </div>
      )
    },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status: string) => {
        let badgeStatus: 'success' | 'processing' | 'default' = 'default';
        if (status === '进行中') badgeStatus = 'processing';
        if (status === '已完成') badgeStatus = 'success';
        return <Badge status={badgeStatus} text={status} />;
      }
    }
  ];

  return (
    <div>
      {/* 4 Stat Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {stats.map(item => (
          <Col xs={24} sm={12} md={6} key={item.title}>
            <Card hoverable bodyStyle={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: 13, color: '#6b7280' }}>{item.title}</span>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: item.bg,
                  color: item.color
                }}>
                  {item.prefix}
                </div>
              </div>
              <div key={item.value} style={{ fontSize: 28, fontWeight: 700, color: '#1f2937', marginTop: 4 }}>
                {item.value}
              </div>
              <div style={{ 
                fontSize: 12, 
                marginTop: 4, 
                color: item.type === 'up' ? '#10b981' : '#ef4444',
                display: 'flex',
                alignItems: 'center',
                gap: 4
              }}>
                {item.type === 'up' ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                {item.change}
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Main Charts & Lists Grid */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {/* Attendance trend chart (Left, 2/3 width) */}
        <Col xs={24} lg={16}>
          <Card title="近7天考勤趋势" extra={<Link to="/attendance" style={{ color: '#4f46e5' }}>查看详情 &gt;</Link>} style={{ height: '100%' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '10px 0' }}>
              {data.trend.map((t, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 40, fontSize: 12, color: '#9ca3af' }}>{t.day}</span>
                    <div style={{ flex: 1 }}>
                      <Progress percent={t.percent} strokeColor={{ '0%': '#4f46e5', '100%': '#7c3aed' }} showInfo={false} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, width: 40, textAlign: 'right' }}>{t.count}/{data.userCount}</span>
                  </div>
                ))}
            </div>
          </Card>
        </Col>

        {/* Todo items (Right, 1/3 width) */}
        <Col xs={24} lg={8}>
          <Card title="待办事项" extra={<Link to="/approval" style={{ color: '#4f46e5' }}>全部 &gt;</Link>} style={{ height: '100%' }}>
            <List
              itemLayout="horizontal"
              dataSource={data.todos.length > 0 ? data.todos : [{ title: '暂无待办事项', time: '', priority: 'low' }]}
              renderItem={item => (
                <List.Item style={{ padding: '10px 0' }}>
                  <List.Item.Meta
                    avatar={
                      <Badge color={item.priority === 'high' ? 'red' : item.priority === 'medium' ? 'gold' : 'blue'} />
                    }
                    title={<span style={{ fontSize: 13, color: '#374151' }}>{item.title}</span>}
                    description={<span style={{ fontSize: 11, color: '#9ca3af' }}>{item.time}</span>}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* Projects Table & Recent Activities */}
      <Row gutter={[16, 16]}>
        {/* Project progress table (Left, 2/3 width) */}
        <Col xs={24} lg={16}>
          <Card title="项目进度概览" extra={<Link to="/project" style={{ color: '#4f46e5' }}>查看全部 &gt;</Link>}>
            <Table 
              columns={projectColumns} 
              dataSource={data.projects} 
              pagination={false} 
              size="middle"
            />
          </Card>
        </Col>

        {/* Recent Activities (Right, 1/3 width) */}
        <Col xs={24} lg={8}>
          <Card title="最近动态">
            <Timeline style={{ marginTop: 8 }}>
              {data.activities.length > 0 ? data.activities.map((act, index) => (
                <Timeline.Item key={index} label={act.time} color="#4f46e5">
                  <span style={{ fontSize: 13 }}>{act.text}</span>
                </Timeline.Item>
              )) : (
                <Timeline.Item color="#9ca3af">
                  <span style={{ fontSize: 13, color: '#9ca3af' }}>暂无最新动态</span>
                </Timeline.Item>
              )}
            </Timeline>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
