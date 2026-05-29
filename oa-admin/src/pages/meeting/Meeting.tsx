import { useState, useEffect } from 'react';
import { Table, Button, Card, Row, Col, Modal, Form, Input, DatePicker, Select, Tag, Space, TimePicker, Popconfirm, message } from 'antd';
import { PlusOutlined, ClockCircleOutlined, UserOutlined, SearchOutlined, ReloadOutlined, DeleteOutlined, CloseCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../utils/request';

export default function Meeting() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  // Filters State
  const [searchKw, setSearchKw] = useState('');
  const [roomFilter, setRoomFilter] = useState('');

  const fetchMeetings = async (title = '') => {
    setLoading(true);
    try {
      let url = '/api/meetings';
      if (title) {
        url += `?title=${encodeURIComponent(title)}`;
      }
      const res = await request(url);
      setData(res || []);
    } catch (err: any) {
      message.error(err.message || '获取会议列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  const handleSearch = () => {
    fetchMeetings(searchKw);
  };

  const handleReset = () => {
    setSearchKw('');
    setRoomFilter('');
    fetchMeetings();
    setSelectedRowKeys([]);
    message.info('筛选条件已重置');
  };

  const handleOk = () => {
    form.validateFields().then(async values => {
      const { range, date, title, room } = values;
      // Jackson expects proper ISO strings
      const combinedStart = dayjs(date.format('YYYY-MM-DD') + ' ' + range[0].format('HH:mm') + ':00');
      const combinedEnd = dayjs(date.format('YYYY-MM-DD') + ' ' + range[1].format('HH:mm') + ':00');

      try {
        setLoading(true);
        await request('/api/meetings', {
          method: 'POST',
          body: {
            title,
            room,
            startTime: combinedStart.toISOString(),
            endTime: combinedEnd.toISOString(),
            status: 0 // 0: 未开始/预约中
          }
        });
        message.success('会议室预约成功并已双端同步！');
        setIsModalOpen(false);
        form.resetFields();
        fetchMeetings();
      } catch (err: any) {
        message.error(err.message || '预约失败');
      } finally {
        setLoading(false);
      }
    });
  };

  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      await request(`/api/meetings/${id}`, {
        method: 'DELETE'
      });
      message.success('会议记录已删除');
      fetchMeetings();
    } catch (err: any) {
      message.error(err.message || '删除失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelMeeting = async (id: number) => {
    try {
      setLoading(true);
      await request(`/api/meetings/${id}`, {
        method: 'PUT',
        body: {
          status: 3 // 3 = 已取消
        }
      });
      message.success('会议预约已取消');
      fetchMeetings();
    } catch (err: any) {
      message.error(err.message || '操作失败');
    } finally {
      setLoading(false);
    }
  };

  // Batch operations
  const handleBatchCancel = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      setLoading(true);
      await Promise.all(
        selectedRowKeys.map(id => 
          request(`/api/meetings/${id}`, {
            method: 'PUT',
            body: { status: 3 }
          })
        )
      );
      message.success(`已成功批量取消选中的 ${selectedRowKeys.length} 个会议预约`);
      setSelectedRowKeys([]);
      fetchMeetings();
    } catch (err: any) {
      message.error('部分操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      setLoading(true);
      await Promise.all(
        selectedRowKeys.map(id => 
          request(`/api/meetings/${id}`, {
            method: 'DELETE'
          })
        )
      );
      message.success(`已批量删除选中的 ${selectedRowKeys.length} 个会议记录`);
      setSelectedRowKeys([]);
      fetchMeetings();
    } catch (err: any) {
      message.error('部分操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // Get dynamic occupancy info
  const getOccupancyInfo = (roomName: string) => {
    const active = data.find(m => m.room === roomName && (m.status === 0 || m.status === 1));
    if (active) {
      return {
        status: '占用中',
        color: 'warning',
        next: `${dayjs(active.startTime).format('HH:mm')} ${active.title}`,
        host: active.organizerName || '管理员'
      };
    }
    return {
      status: '空闲中',
      color: 'success',
      next: '暂无安排',
      host: '-'
    };
  };

  const columns = [
    { 
      title: '会议主题', 
      dataIndex: 'title', 
      key: 'title', 
      fontWeight: 'bold',
      sorter: (a: any, b: any) => a.title.localeCompare(b.title)
    },
    { 
      title: '会议室', 
      dataIndex: 'room', 
      key: 'room',
      sorter: (a: any, b: any) => a.room.localeCompare(b.room)
    },
    { 
      title: '发起者', 
      dataIndex: 'organizerName', 
      key: 'organizerName', 
      render: (val: any) => val || '管理员' 
    },
    { 
      title: '开始时间', 
      dataIndex: 'startTime', 
      key: 'startTime',
      sorter: (a: any, b: any) => dayjs(a.startTime).unix() - dayjs(b.startTime).unix(),
      render: (time: any) => time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
    },
    { 
      title: '结束时间', 
      dataIndex: 'endTime', 
      key: 'endTime',
      sorter: (a: any, b: any) => dayjs(a.endTime).unix() - dayjs(b.endTime).unix(),
      render: (time: any) => time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
    },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status: number) => {
        const labels: Record<number, string> = { 0: '未开始', 1: '进行中', 2: '已结束', 3: '已取消' };
        const colors: Record<number, string> = { 0: 'blue', 1: 'success', 2: 'default', 3: 'warning' };
        return <Tag color={colors[status] || 'blue'}>{labels[status] || '未开始'}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          {record.status === 0 && (
            <Popconfirm title="确定要取消这个会议预约吗？" onConfirm={() => handleCancelMeeting(record.id)} okText="确定" cancelText="取消">
              <Button type="link" size="small" style={{ padding: 0 }}>取消预约</Button>
            </Popconfirm>
          )}
          <Popconfirm title="确定要删除这个会议记录吗？" onConfirm={() => handleDelete(record.id)} okText="确定" cancelText="取消">
            <Button type="link" danger size="small" style={{ padding: 0 }}>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  // Filtering on local view if room selection is active
  const displayedData = roomFilter 
    ? data.filter(m => m.room === roomFilter) 
    : data;

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>会议室预订与管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)} style={{ background: '#4f46e5', border: 'none' }}>预约会议</Button>
      </div>

      {/* Meeting Rooms Occupancy Info */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {['会议室A', '会议室B', '会议室C'].map((roomName) => {
          const info = getOccupancyInfo(roomName);
          return (
            <Col span={8} key={roomName}>
              <Card title={roomName} size="small" extra={<Tag color={info.color}>{info.status}</Tag>} styles={{ body: { padding: 16 } }}>
                <div style={{ fontSize: 12, color: '#6b7280' }}>
                  <p style={{ margin: '0 0 8px 0' }}><ClockCircleOutlined /> 会议安排: {info.next}</p>
                  <p style={{ margin: 0 }}><UserOutlined /> 发起者/组织者: {info.host}</p>
                </div>
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>会议主题:</span>
          <Input placeholder="输入关键字搜索" value={searchKw} onChange={e => setSearchKw(e.target.value)} style={{ width: 180 }} />
          
          <span>会议室:</span>
          <Select value={roomFilter} onChange={setRoomFilter} style={{ width: 120 }} placeholder="选择会议室" allowClear>
            <Select.Option value="会议室A">会议室A</Select.Option>
            <Select.Option value="会议室B">会议室B</Select.Option>
            <Select.Option value="会议室C">会议室C</Select.Option>
          </Select>

          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {/* Batch Operations Bar */}
      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 个会议记录</span>
          <Space>
            <Popconfirm title="确定要批量取消选中的会议预约吗？" onConfirm={handleBatchCancel} okText="确定" cancelText="取消">
              <Button size="small">批量取消预约</Button>
            </Popconfirm>
            <Popconfirm title={`确定批量删除选中的 ${selectedRowKeys.length} 个会议记录吗？`} onConfirm={handleBatchDelete} okText="确定" cancelText="取消">
              <Button type="primary" danger size="small">批量删除</Button>
            </Popconfirm>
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
        dataSource={displayedData} 
        rowKey="id" 
        pagination={{ pageSize: 5 }}
        loading={loading}
      />

      {/* Book Meeting Modal */}
      <Modal
        title="预约会议室"
        open={isModalOpen}
        onOk={handleOk}
        onCancel={() => setIsModalOpen(false)}
        okText="提交预约"
        cancelText="取消"
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" name="meetingForm" style={{ marginTop: 16 }}>
          <Form.Item name="title" label="会议主题" rules={[{ required: true, message: '请输入会议主题！' }]}>
            <Input placeholder="输入会议主题或议程说明" />
          </Form.Item>
          <Form.Item name="room" label="会议室" rules={[{ required: true, message: '请选择会议室！' }]}>
            <Select placeholder="选择会议室">
              <Select.Option value="会议室A">会议室A (大)</Select.Option>
              <Select.Option value="会议室B">会议室B (中)</Select.Option>
              <Select.Option value="会议室C">会议室C (小)</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="date" label="选择日期" rules={[{ required: true, message: '请选择会议日期！' }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="range" label="起止时间" rules={[{ required: true, message: '请选择起止时间！' }]}>
            <TimePicker.RangePicker style={{ width: '100%' }} format="HH:mm" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
