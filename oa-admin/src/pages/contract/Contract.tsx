import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, InputNumber, Select, DatePicker, Popconfirm, message } from 'antd';
import { PlusOutlined, DownloadOutlined, EyeOutlined, SearchOutlined, ReloadOutlined, DeleteOutlined, CloseCircleOutlined, PrinterOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../utils/request';
import { useStore } from '../../store/useStore';

// Official Stamp Component for Contract Preview
const OfficialStamp = ({ text }: { text: string }) => (
  <div style={{
    width: 96,
    height: 96,
    borderRadius: '50%',
    border: '2.5px solid rgba(255, 77, 79, 0.85)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'rgba(255, 77, 79, 0.85)',
    fontWeight: 'bold',
    fontSize: 9,
    position: 'absolute',
    opacity: 0.85,
    transform: 'rotate(-12deg)',
    pointerEvents: 'none',
    boxShadow: '0 0 2px rgba(255, 77, 79, 0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  }}>
    <div style={{ fontSize: 16, transform: 'scale(1.2)' }}>★</div>
    <div style={{ fontSize: 8, marginTop: 2, letterSpacing: 0.5, textAlign: 'center', width: '90%' }}>{text}</div>
    <div style={{ fontSize: 5, transform: 'scale(0.8)', marginTop: 1 }}>ELECTRONIC SIGN</div>
  </div>
);

// Currency to Chinese Uppercase Financial Utility
const getAmountInChinese = (n: number) => {
  if (isNaN(n)) return '零元整';
  const fraction = ['角', '分'];
  const digit = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const unit = [
    ['元', '万', '亿'],
    ['', '拾', '佰', '仟'],
  ];
  let s = '';
  for (let i = 0; i < fraction.length; i++) {
    s += (digit[Math.floor(Math.round(n * 100 * Math.pow(10, i)) / 10) % 10] + fraction[i]).replace(/零./, '');
  }
  s = s || '整';
  let value = Math.floor(n);
  for (let i = 0; i < unit[0].length && value > 0; i++) {
    let p = '';
    for (let j = 0; j < unit[1].length && value > 0; j++) {
      p = digit[value % 10] + unit[1][j] + p;
      value = Math.floor(value / 10);
    }
    s = p.replace(/(零.)*零$/, '').replace(/^$/, '零') + unit[0][i] + s;
  }
  return s.replace(/(零.)*零元/, '元')
    .replace(/(零.)+/g, '零')
    .replace(/^整$/, '零元整');
};

export default function Contract() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  
  // Preview Modal States
  const [previewContract, setPreviewContract] = useState<any>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Filters State
  const [searchKw, setSearchKw] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const typeLabels = ['采购合同', '销售合同', '服务合同', '劳动合同'];
  const statusLabels = ['草稿', '执行中', '已到期', '已终止'];
  const statusColors = ['default', 'success', 'warning', 'error'];

  const fetchContracts = async () => {
    setLoading(true);
    try {
      let url = '/api/contracts';
      const params = new URLSearchParams();
      if (searchKw) params.append('title', searchKw);
      if (typeFilter !== '') params.append('type', typeFilter);
      if (statusFilter !== '') params.append('status', statusFilter);
      
      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }

      const res = await request(url);
      setData(res || []);
    } catch (err: any) {
      message.error(err.message || '获取合同列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  const handleSearch = () => {
    fetchContracts();
  };

  const handleReset = () => {
    setSearchKw('');
    setTypeFilter('');
    setStatusFilter('');
    setSelectedRowKeys([]);
    // Call next tick to allow state clear
    setTimeout(() => {
      fetchContracts();
    }, 50);
    message.info('筛选条件已重置');
  };

  const handleCreate = () => {
    form.validateFields().then(async values => {
      const { range, title, partyA, partyB, type, amount, signDate } = values;
      const currentUser = useStore.getState().user;
      const creatorId = currentUser ? currentUser.id : 1;
      try {
        setLoading(true);
        await request('/api/contracts', {
          method: 'POST',
          body: {
            contractNo: `CTR-${dayjs().format('YYYYMMDDHHmmss')}`,
            title,
            partyA,
            partyB,
            type: Number(type),
            amount: amount || 0,
            signDate: signDate ? signDate.toISOString() : dayjs().toISOString(),
            startDate: range[0].toISOString(),
            endDate: range[1].toISOString(),
            status: 1, // 1: 执行中
            creatorId
          }
        });
        message.success('新合同录入并双端同步成功！');
        setIsModalOpen(false);
        form.resetFields();
        fetchContracts();
      } catch (err: any) {
        message.error(err.message || '合同录入失败');
      } finally {
        setLoading(false);
      }
    });
  };

  const handleTerminate = async (id: number) => {
    try {
      setLoading(true);
      await request(`/api/contracts/${id}`, {
        method: 'PUT',
        body: { status: 3 } // 3 = 已终止
      });
      message.success('该合同已标记为已终止状态！');
      fetchContracts();
    } catch (err: any) {
      message.error(err.message || '终止合同失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      await request(`/api/contracts/${id}`, {
        method: 'DELETE'
      });
      message.success('合同记录已删除');
      fetchContracts();
    } catch (err: any) {
      message.error(err.message || '删除失败');
    } finally {
      setLoading(false);
    }
  };

  // Batch operations
  const handleBatchTerminate = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      setLoading(true);
      await Promise.all(
        selectedRowKeys.map(id =>
          request(`/api/contracts/${id}`, {
            method: 'PUT',
            body: { status: 3 }
          })
        )
      );
      message.success(`已批量终止选中的 ${selectedRowKeys.length} 份合同`);
      setSelectedRowKeys([]);
      fetchContracts();
    } catch (err: any) {
      message.error('批量操作部分失败，请重试');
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
          request(`/api/contracts/${id}`, {
            method: 'DELETE'
          })
        )
      );
      message.success(`已批量删除选中的 ${selectedRowKeys.length} 份合同`);
      setSelectedRowKeys([]);
      fetchContracts();
    } catch (err: any) {
      message.error('批量删除部分失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: '合同编号', dataIndex: 'contractNo', key: 'contractNo', sorter: (a: any, b: any) => a.contractNo.localeCompare(b.contractNo) },
    { title: '合同名称', dataIndex: 'title', key: 'title', fontWeight: 'bold' },
    { 
      title: '签约主体 (甲/乙)', 
      key: 'parties',
      render: (_: any, record: any) => `${record.partyA || '-'} / ${record.partyB || '-'}`
    },
    { 
      title: '合同金额', 
      dataIndex: 'amount', 
      key: 'amount',
      sorter: (a: any, b: any) => a.amount - b.amount,
      render: (amount: number) => `¥${(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
    },
    { 
      title: '合同类别', 
      dataIndex: 'type', 
      key: 'type',
      sorter: (a: any, b: any) => a.type - b.type,
      render: (t: number) => <Tag color="blue">{typeLabels[t] || '未知'}</Tag> 
    },
    { 
      title: '生效日期', 
      dataIndex: 'startDate', 
      key: 'startDate',
      sorter: (a: any, b: any) => dayjs(a.startDate).unix() - dayjs(b.startDate).unix(),
      render: (date: any) => date ? dayjs(date).format('YYYY-MM-DD') : '-'
    },
    { 
      title: '到期日期', 
      dataIndex: 'endDate', 
      key: 'endDate',
      sorter: (a: any, b: any) => dayjs(a.endDate).unix() - dayjs(b.endDate).unix(),
      render: (date: any) => date ? dayjs(date).format('YYYY-MM-DD') : '-'
    },
    { 
      title: '合同状态', 
      dataIndex: 'status', 
      key: 'status',
      sorter: (a: any, b: any) => a.status - b.status,
      render: (status: number) => {
        return <Tag color={statusColors[status] || 'default'}>{statusLabels[status] || '草稿'}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" icon={<EyeOutlined />} onClick={() => { setPreviewContract(record); setIsPreviewOpen(true); }} style={{ padding: 0 }}>查看</Button>
          {record.status !== 3 && (
            <Popconfirm title="确定要提前终止履行该合同吗？" onConfirm={() => handleTerminate(record.id)} okText="确定" cancelText="取消">
              <Button type="link" danger style={{ padding: 0 }}>终止</Button>
            </Popconfirm>
          )}
          <Popconfirm title="确定要删除该合同记录吗？" onConfirm={() => handleDelete(record.id)} okText="确定" cancelText="取消">
            <Button type="link" danger icon={<DeleteOutlined />} style={{ padding: 0 }}>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  // Online Contract HTML Printer
  const handlePrint = () => {
    if (!previewContract) return;
    const printContent = document.getElementById('contract-preview-document');
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      message.error('无法打开打印窗口，请允许浏览器弹出窗口权限');
      return;
    }

    printWindow.document.write('<html><head><title>合同在线打印查阅</title>');
    printWindow.document.write('<style>');
    printWindow.document.write(`
      body {
        font-family: "PingFang SC", "Microsoft YaHei", SimSun, "宋体", sans-serif;
        padding: 40px 60px;
        color: #1f2937;
        line-height: 1.8;
        background: #fff;
      }
      h1 {
        text-align: center;
        font-size: 24px;
        font-weight: bold;
        margin-bottom: 30px;
        letter-spacing: 2px;
        color: #111827;
      }
      .section-title {
        font-weight: bold;
        font-size: 16px;
        margin-top: 24px;
        margin-bottom: 12px;
        color: #111827;
      }
      p {
        margin: 10px 0;
        text-align: justify;
      }
      .indent-p {
        text-indent: 2em;
      }
      table {
        width: 100%;
        margin-top: 50px;
        border-collapse: collapse;
      }
      td {
        width: 50%;
        vertical-align: top;
        padding-bottom: 40px;
        font-size: 14px;
        position: relative;
      }
      .stamp-container {
        width: 96px;
        height: 96px;
        border-radius: 50%;
        border: 2.5px solid rgba(255, 77, 79, 0.85);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: rgba(255, 77, 79, 0.85);
        font-weight: bold;
        font-size: 9px;
        position: absolute;
        opacity: 0.85;
        transform: rotate(-12deg);
        box-shadow: 0 0 2px rgba(255, 77, 79, 0.2);
        background: rgba(255, 255, 255, 0.05);
      }
    `);
    printWindow.document.write('</style></head><body>');
    printWindow.document.write(printContent.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 300);
  };

  // Render Premium Contract Templates based on categories
  const getContractContent = () => {
    if (!previewContract) return null;
    const { contractNo, partyA, partyB, amount, startDate, endDate, type } = previewContract;
    
    const formattedAmount = (amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });
    const amountInChinese = getAmountInChinese(amount || 0);
    const formattedStartDate = startDate ? dayjs(startDate).format('YYYY年MM月DD日') : '-';
    const formattedEndDate = endDate ? dayjs(endDate).format('YYYY年MM月DD日') : '-';

    switch (type) {
      case 0: // 采购合同
        return (
          <div>
            <h1>货 物 采 购 合 同</h1>
            <div style={{ marginBottom: 24, fontSize: 14, borderBottom: '1px solid #e5e7eb', paddingBottom: 12 }}>
              <p style={{ margin: '4px 0' }}><strong>合同编号：</strong>{contractNo}</p>
              <p style={{ margin: '4px 0' }}><strong>甲方（采购方）：</strong>{partyA}</p>
              <p style={{ margin: '4px 0' }}><strong>乙方（供货方）：</strong>{partyB}</p>
            </div>
            <p className="indent-p" style={{ textIndent: '2em' }}>本合同由甲、乙双方根据《中华人民共和国民法典》等法律法规，本着平等自愿、诚实信用的原则，就甲方因业务需要向乙方采购货物事宜，经友好协商达成如下协议：</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第一条 采购标的与合同总价</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 甲方购买乙方指定产品，本合同项下的交易总金额为人民币（大写）：<strong>{amountInChinese}</strong>（小写：<strong>¥{formattedAmount} 元</strong>）。</p>
            <p className="indent-p" style={{ textIndent: '2em' }}>2. 上述总价已包含货物制造、包装、运输、税费及售后服务等全部费用，乙方不得以任何理由要求追加费用。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第二条 交付与验收</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 乙方应于 <strong>{formattedStartDate}</strong> 前将全部货物运送至甲方指定地点。</p>
            <p className="indent-p" style={{ textIndent: '2em' }}>2. 甲方在收到货物后 5 个工作日内进行外观及质量验收。验收合格后，双方签署验收单。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第三条 付款及结算方式</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 验收合格且收到乙方开具的等额增值税专用发票后，甲方应于 <strong>{formattedEndDate}</strong> 前将合同款项一次性电汇至乙方指定账户。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第四条 违约责任</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 乙方逾期交货的，每逾期一日，应按合同总金额的 0.5% 向甲方支付违约金。</p>
            <p className="indent-p" style={{ textIndent: '2em' }}>2. 任何一方无故单方面终止合同的，应向守约方支付合同总额 20% 的违约金。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第五条 争议解决</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 本合同在履行过程中发生的争议，由双方友好协商解决；协商不成的，任何一方均可向甲方所在地人民法院提起诉讼。</p>
          </div>
        );
      case 1: // 销售合同
        return (
          <div>
            <h1>产 品 销 售 合 同</h1>
            <div style={{ marginBottom: 24, fontSize: 14, borderBottom: '1px solid #e5e7eb', paddingBottom: 12 }}>
              <p style={{ margin: '4px 0' }}><strong>合同编号：</strong>{contractNo}</p>
              <p style={{ margin: '4px 0' }}><strong>甲方（卖方）：</strong>{partyA}</p>
              <p style={{ margin: '4px 0' }}><strong>乙方（买方）：</strong>{partyB}</p>
            </div>
            <p className="indent-p" style={{ textIndent: '2em' }}>双方经友好协商，就甲方向乙方销售相关产品事宜，特订立本合同，以昭信守：</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第一条 销售产品及款项</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 甲方向乙方出售指定产品系列，合同总价款为人民币（大写）：<strong>{amountInChinese}</strong>（小写：<strong>¥{formattedAmount} 元</strong>）。</p>
            <p className="indent-p" style={{ textIndent: '2em' }}>2. 产品规格、型号及单价由双方附件确认，本总金额为本次交易的最终结算价。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第二条 货款结算</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 乙方应按约定账期，最晚于 <strong>{formattedEndDate}</strong> 前向甲方支付全部销售价款。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第三条 所有权与风险</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 在乙方付清全部合同货款前，合同项下所有产品的所有权仍归甲方所有。产品损毁、灭失的风险自交付之日起由乙方承担。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第四条 质量保证及售后</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 甲方保证所售产品符合国家标准或行业标准，质保期为自交付之日起 12 个月。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第五条 违约责任</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 乙方逾期付款的，每逾期一日，应向甲方支付逾期金额 0.1% 的滞纳金。逾期超过30日的，甲方有权单方面解除本合同并收回所有已交付产品。</p>
          </div>
        );
      case 2: // 服务合同
        return (
          <div>
            <h1>企 业 技 术 服 务 合 同</h1>
            <div style={{ marginBottom: 24, fontSize: 14, borderBottom: '1px solid #e5e7eb', paddingBottom: 12 }}>
              <p style={{ margin: '4px 0' }}><strong>合同编号：</strong>{contractNo}</p>
              <p style={{ margin: '4px 0' }}><strong>甲方（委托方）：</strong>{partyA}</p>
              <p style={{ margin: '4px 0' }}><strong>乙方（服务方）：</strong>{partyB}</p>
            </div>
            <p className="indent-p" style={{ textIndent: '2em' }}>甲方委托乙方提供专业的技术开发与维护服务，双方经友好协商，达成如下技术服务合同条款：</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第一条 服务内容及费用</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 乙方为甲方提供企业信息化建设及系统运维等技术开发服务。</p>
            <p className="indent-p" style={{ textIndent: '2em' }}>2. 双方约定本项技术服务总费用为人民币（大写）：<strong>{amountInChinese}</strong>（小写：<strong>¥{formattedAmount} 元</strong>）。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第二条 服务期限</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 本合同服务期限自 <strong>{formattedStartDate}</strong> 起至 <strong>{formattedEndDate}</strong> 止。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第三条 成果归属</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 乙方在履行本合同过程中为甲方开发的所有软件代码、技术文档、设计图纸等知识产权，均归甲方独占所有。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第四条 保密条款</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 乙方对在服务期间知悉的甲方商业机密、源代码、用户数据等信息，承担终身保密义务，未经甲方书面许可不得向任何第三方披露。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第五条 违约责任</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 若乙方服务质量未达约定标准，甲方有权要求乙方限期整改；整改后仍不达标的，甲方有权解除合同并不予支付任何剩余服务费用。</p>
          </div>
        );
      case 3: // 劳动合同
        return (
          <div>
            <h1>劳 动 合 同 书</h1>
            <div style={{ marginBottom: 24, fontSize: 14, borderBottom: '1px solid #e5e7eb', paddingBottom: 12 }}>
              <p style={{ margin: '4px 0' }}><strong>合同编号：</strong>{contractNo}</p>
              <p style={{ margin: '4px 0' }}><strong>甲方（用人单位）：</strong>{partyA}</p>
              <p style={{ margin: '4px 0' }}><strong>乙方（劳动者）：</strong>{partyB}</p>
            </div>
            <p className="indent-p" style={{ textIndent: '2em' }}>依据《中华人民共和国劳动法》、《中华人民共和国劳动合同法》及有关法律、法规，甲乙双方在平等自愿、协商一致的基础上，签订本劳动合同，共同信守执行本合同所列条款：</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第一条 合同期限与岗位工作</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 本合同为有固定期限劳动合同，期限自 <strong>{formattedStartDate}</strong> 起至 <strong>{formattedEndDate}</strong> 止。</p>
            <p className="indent-p" style={{ textIndent: '2em' }}>2. 甲方聘用乙方从事指定专业岗位工作，乙方应认真履行岗位职责，遵守劳动纪律。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第二条 劳动报酬与薪酬总额</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 双方约定，乙方在本合同周期内的核定劳动报酬（含底薪、津贴及绩效年薪）总计为人民币（大写）：<strong>{amountInChinese}</strong>（小写：<strong>¥{formattedAmount} 元</strong>）。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第三条 社会保险及福利</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 甲方应依法为乙方缴纳基本养老保险、基本医疗保险、工伤保险、失业保险和生育保险，并依法代扣代缴乙方个人应承担的部分。</p>
            
            <div className="section-title" style={{ fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 8 }}>第四条 劳动纪律及合同解除</div>
            <p className="indent-p" style={{ textIndent: '2em' }}>1. 乙方应严格遵守国家法律法规及甲方制定的各项规章制度，安全生产，爱护公物。</p>
            <p className="indent-p" style={{ textIndent: '2em' }}>2. 乙方严重违反劳动纪律或规章制度的，甲方有权依法解除本合同，并不予支付任何经济补偿。</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ background: '#fff', padding: 24, borderRadius: 12, minHeight: 'calc(100vh - 104px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1f2937', margin: 0 }}>企业合同契约管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setIsModalOpen(true); }} style={{ background: '#4f46e5', border: 'none' }}>录入新合同</Button>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', background: '#f9fafb', padding: 16, borderRadius: 8, border: '1px solid #e5e7eb' }}>
        <Space wrap>
          <span>合同名称/编号:</span>
          <Input placeholder="输入合同名称搜索" value={searchKw} onChange={e => setSearchKw(e.target.value)} style={{ width: 180 }} />
          
          <span>合同类别:</span>
          <Select value={typeFilter} onChange={setTypeFilter} style={{ width: 120 }} placeholder="选择类别" allowClear>
            <Select.Option value="0">采购合同</Select.Option>
            <Select.Option value="1">销售合同</Select.Option>
            <Select.Option value="2">服务合同</Select.Option>
            <Select.Option value="3">劳动合同</Select.Option>
          </Select>

          <span>合同状态:</span>
          <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 120 }} placeholder="选择状态" allowClear>
            <Select.Option value="0">草稿</Select.Option>
            <Select.Option value="1">执行中</Select.Option>
            <Select.Option value="2">已到期</Select.Option>
            <Select.Option value="3">已终止</Select.Option>
          </Select>

          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ background: '#4f46e5', border: 'none' }}>搜索</Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
        </Space>
      </div>

      {/* Batch Operations Bar */}
      {selectedRowKeys.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: '#eef2ff', borderRadius: 8, marginBottom: 16 }}>
          <span style={{ color: '#4f46e5', fontWeight: 500 }}>已选择 {selectedRowKeys.length} 份合同</span>
          <Space>
            <Popconfirm title="确定要批量提前终止这些合同的履行吗？" onConfirm={handleBatchTerminate} okText="确定" cancelText="取消">
              <Button type="primary" danger size="small">批量终止履行</Button>
            </Popconfirm>
            <Popconfirm title="确定要批量删除这些合同吗？" onConfirm={handleBatchDelete} okText="确定" cancelText="取消">
              <Button type="primary" danger size="small" icon={<DeleteOutlined />}>批量删除</Button>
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
        dataSource={data} 
        rowKey="id" 
        pagination={{ pageSize: 5 }}
        loading={loading}
      />

      {/* Upload/Add Contract Modal */}
      <Modal
        title="录入新签约合同"
        open={isModalOpen}
        onOk={handleCreate}
        onCancel={() => setIsModalOpen(false)}
        okText="保存录入"
        cancelText="取消"
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" name="contractForm" style={{ marginTop: 16 }}>
          <Form.Item name="title" label="合同名称" rules={[{ required: true, message: '请输入合同名称！' }]}>
            <Input placeholder="例如：云服务采购框架协议 或 劳动合同-张三" />
          </Form.Item>
          <Form.Item name="partyA" label="甲方" rules={[{ required: true, message: '请输入甲方名称！' }]}>
            <Input placeholder="甲方公司名或负责人" />
          </Form.Item>
          <Form.Item name="partyB" label="乙方" rules={[{ required: true, message: '请输入乙方名称！' }]}>
            <Input placeholder="乙方公司名或负责人" />
          </Form.Item>
          <Form.Item name="amount" label="合同金额 (元)" rules={[{ required: true, message: '请输入金额！' }]}>
            <InputNumber style={{ width: '100%' }} placeholder="输入合同总金额" min={0} precision={2} />
          </Form.Item>
          <Form.Item name="type" label="合同类别" rules={[{ required: true, message: '请选择合同类别！' }]}>
            <Select placeholder="选择类别">
              <Select.Option value="0">采购合同</Select.Option>
              <Select.Option value="1">销售合同</Select.Option>
              <Select.Option value="2">服务合同</Select.Option>
              <Select.Option value="3">劳动合同</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="signDate" label="签署日期" rules={[{ required: true, message: '请选择签署日期！' }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="range" label="合同起止时间" rules={[{ required: true, message: '请选择合同有效周期！' }]}>
            <DatePicker.RangePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Online Contract PDF Preview Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '95%' }}>
            <span style={{ fontSize: 16, fontWeight: 600 }}>📄 合同在线预览与查阅系统</span>
            <Button 
              type="primary" 
              icon={<PrinterOutlined />} 
              onClick={handlePrint}
              style={{ background: '#10b981', border: 'none' }}
            >
              打印此合同
            </Button>
          </div>
        }
        open={isPreviewOpen}
        onCancel={() => { setIsPreviewOpen(false); setPreviewContract(null); }}
        footer={[
          <Button key="close" type="primary" onClick={() => { setIsPreviewOpen(false); setPreviewContract(null); }} style={{ background: '#4f46e5', border: 'none' }}>
            完成阅读
          </Button>
        ]}
        width={800}
        bodyStyle={{ maxHeight: '70vh', overflowY: 'auto', padding: '16px 24px' }}
      >
        {previewContract && (
          <div 
            id="contract-preview-document"
            style={{
              background: '#fff',
              border: '1px solid #e5e7eb',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
              padding: '40px 48px',
              borderRadius: 8,
              fontFamily: 'PingFang SC, Lantinghei SC, Microsoft YaHei, HanHei SC, sans-serif',
              color: '#1f2937',
              lineHeight: 1.8,
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {getContractContent()}
            
            {/* Signature Area */}
            <table style={{ width: '100%', marginTop: 50, borderCollapse: 'collapse' }}>
              <tbody>
                <tr>
                  <td style={{ width: '50%', verticalAlign: 'top', position: 'relative', paddingBottom: 40, border: 'none' }}>
                    <p style={{ fontWeight: 'bold', margin: '6px 0' }}>甲方（盖章）：{previewContract.partyA}</p>
                    <p style={{ margin: '6px 0' }}>授权代表（签字）：_______________</p>
                    <p style={{ margin: '6px 0' }}>签署日期：{previewContract.signDate ? dayjs(previewContract.signDate).format('YYYY年MM月DD日') : dayjs().format('YYYY年MM月DD日')}</p>
                    {/* Official Stamp overlay! */}
                    <div style={{ position: 'absolute', left: 110, top: 0 }}>
                      <OfficialStamp text="甲方企业合同专用章" />
                    </div>
                  </td>
                  <td style={{ width: '50%', verticalAlign: 'top', position: 'relative', paddingBottom: 40, border: 'none' }}>
                    <p style={{ fontWeight: 'bold', margin: '6px 0' }}>乙方（盖章）：{previewContract.partyB}</p>
                    <p style={{ margin: '6px 0' }}>授权代表（签字）：_______________</p>
                    <p style={{ margin: '6px 0' }}>签署日期：{previewContract.signDate ? dayjs(previewContract.signDate).format('YYYY年MM月DD日') : dayjs().format('YYYY年MM月DD日')}</p>
                    {/* Official Stamp overlay! */}
                    <div style={{ position: 'absolute', left: 110, top: 0 }}>
                      <OfficialStamp text="乙方企业合同专用章" />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
}
