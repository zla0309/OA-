import { useState } from 'react';

const projectData = [
  {id:'P-101', name:'智能OA系统开发', manager:'陈经理', depts:'技术部', progress:65, startDate:'2026-04-01', endDate:'2026-07-30', status:'进行中'},
  {id:'P-102', name:'公司官网2.0改版', manager:'周总监', depts:'市场部、技术部', progress:90, startDate:'2026-03-15', endDate:'2026-05-20', status:'进行中'},
  {id:'P-103', name:'第一季度营销活动', manager:'吴经理', depts:'销售部', progress:100, startDate:'2026-01-01', endDate:'2026-03-31', status:'已结项'},
];

export default function Project() {
  return (
    <div className="table-page">
      <div className="tp-header">
        <div className="tp-title">项目管理</div>
        <div className="tp-actions">
          <button className="btn btn-primary">+ 创建项目</button>
        </div>
      </div>

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>项目编号</th>
              <th>项目名称</th>
              <th>负责人</th>
              <th>参与部门</th>
              <th style={{ width: '200px' }}>当前进度</th>
              <th>开始日期</th>
              <th>截止日期</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {projectData.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td style={{ fontWeight: 500 }}>{p.name}</td>
                <td>{p.manager}</td>
                <td>{p.depts}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ flex: 1, height: '8px', background: '#e5e7eb', borderRadius: '4px' }}>
                      <div style={{ width: `${p.progress}%`, height: '100%', background: p.progress === 100 ? '#10b981' : '#4f46e5', borderRadius: '4px' }}></div>
                    </div>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>{p.progress}%</span>
                  </div>
                </td>
                <td>{p.startDate}</td>
                <td>{p.endDate}</td>
                <td>
                  <span className={`status-tag ${p.status === '进行中' ? 'tag-approved' : 'tag-active'}`}>
                    {p.status}
                  </span>
                </td>
                <td>
                  <span className="action-link">进入项目</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
