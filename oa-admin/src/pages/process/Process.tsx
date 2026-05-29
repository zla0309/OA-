import { useState } from 'react';
import { Table, Button, Card, Modal, Tag, message, Space, Popconfirm } from 'antd';
import { ThunderboltOutlined, CheckCircleOutlined, DeleteOutlined } from '@ant-design/icons';

const initialProcesses = [
  { id: 'PROC-01', name: '通用请假流程', version: 'v1.2', status: '已启用', nodes: ['发起人', '部门主管审批', '人事备案', '结束'] },
  { id: 'PROC-02', name: '差旅报销流程', version: 'v2.0', status: '已启用', nodes: ['发起人', '部门主管审批', '财务总监审核', '出纳付款', '结束'] },
  { id: 'PROC-03', name: '采购申请流程', version: 'v1.0', status: '已禁用', nodes: ['发起人', '行政审批', '分管副总审核', '结束'] },
];

export default function Process() {
  const [data, setData] = useState(initialProcesses);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isDesignerOpen, setIsDesignerOpen] = useState(false);
  const [activeProcess, setActiveProcess] = useState<any>(null);

  const toggleStatus = (record: any) => {
    const nextStatus = record.status === '已启用' ? '已禁用' : '已启用';
    setData(prev => prev.map(p => p.id === record.id ? { ...p, status: nextStatus } : p));
    message.success(`流程 [${record.name}] 已 ${nextStatus}`);
  };

  const openDesigner = (record: any) => {
    setActiveProcess(record);
    setIsDesignerOpen(true);
  };

  // Batch Operations
  const handleBatchStatus = (newStatus: '已启用' | '已禁用') => {
    if (selectedRowKeys.length === 0) return;
    setData(prev => prev.map(p => selectedRowKeys.includes(p.id) ? { ...p, status: newStatus } : p));
    message.success(`已成功批量将选中的流程状态更新为：${newStatus}`);
    setSelectedRowKeys([]);
  };

  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) return;
    setData(prev => prev.filter(p => !selectedRowKeys.includes(p.id)));
    message.success(`已批量删除所选的 ${selectedRowKeys.length} 个审批流程`);
    setSelectedRowKeys([]);
  };

  const columns = [
    { 
      title: '流程编号', 
      dataIndex: 'id', 
      key: 'id',
      sorter: (a: any, b: any) => a.id.localeCompare(b.id)
    },
    { 
      title: '流程名称', 
      dataIndex: 'name', 
      key: 'name',
      sorter: (a: any, b: any) => a.name.localeCompare(b.name)
    },
    { title: '当前版本', dataIndex: 'version', key: 'version' },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      sorter: (a: any, b: any) => a.status.localeCompare(b.status),
      render: (status: string) => (
        <Tag color={status === '已启用' ? 'success' : 'default'}>{status}</Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', gap: 12 }}>
          <Button type="link" icon={<ThunderboltOutlined />} onClick={() => openDesigner(record)} style={{ padding: 0 }}>设计器</Button>
          <Button type="link" onClick={() => toggleStatus(record)} style={{ padding: 0, color: record.status === '已启用' ? '#ef4444' : '#10b981' }}>
            {record.status === '已启用' ? '禁用' : '启用'}
          </Button>
        </div>
      )
    }
  ];

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>审批流程管理</h2>
        <Button type="primary" icon={<ThunderboltOutlined />} onClick={() => openDesigner(null)} style={{ background: '#4f46e5', border: 'none' }}>新建流程</Button>
      </div>

      {/* Batch Operations Bar */}
      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 个流程</span>
          <Space>
            <Button size="small" onClick={() => handleBatchStatus('已启用')}>批量启用</Button>
            <Button size="small" onClick={() => handleBatchStatus('已禁用')}>批量禁用</Button>
            <Popconfirm title={`确定要批量删除这 ${selectedRowKeys.length} 个审批流程吗？`} onConfirm={handleBatchDelete} okText="确定" cancelText="取消">
              <Button type="primary" danger size="small">批量删除</Button>
            </Popconfirm>
            <Button size="small" onClick={() => setSelectedRowKeys([])}>取消选择</Button>
          </Space>
        </div>
      )}

      <Table 
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        columns={columns} 
        dataSource={data} 
        rowKey="id" 
        pagination={{ pageSize: 5 }}
      />

      {/* Node Designer Mock Modal */}
      <Modal
        title={activeProcess ? `流程可视化设计器 - ${activeProcess.name}` : '新建审批流程'}
        open={isDesignerOpen}
        onCancel={() => setIsDesignerOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsDesignerOpen(false)}>取消</Button>,
          <Button key="save" type="primary" style={{ background: '#4f46e5', border: 'none' }} onClick={() => {
            message.success('流程设计保存并成功发布！');
            setIsDesignerOpen(false);
          }}>保存发布</Button>
        ]}
        width={600}
      >
        <div style={{ padding: '24px 0', textAlign: 'center' }}>
          <Card style={{ background: '#f9fafb', border: '1px dashed #d9d9d9', borderRadius: 8 }} styles={{ body: { padding: 24 } }}>
            <h3 style={{ marginBottom: 16, fontSize: 14, color: '#4b5563' }}>审批步骤节点链</h3>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              {(activeProcess?.nodes || ['发起人', '部门主管审批', '结束']).map((node: string, index: number, arr: string[]) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    padding: '8px 16px',
                    borderRadius: 20,
                    background: node === '发起人' ? '#e8e8ff' : node === '结束' ? '#e1fcf0' : '#fff',
                    border: '1px solid #d9d9d9',
                    fontSize: 12,
                    fontWeight: 600,
                    color: node === '发起人' ? '#4f46e5' : node === '结束' ? '#10b981' : '#374151'
                  }}>
                    {node}
                  </div>
                  {index < arr.length - 1 && <span style={{ color: '#bfbfbf' }}>➔</span>}
                </div>
              ))}
            </div>
            <p style={{ marginTop: 20, fontSize: 11, color: '#9ca3af' }}>点击步骤节点可以分配具体审批角色或部门审核人员</p>
          </Card>
        </div>
      </Modal>
    </div>
  );
}
