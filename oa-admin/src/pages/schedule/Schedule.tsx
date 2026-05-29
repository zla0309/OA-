import { useState, useEffect } from 'react';
import { Calendar, Badge, Card, Button, Tag, Modal, Form, Input, TimePicker, DatePicker, Select, Space, List, Popconfirm, message, Spin } from 'antd';
import { PlusOutlined, DeleteOutlined, CalendarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { request } from '../../utils/request';

interface ScheduleItem {
  id: string | number;
  userId: number;
  userName?: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  description?: string;
  color: string; // Used to store type: 'success' | 'error' | 'warning' | 'processing'
}

const typeLabels: Record<string, string> = {
  error: '重要会议',
  warning: '个人日程',
  success: '工作任务',
  processing: '其他事项',
};

export default function Schedule() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      // Admin gets all schedules, normal users get their own
      const res = await request('/api/schedules');
      setSchedules(res || []);
    } catch (err: any) {
      message.error(err.message || '获取日程列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const showModalForDate = (date: Dayjs) => {
    form.resetFields();
    form.setFieldsValue({
      date: date,
      type: 'success',
    });
    setIsModalOpen(true);
  };

  const handleOk = () => {
    form.validateFields().then(async (values) => {
      const { date, time, title, type, description } = values;
      const formattedDate = date.format('YYYY-MM-DD');
      const formattedTime = time.format('HH:mm');
      const formattedEndTime = time.add(1, 'hour').format('HH:mm');

      try {
        await request('/api/schedules', {
          method: 'POST',
          body: {
            title,
            date: formattedDate,
            startTime: formattedTime,
            endTime: formattedEndTime,
            color: type,
            description: description || '',
          },
        });
        message.success('日程新建成功！');
        setIsModalOpen(false);
        fetchSchedules();
      } catch (err: any) {
        message.error(err.message || '新建日程失败');
      }
    });
  };

  const handleDelete = async (id: string | number) => {
    try {
      await request(`/api/schedules/${id}`, {
        method: 'DELETE',
      });
      message.success('日程删除成功！');
      fetchSchedules();
    } catch (err: any) {
      message.error(err.message || '删除日程失败');
    }
  };

  const getListData = (value: Dayjs) => {
    const dateStr = value.format('YYYY-MM-DD');
    return schedules.filter((item) => {
      if (!item.date) return false;
      const itemDateStr = dayjs(item.date).format('YYYY-MM-DD');
      return itemDateStr === dateStr;
    });
  };

  const dateCellRender = (value: Dayjs) => {
    const listData = getListData(value);
    return (
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, maxHeight: '80px', overflowY: 'auto' }}>
        {listData.map((item) => (
          <li key={item.id} style={{ textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
            <Badge status={item.color as any} text={`${item.startTime?.substring(0, 5)} ${item.title}`} style={{ fontSize: 11 }} />
          </li>
        ))}
      </ul>
    );
  };

  const cellRender = (current: Dayjs, info: any) => {
    if (info.type === 'date') return dateCellRender(current);
    return info.originNode;
  };

  const selectedDateSchedules = getListData(selectedDate).sort((a, b) => {
    const timeA = a.startTime || '00:00';
    const timeB = b.startTime || '00:00';
    return timeA.localeCompare(timeB);
  });

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>工作日程管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => showModalForDate(selectedDate)} style={{ background: '#4f46e5', border: 'none' }}>新建日程</Button>
      </div>

      <Spin spinning={loading}>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {/* Left side: Calendar */}
          <div style={{ flex: '1 1 600px', border: '1px solid #f0f0f0', borderRadius: 8, padding: 16 }}>
            <Calendar 
              cellRender={cellRender} 
              value={selectedDate} 
              onSelect={(date) => setSelectedDate(date)} 
            />
          </div>

          {/* Right side: Selected Day Daily schedule view */}
          <div style={{ flex: '0 0 320px', minWidth: '300px' }}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CalendarOutlined style={{ color: '#4f46e5' }} />
                  <span>{selectedDate.format('YYYY年MM月DD日')}</span>
                </div>
              }
              extra={
                <Button type="primary" size="small" icon={<PlusOutlined />} onClick={() => showModalForDate(selectedDate)} style={{ background: '#4f46e5', borderColor: '#4f46e5' }}>
                  添加
                </Button>
              }
              styles={{ body: { padding: '12px 16px' } }}
              style={{ border: '1px solid #f0f0f0', borderRadius: 8 }}
            >
              {selectedDateSchedules.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#9ca3af' }}>
                  <CalendarOutlined style={{ fontSize: 32, marginBottom: 8, opacity: 0.5 }} />
                  <p style={{ margin: 0 }}>当天暂无日程安排</p>
                </div>
              ) : (
                <List
                  dataSource={selectedDateSchedules}
                  renderItem={(item) => (
                    <List.Item
                      actions={[
                        <Popconfirm title="确定要删除这个日程吗？" onConfirm={() => handleDelete(item.id)} okText="确定" cancelText="取消">
                          <Button type="link" danger icon={<DeleteOutlined />} style={{ padding: 0 }} />
                        </Popconfirm>
                      ]}
                      style={{ padding: '12px 0' }}
                    >
                      <List.Item.Meta
                        title={
                          <Space>
                            <Badge status={item.color as any} />
                            <strong style={{ fontSize: 13, color: '#374151' }}>{item.title}</strong>
                          </Space>
                        }
                        description={
                          <div style={{ paddingLeft: 12 }}>
                            <Space style={{ fontSize: 12, color: '#6b7280' }}>
                              <ClockCircleOutlined />
                              <span>{item.startTime?.substring(0, 5)} - {item.endTime?.substring(0, 5)}</span>
                              <Tag color={item.color === 'error' ? 'red' : item.color === 'warning' ? 'orange' : item.color === 'success' ? 'green' : 'blue'} style={{ fontSize: 10, lineHeight: '14px', height: '18px' }}>
                                {typeLabels[item.color] || item.color}
                              </Tag>
                            </Space>
                            {item.description && (
                              <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>{item.description}</div>
                            )}
                            {item.userName && (
                              <div style={{ fontSize: 11, color: '#4f46e5', marginTop: 2 }}>创建人: {item.userName}</div>
                            )}
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Card>
          </div>
        </div>
      </Spin>

      {/* New Schedule Modal */}
      <Modal
        title="新建工作日程"
        open={isModalOpen}
        onOk={handleOk}
        onCancel={() => setIsModalOpen(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" name="scheduleForm" style={{ marginTop: 16 }}>
          <Form.Item name="title" label="日程主题" rules={[{ required: true, message: '请输入日程名称！' }]}>
            <Input placeholder="输入日程安排名称" />
          </Form.Item>
          <Form.Item name="date" label="日程日期" rules={[{ required: true, message: '请选择日期！' }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="time" label="日程时间" rules={[{ required: true, message: '请选择时间！' }]}>
            <TimePicker style={{ width: '100%' }} format="HH:mm" />
          </Form.Item>
          <Form.Item name="type" label="日程类型" rules={[{ required: true, message: '请选择日程类型！' }]}>
            <Select>
              <Select.Option value="success">工作任务 (绿)</Select.Option>
              <Select.Option value="error">重要会议 (红)</Select.Option>
              <Select.Option value="warning">个人日程 (黄)</Select.Option>
              <Select.Option value="processing">其他事项 (蓝)</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="description" label="日程详情 / 备注">
            <Input.TextArea placeholder="请输入日程备注信息..." rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
