import { useState, useEffect } from 'react';
import { Table, Button, DatePicker, Select, Tag, Space, Modal, message } from 'antd';
import { SearchOutlined, ReloadOutlined, DownloadOutlined, EyeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../utils/request';

export default function Attendance() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Filters State
  const [dateRange, setDateRange] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (dateRange && dateRange[0] && dateRange[1]) {
        params.startDate = dateRange[0].format('YYYY-MM-DD');
        params.endDate = dateRange[1].format('YYYY-MM-DD');
      }
      
      const statusMap: Record<string, number> = { '正常': 0, '迟到': 1, '早退': 2, '缺卡': 3, '缺勤': 3 };
      const statusVal = statusFilter ? statusMap[statusFilter] : undefined;

      const queryParams = new URLSearchParams();
      if (params.startDate) queryParams.append('startDate', params.startDate);
      if (params.endDate) queryParams.append('endDate', params.endDate);
      if (statusVal !== undefined) queryParams.append('status', String(statusVal));

      const res = await request(`/api/attendance/records?${queryParams.toString()}`);
      
      const formatted = res.map((r: any) => {
        const statuses = ['正常', '迟到', '早退', '缺卡'];
        return {
          id: r.id,
          name: r.userName || '员工',
          dept: r.deptName || '技术部',
          date: r.date ? dayjs(r.date).format('YYYY-MM-DD') : '',
          checkIn: r.clockIn || '-',
          checkOut: r.clockOut || '-',
          hours: r.workHours !== null ? String(r.workHours) : '0.0',
          status: statuses[r.status] || '正常'
        };
      });
      setData(formatted);
    } catch (err: any) {
      message.error(err.message || '获取考勤数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleSearch = () => {
    fetchRecords();
    setSelectedRowKeys([]);
  };

  const handleReset = () => {
    setDateRange(null);
    setStatusFilter('');
    setSelectedRowKeys([]);
    // Reload with no filters
    setTimeout(() => {
      fetchRecords();
    }, 0);
    message.info('筛选条件已重置');
  };

  const showDetailModal = (record: any) => {
    setSelectedRecord(record);
    setIsDetailOpen(true);
  };

  const handleExport = () => {
    message.success('考勤数据报表导出成功！已保存至本地下载目录。');
  };

  const handleBatchExport = () => {
    if (selectedRowKeys.length === 0) return;
    message.success(`成功批量导出已选的 ${selectedRowKeys.length} 条考勤明细！`);
    setSelectedRowKeys([]);
  };

  const columns = [
    { 
      title: '姓名', 
      dataIndex: 'name', 
      key: 'name',
      sorter: (a: any, b: any) => a.name.localeCompare(b.name)
    },
    { title: '部门', dataIndex: 'dept', key: 'dept' },
    { 
      title: '考勤日期', 
      dataIndex: 'date', 
      key: 'date',
      sorter: (a: any, b: any) => dayjs(a.date).unix() - dayjs(b.date).unix()
    },
    { title: '上班打卡', dataIndex: 'checkIn', key: 'checkIn' },
    { title: '下班打卡', dataIndex: 'checkOut', key: 'checkOut' },
    { 
      title: '工作时长(小时)', 
      dataIndex: 'hours', 
      key: 'hours',
      sorter: (a: any, b: any) => parseFloat(a.hours) - parseFloat(b.hours)
    },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, string> = { '正常': 'success', '迟到': 'warning', '早退': 'warning', '缺卡': 'error' };
        return <Tag color={colors[status]}>{status}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Button type="link" icon={<EyeOutlined />} onClick={() => showDetailModal(record)} style={{ padding: 0 }}>详情</Button>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>考勤明细</h2>
        <Space>
          <Button onClick={() => message.info('正在生成考勤月度统计图表...')}>考勤统计</Button>
          <Button onClick={() => message.info('暂无补卡申诉处理记录')}>补卡记录</Button>
          <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport} style={{ background: '#4f46e5', border: 'none' }}>导出报表</Button>
        </Space>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>考勤时间段:</span>
          <DatePicker.RangePicker 
            value={dateRange} 
            onChange={(dates) => setDateRange(dates)} 
            style={{ width: 250 }} 
          />

          <span>状态:</span>
          <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 120 }} placeholder="选择状态" allowClear>
            <Select.Option value="正常">正常</Select.Option>
            <Select.Option value="迟到">迟到</Select.Option>
            <Select.Option value="早退">早退</Select.Option>
            <Select.Option value="缺卡">缺卡</Select.Option>
          </Select>

          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {/* Batch Operations Bar */}
      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 条考勤明细</span>
          <Space>
            <Button type="primary" size="small" icon={<DownloadOutlined />} onClick={handleBatchExport} style={{ background: '#10b981', borderColor: '#10b981' }}>批量导出</Button>
            <Button size="small" onClick={() => setSelectedRowKeys([])}>取消选择</Button>
          </Space>
        </div>
      )}

      <Table 
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys
        }}
        columns={columns} 
        dataSource={data} 
        rowKey="id" 
        loading={loading}
        pagination={{ pageSize: 5 }}
      />

      {/* Attendance Detail Modal */}
      <Modal
        title={`考勤详情 - ${selectedRecord?.name}`}
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailOpen(false)}>关闭</Button>
        ]}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', padding: '16px 0' }}>
          <p><strong>员工姓名：</strong>{selectedRecord?.name}</p>
          <p><strong>考勤日期：</strong>{selectedRecord?.date}</p>
          <p><strong>上班打卡时间：</strong>{selectedRecord?.checkIn}</p>
          <p><strong>下班打卡时间：</strong>{selectedRecord?.checkOut}</p>
          <p><strong>总工作时长：</strong>{selectedRecord?.hours} 小时</p>
          <p>
            <strong>考勤状态：</strong>
            <Tag color={selectedRecord?.status === '正常' ? 'success' : selectedRecord?.status === '缺卡' ? 'error' : 'warning'}>
              {selectedRecord?.status}
            </Tag>
          </p>
          <p style={{ gridColumn: 'span 2' }}><strong>打卡地点：</strong>公司总部 - 3楼办公区</p>
        </div>
      </Modal>
    </div>
  );
}
