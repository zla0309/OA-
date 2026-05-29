# 智能OA办公系统 - 数据库ER图

## 1. 概览

| 属性 | 值 |
|------|-----|
| 数据库名称 | smart_oa |
| 数据库类型 | MySQL 8.0 |
| 字符集 | utf8mb4 |
| 表数量 | 31张（含关联表和系统配置表） |
| 生成时间 | 2026-05-20 |
| 最后更新 | 2026-06-25 |

### 模块划分

| 模块名称 | 表数量 | 说明 |
|---------|-------|------|
| 系统管理模块 | 10张 | 用户、角色、权限、部门、职位等基础系统表 |
| 办公管理模块 | 9张 | 考勤、审批流程、项目任务、会议日程、打卡定位等 |
| 人事管理模块 | 1张 | 员工合同管理 |
| 业务管理模块 | 3张 | 薪资、资产管理 |
| 沟通协作模块 | 6张 | 公告、文档、工作交接、即时聊天、反馈、FAQ等 |
| 系统支撑模块 | 2张 | 系统配置、常见问题 |

---

## 2. 完整ER图

```mermaid
erDiagram
    %% ==================== 系统管理模块 ====================
    
    sys_department ||--o{ sys_department : "parent"
    sys_department ||--o{ sys_user : "dept"
    sys_department {
        bigint id PK "主键ID"
        varchar(50) dept_code UK "部门编码"
        varchar(100) dept_name "部门名称"
        bigint parent_id FK "父部门ID"
        int level "部门层级"
        bigint leader_id "部门负责人ID"
        int sort "排序号"
        tinyint status "状态: 0禁用 1正常"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_position ||--o{ sys_user : "position"
    sys_position {
        bigint id PK "主键ID"
        varchar(50) pos_code UK "职位编码"
        varchar(100) pos_name "职位名称"
        int level "职级"
        int sort "排序号"
        tinyint status "状态: 0禁用 1正常"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_role ||--o{ sys_user_role : "role"
    sys_role ||--o{ sys_role_permission : "role"
    sys_role {
        bigint id PK "主键ID"
        varchar(50) role_code UK "角色编码"
        varchar(100) role_name "角色名称"
        varchar(500) description "角色描述"
        tinyint status "状态: 0禁用 1正常"
        int sort "排序号"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_permission ||--o{ sys_role_permission : "permission"
    sys_permission {
        bigint id PK "主键ID"
        bigint parent_id "父权限ID"
        varchar(100) permission_code UK "权限编码"
        varchar(100) permission_name "权限名称"
        enum permission_type "权限类型: menu/button/api"
        varchar(255) route_path "路由路径"
        varchar(255) component_path "组件路径"
        varchar(100) icon "图标"
        int sort "排序号"
        tinyint status "状态: 0禁用 1正常"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user ||--o{ sys_user_role : "user"
    sys_user ||--o{ oa_attendance : "user"
    sys_user ||--o{ oa_approval : "applicant"
    sys_user ||--o{ oa_project : "manager"
    sys_user ||--o{ oa_task : "assignee"
    sys_user ||--o{ oa_task : "creator"
    sys_user ||--o{ oa_meeting : "organizer"
    sys_user ||--o{ oa_schedule : "user"
    sys_user ||--o{ hr_employee_contract : "user"
    sys_user ||--o{ oa_salary : "user"
    sys_user ||--o{ oa_asset : "user"
    sys_user ||--o{ oa_asset_record : "user"
    sys_user ||--o{ oa_announcement_read : "user"
    sys_user ||--o{ oa_handover : "initiator"
    sys_user ||--o{ oa_handover : "receiver"
    sys_user ||--o{ oa_document : "uploader"
    sys_user ||--o{ sys_operation_log : "user"
    sys_user ||--o{ sys_message : "sender"
    sys_user ||--o{ sys_message : "receiver"
    sys_user ||--o{ chat_message : "sender"
    sys_user ||--o{ chat_message : "receiver"
    sys_user ||--o{ feedback : "user"
    sys_user ||--o{ feedback : "handler"
    sys_user ||--o{ sys_user_config : "user"
    sys_user ||--o{ att_location : "user"
    sys_user {
        bigint id PK "主键ID"
        varchar(50) emp_no UK "员工工号"
        varchar(100) username UK "登录账号"
        varchar(255) password "登录密码"
        varchar(100) real_name "真实姓名"
        varchar(100) nickname "昵称"
        tinyint gender "性别: 0女 1男"
        varchar(20) mobile "手机号"
        varchar(100) email "邮箱"
        varchar(500) avatar "头像URL"
        bigint dept_id FK "所属部门"
        bigint position_id FK "职位ID"
        tinyint status "状态: 0禁用 1正常"
        tinyint security_score "账号安全评分(0-100)"
        date entry_date "入职日期"
        date contract_expire "合同到期日"
        date probation_end "试用期结束日"
        datetime last_login_time "最后登录时间"
        varchar(50) last_login_ip "最后登录IP"
        int login_fail_count "登录失败次数"
        datetime lock_time "锁定时间"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user_role {
        bigint id PK "主键ID"
        bigint user_id FK "用户ID"
        bigint role_id FK "角色ID"
        datetime create_time "创建时间"
    }
    
    sys_role_permission {
        bigint id PK "主键ID"
        bigint role_id FK "角色ID"
        bigint permission_id FK "权限ID"
        datetime create_time "创建时间"
    }
    
    sys_config {
        bigint id PK "主键ID"
        varchar(100) config_key UK "配置键"
        text config_value "配置值"
        varchar(50) config_type "配置类型"
        varchar(255) description "配置描述"
        varchar(100) group_name "配置分组"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
    
    sys_operation_log {
        bigint id PK "主键ID"
        bigint user_id "操作用户ID"
        varchar(100) username "用户名"
        varchar(100) real_name "真实姓名"
        varchar(100) module "操作模块"
        varchar(100) operation "操作类型"
        varchar(100) method "请求方法"
        varchar(500) request_url "请求URL"
        text request_params "请求参数"
        varchar(50) request_ip "请求IP"
        varchar(255) ip_location "IP归属地"
        tinyint status "操作状态: 0失败 1成功"
        text error_msg "错误信息"
        int execute_time "执行时长(ms)"
        datetime create_time "操作时间"
    }
    
    sys_message {
        bigint id PK "主键ID"
        bigint sender_id "发送者ID"
        bigint receiver_id "接收者ID"
        enum type "消息类型: approval/notice/system"
        varchar(200) title "消息标题"
        text content "消息内容"
        bigint related_id "关联ID"
        varchar(50) related_type "关联类型"
        tinyint is_read "已读标记: 0未读 1已读"
        datetime read_time "阅读时间"
        datetime create_time "创建时间"
    }
    
    %% ==================== 办公管理模块 ====================
    
    oa_attendance {
        bigint id PK "主键ID"
        bigint user_id FK "用户ID"
        date attend_date "考勤日期"
        datetime clock_in_time "上班打卡时间"
        datetime clock_out_time "下班打卡时间"
        decimal(4,2) work_hours "工作时长"
        varchar(255) clock_in_location "上班打卡地点"
        varchar(255) clock_out_location "下班打卡地点"
        decimal(10,7) clock_in_latitude "上班打卡纬度"
        decimal(10,7) clock_in_longitude "上班打卡经度"
        decimal(10,7) clock_out_latitude "下班打卡纬度"
        decimal(10,7) clock_out_longitude "下班打卡经度"
        varchar(100) clock_in_device "上班打卡设备"
        varchar(100) clock_out_device "下班打卡设备"
        enum status "状态: normal/late/early/late_early/absent/leave"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
    
    oa_process_template ||--o{ oa_approval : "template"
    oa_process_template {
        bigint id PK "主键ID"
        varchar(50) template_code UK "模板编码"
        varchar(200) template_name "模板名称"
        varchar(50) type "流程类型"
        varchar(50) scope "使用范围"
        text dept_ids "适用部门ID列表"
        json nodes "流程节点配置"
        json form_fields "表单字段配置"
        tinyint status "状态: 0禁用 1正常"
        int sort "排序号"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    oa_approval ||--o{ oa_approval_flow : "approval"
    oa_approval {
        bigint id PK "主键ID"
        varchar(50) approval_no UK "审批单号"
        varchar(50) type "审批类型"
        varchar(200) title "审批标题"
        bigint applicant_id FK "申请人ID"
        bigint dept_id "所属部门"
        json content "审批内容"
        bigint template_id FK "关联模板ID"
        int current_node "当前节点"
        bigint current_approver_id "当前审批人ID"
        enum status "状态: pending/approved/rejected/cancelled"
        text reject_reason "驳回原因"
        text cancel_reason "取消原因"
        datetime approved_time "审批完成时间"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
    
    oa_approval_flow {
        bigint id PK "主键ID"
        bigint approval_id FK "审批ID"
        varchar(100) node_name "节点名称"
        int node_order "节点顺序"
        bigint approver_id "审批人ID"
        varchar(100) approver_name "审批人姓名"
        varchar(50) approver_type "审批人类型"
        bigint role_id "审批角色ID"
        varchar(50) status "处理状态"
        text opinion "审批意见"
        datetime handle_time "处理时间"
        datetime create_time "创建时间"
    }
    
    oa_project ||--o{ oa_task : "project"
    oa_project {
        bigint id PK "主键ID"
        varchar(50) project_no UK "项目编号"
        varchar(200) project_name "项目名称"
        text description "项目描述"
        bigint manager_id FK "项目经理ID"
        date start_date "开始日期"
        date end_date "结束日期"
        int progress "项目进度(%)"
        varchar(50) status "项目状态"
        varchar(50) priority "优先级"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    oa_task {
        bigint id PK "主键ID"
        varchar(50) task_no UK "任务编号"
        varchar(200) title "任务标题"
        text description "任务描述"
        bigint project_id FK "所属项目ID"
        bigint assignee_id FK "负责人ID"
        bigint creator_id FK "创建人ID"
        varchar(50) priority "优先级"
        date due_date "截止日期"
        int progress "完成进度(%)"
        enum status "状态: pending/in_progress/completed/overdue"
        datetime completed_time "完成时间"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    oa_meeting {
        bigint id PK "主键ID"
        varchar(50) meeting_no UK "会议编号"
        varchar(200) title "会议主题"
        bigint organizer_id FK "组织人ID"
        bigint room_id "会议室ID"
        varchar(100) room_name "会议室名称"
        datetime start_time "开始时间"
        datetime end_time "结束时间"
        json attendees "参会人员"
        varchar(50) status "会议状态"
        text minutes "会议纪要"
        varchar(500) cancel_reason "取消原因"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    oa_schedule {
        bigint id PK "主键ID"
        varchar(200) title "日程标题"
        text description "日程描述"
        bigint user_id FK "用户ID"
        datetime start_time "开始时间"
        datetime end_time "结束时间"
        varchar(255) location "日程地点"
        enum type "类型: personal/team/meeting"
        json attendees "参与人员"
        int remind_minutes "提前提醒分钟数"
        tinyint reminded "已提醒标记"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    %% ==================== 人事管理模块 ====================
    
    hr_employee_contract {
        bigint id PK "主键ID"
        bigint user_id FK "员工ID"
        varchar(50) contract_no UK "合同编号"
        enum contract_type "合同类型: labor/intern/outsource"
        date start_date "合同开始日期"
        date end_date "合同结束日期"
        int probation_months "试用期月数"
        date probation_end_date "试用期结束日"
        decimal(10,2) salary "薪资"
        enum status "状态: active/expired/terminated"
        date sign_date "签订日期"
        date terminate_date "终止日期"
        varchar(500) terminate_reason "终止原因"
        varchar(500) attachment_url "合同附件URL"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
    
    %% ==================== 业务管理模块 ====================
    
    oa_salary {
        bigint id PK "主键ID"
        bigint user_id FK "用户ID"
        varchar(7) month "薪资月份: YYYY-MM"
        decimal(10,2) base_salary "基本工资"
        decimal(10,2) position_allowance "岗位津贴"
        decimal(10,2) performance_bonus "绩效奖金"
        decimal(10,2) meal_allowance "餐补"
        decimal(10,2) transport_allowance "交通补贴"
        decimal(10,2) housing_allowance "住房补贴"
        decimal(10,2) overtime_pay "加班费"
        decimal(10,2) other_income "其他收入"
        decimal(10,2) social_security "社保"
        decimal(10,2) housing_fund "公积金"
        decimal(10,2) insurance "五险一金扣除"
        decimal(10,2) tax "个税"
        decimal(10,2) income_tax "个人所得税"
        decimal(10,2) other_deduction "其他扣款"
        decimal(10,2) net_salary "实发工资"
        enum status "状态: draft/paid"
        datetime paid_time "发放时间"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
    
    oa_asset ||--o{ oa_asset_record : "asset"
    oa_asset {
        bigint id PK "主键ID"
        varchar(50) asset_no UK "资产编号"
        varchar(200) asset_name "资产名称"
        enum category "资产类别: computer/phone/device/furniture/other"
        varchar(100) brand "品牌"
        varchar(100) model "型号"
        varchar(255) specification "规格参数"
        bigint user_id FK "使用人ID"
        date purchase_date "购买日期"
        decimal(10,2) original_value "原值"
        decimal(10,2) current_value "当前价值"
        decimal(5,2) depreciation_rate "折旧率(%)"
        enum status "状态: idle/in_use/maintenance/scrapped"
        varchar(255) location "存放位置"
        varchar(100) sn_code "序列号"
        date warranty_end_date "保修截止日"
        varchar(500) image_url "资产图片"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    oa_asset_record {
        bigint id PK "主键ID"
        bigint asset_id FK "资产ID"
        bigint user_id FK "操作人ID"
        enum type "操作类型: borrow/return/transfer/repair"
        datetime borrow_date "借出日期"
        datetime return_date "归还日期"
        datetime expected_return_date "预计归还日期"
        enum status "状态: active/completed/cancelled"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
    
    %% ==================== 沟通协作模块 ====================
    
    oa_announcement ||--o{ oa_announcement_read : "announcement"
    oa_announcement {
        bigint id PK "主键ID"
        varchar(200) title "公告标题"
        enum type "公告类型: announce/notice/policy"
        varchar(50) scope "可见范围: all/dept"
        text dept_ids "可见部门ID列表"
        bigint publisher_id "发布人ID"
        longtext content "公告内容(HTML)"
        varchar(500) attachments "附件URL列表"
        int view_count "浏览次数"
        enum status "状态: draft/published/withdrawn"
        datetime publish_time "发布时间"
        datetime withdraw_time "撤回时间"
        tinyint top "置顶标记"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    oa_announcement_read {
        bigint id PK "主键ID"
        bigint announcement_id FK "公告ID"
        bigint user_id FK "用户ID"
        datetime read_time "阅读时间"
    }
    
    oa_handover {
        bigint id PK "主键ID"
        varchar(50) handover_no UK "交接单号"
        varchar(200) title "交接标题"
        bigint initiator_id FK "发起人ID"
        bigint receiver_id FK "接收人ID"
        text content "交接内容"
        varchar(500) attachments "附件"
        int progress "完成进度(%)"
        varchar(50) status "交接状态"
        datetime confirm_time "确认时间"
        datetime complete_time "完成时间"
        varchar(500) cancel_reason "取消原因"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    oa_document {
        bigint id PK "主键ID"
        varchar(200) doc_name "文档名称"
        enum doc_type "文档类型: word/excel/pdf/ppt/image/other"
        bigint file_size "文件大小(字节)"
        varchar(500) file_url "文件URL"
        bigint folder_id "所属文件夹ID"
        bigint uploader_id FK "上传人ID"
        varchar(50) scope "可见范围: personal/dept/public"
        text dept_ids "可见部门ID列表"
        int download_count "下载次数"
        int view_count "浏览次数"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    %% ==================== 沟通协作扩展模块 ====================
    
    chat_message {
        bigint id PK "主键ID"
        bigint sender_id FK "发送人ID"
        bigint receiver_id FK "接收人ID"
        varchar(1000) content "消息内容"
        tinyint type "消息类型: 0文本 1图片 2文件"
        tinyint is_read "已读: 0未读 1已读"
        datetime created_at "创建时间"
        tinyint is_deleted "删除标记"
    }
    
    feedback {
        bigint id PK "主键ID"
        bigint user_id FK "反馈人ID"
        varchar(20) category "类型标签: 功能异常/体验问题/建议/其他"
        text content "反馈内容"
        varchar(50) contact "联系方式(可选)"
        tinyint status "状态: 0待处理 1处理中 2已解决 3已关闭"
        text reply "回复内容"
        bigint handler_id FK "处理人ID"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user_config {
        bigint id PK "主键ID"
        varchar(50) config_key "配置键"
        varchar(200) config_value "配置值"
        varchar(30) config_group "配置分组: notification/security/display"
        varchar(100) description "配置说明"
        bigint user_id "用户ID: 0为全局配置"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }
    
    faq {
        bigint id PK "主键ID"
        varchar(200) question "问题"
        text answer "回答"
        int sort_order "排序序号"
        tinyint status "状态: 0禁用 1启用"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }
    
    att_location {
        bigint id PK "主键ID"
        bigint user_id FK "用户ID"
        date date "打卡日期"
        decimal(10,6) clock_in_lat "上班打卡纬度"
        decimal(10,6) clock_in_lng "上班打卡经度"
        varchar(200) clock_in_addr "上班打卡地址"
        decimal(10,6) clock_out_lat "下班打卡纬度"
        decimal(10,6) clock_out_lng "下班打卡经度"
        varchar(200) clock_out_addr "下班打卡地址"
        datetime created_at "创建时间"
    }
```

---

## 3. 关系定义

### 3.1 一对多关系(1:N)

| 父表 | 子表 | 关系说明 |
|------|------|---------|
| sys_department | sys_department | 部门自关联(父部门) |
| sys_department | sys_user | 部门与用户 |
| sys_position | sys_user | 职位与用户 |
| sys_role | sys_user_role | 角色与用户角色关联 |
| sys_role | sys_role_permission | 角色与角色权限关联 |
| sys_permission | sys_role_permission | 权限与角色权限关联 |
| sys_user | sys_user_role | 用户与用户角色关联 |
| sys_user | oa_attendance | 用户与考勤记录 |
| sys_user | oa_approval | 申请人与审批申请 |
| sys_user | oa_project | 项目经理与项目 |
| sys_user | oa_task | 任务负责人与任务 |
| sys_user | oa_task | 任务创建者与任务 |
| sys_user | oa_meeting | 会议组织者与会议 |
| sys_user | oa_schedule | 用户与日程 |
| sys_user | hr_employee_contract | 员工与合同 |
| sys_user | oa_salary | 员工与薪资 |
| sys_user | oa_asset | 资产使用人与资产 |
| sys_user | oa_announcement_read | 用户与公告阅读记录 |
| sys_user | oa_handover | 交接发起人与交接 |
| sys_user | oa_handover | 交接接收人与交接 |
| sys_user | oa_document | 上传人与文档 |
| sys_user | chat_message | 消息发送人与聊天消息 |
| sys_user | chat_message | 消息接收人与聊天消息 |
| sys_user | feedback | 反馈人与问题反馈 |
| sys_user | feedback | 处理人与问题反馈 |
| sys_user | sys_user_config | 用户与个人配置 |
| sys_user | att_location | 用户与打卡定位 |
| oa_process_template | oa_approval | 流程模板与审批申请 |
| oa_project | oa_task | 项目与任务 |
| oa_asset | oa_asset_record | 资产与领用记录 |
| oa_announcement | oa_announcement_read | 公告与阅读记录 |

### 3.2 Mermaid关系语法汇总

```mermaid
erDiagram
    %% 自关联
    sys_department ||--o{ sys_department : "parent"
    
    %% 部门-用户
    sys_department ||--o{ sys_user : "dept"
    sys_position ||--o{ sys_user : "position"
    
    %% 角色权限体系
    sys_role ||--o{ sys_user_role : "role"
    sys_role ||--o{ sys_role_permission : "role"
    sys_permission ||--o{ sys_role_permission : "permission"
    sys_user ||--o{ sys_user_role : "user"
    
    %% 审批流程
    oa_process_template ||--o{ oa_approval : "template"
    oa_approval ||--o{ oa_approval_flow : "approval"
    
    %% 项目任务
    oa_project ||--o{ oa_task : "project"
    
    %% 资产记录
    oa_asset ||--o{ oa_asset_record : "asset"
    
    %% 公告阅读
    oa_announcement ||--o{ oa_announcement_read : "announcement"
    
    %% 用户相关业务
    sys_user ||--o{ oa_attendance : "user"
    sys_user ||--o{ oa_approval : "applicant"
    sys_user ||--o{ oa_project : "manager"
    sys_user ||--o{ oa_task : "assignee"
    sys_user ||--o{ oa_task : "creator"
    sys_user ||--o{ oa_meeting : "organizer"
    sys_user ||--o{ oa_schedule : "user"
    sys_user ||--o{ hr_employee_contract : "user"
    sys_user ||--o{ oa_salary : "user"
    sys_user ||--o{ oa_asset : "user"
    sys_user ||--o{ oa_asset_record : "user"
    sys_user ||--o{ oa_announcement_read : "user"
    sys_user ||--o{ oa_handover : "initiator"
    sys_user ||--o{ oa_handover : "receiver"
    sys_user ||--o{ oa_document : "uploader"
    sys_user ||--o{ sys_operation_log : "user"
    sys_user ||--o{ sys_message : "sender"
    sys_user ||--o{ sys_message : "receiver"
    sys_user ||--o{ chat_message : "sender"
    sys_user ||--o{ chat_message : "receiver"
    sys_user ||--o{ feedback : "user"
    sys_user ||--o{ feedback : "handler"
    sys_user ||--o{ sys_user_config : "user"
    sys_user ||--o{ att_location : "user"
```

---

## 4. 模块分图

### 4.1 系统管理模块 ER图

```mermaid
erDiagram
    sys_department ||--o{ sys_department : "parent"
    sys_department ||--o{ sys_user : "dept"
    
    sys_department {
        bigint id PK "主键ID"
        varchar(50) dept_code UK "部门编码"
        varchar(100) dept_name "部门名称"
        bigint parent_id FK "父部门ID"
        int level "部门层级"
        bigint leader_id "部门负责人ID"
        int sort "排序号"
        tinyint status "状态: 0禁用 1正常"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_position ||--o{ sys_user : "position"
    
    sys_position {
        bigint id PK "主键ID"
        varchar(50) pos_code UK "职位编码"
        varchar(100) pos_name "职位名称"
        int level "职级"
        int sort "排序号"
        tinyint status "状态: 0禁用 1正常"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_role ||--o{ sys_user_role : "role"
    sys_role ||--o{ sys_role_permission : "role"
    
    sys_role {
        bigint id PK "主键ID"
        varchar(50) role_code UK "角色编码"
        varchar(100) role_name "角色名称"
        varchar(500) description "角色描述"
        tinyint status "状态: 0禁用 1正常"
        int sort "排序号"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_permission ||--o{ sys_role_permission : "permission"
    
    sys_permission {
        bigint id PK "主键ID"
        bigint parent_id "父权限ID"
        varchar(100) permission_code UK "权限编码"
        varchar(100) permission_name "权限名称"
        varchar(20) permission_type "权限类型: menu/button/api"
        varchar(255) route_path "路由路径"
        varchar(255) component_path "组件路径"
        varchar(100) icon "图标"
        int sort "排序号"
        tinyint status "状态: 0禁用 1正常"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user ||--o{ sys_user_role : "user"
    
    sys_user {
        bigint id PK "主键ID"
        varchar(50) emp_no UK "员工工号"
        varchar(100) username UK "登录账号"
        varchar(255) password "登录密码"
        varchar(100) real_name "真实姓名"
        varchar(100) nickname "昵称"
        tinyint gender "性别: 0女 1男"
        varchar(20) mobile "手机号"
        varchar(100) email "邮箱"
        varchar(500) avatar "头像URL"
        bigint dept_id FK "所属部门"
        bigint position_id FK "职位ID"
        tinyint status "状态: 0禁用 1正常"
        tinyint security_score "账号安全评分(0-100)"
        date entry_date "入职日期"
        date contract_expire "合同到期日"
        date probation_end "试用期结束日"
        datetime last_login_time "最后登录时间"
        varchar(50) last_login_ip "最后登录IP"
        int login_fail_count "登录失败次数"
        datetime lock_time "锁定时间"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user_role {
        bigint id PK "主键ID"
        bigint user_id FK "用户ID"
        bigint role_id FK "角色ID"
        datetime create_time "创建时间"
    }
    
    sys_role_permission {
        bigint id PK "主键ID"
        bigint role_id FK "角色ID"
        bigint permission_id FK "权限ID"
        datetime create_time "创建时间"
    }
    
    sys_config {
        bigint id PK "主键ID"
        varchar(100) config_key UK "配置键"
        text config_value "配置值"
        varchar(50) config_type "配置类型"
        varchar(255) description "配置描述"
        varchar(100) group_name "配置分组"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
    
    sys_operation_log {
        bigint id PK "主键ID"
        bigint user_id "操作用户ID"
        varchar(100) username "用户名"
        varchar(100) real_name "真实姓名"
        varchar(100) module "操作模块"
        varchar(100) operation "操作类型"
        varchar(100) method "请求方法"
        varchar(500) request_url "请求URL"
        text request_params "请求参数"
        varchar(50) request_ip "请求IP"
        varchar(255) ip_location "IP归属地"
        tinyint status "操作状态: 0失败 1成功"
        text error_msg "错误信息"
        int execute_time "执行时长(ms)"
        datetime create_time "操作时间"
    }
    
    sys_message {
        bigint id PK "主键ID"
        bigint sender_id "发送者ID"
        bigint receiver_id "接收者ID"
        varchar(20) type "消息类型: approval/notice/system"
        varchar(200) title "消息标题"
        text content "消息内容"
        bigint related_id "关联ID"
        varchar(50) related_type "关联类型"
        tinyint is_read "已读标记: 0未读 1已读"
        datetime read_time "阅读时间"
        datetime create_time "创建时间"
    }
```

**系统管理模块包含表清单：**

| 序号 | 表名 | 中文名 | 说明 |
|-----|------|-------|------|
| 1 | sys_department | 部门表 | 组织架构管理 |
| 2 | sys_position | 职位表 | 职位职级管理 |
| 3 | sys_role | 角色表 | 角色定义与权限分组 |
| 4 | sys_permission | 权限表 | 菜单/按钮/API权限 |
| 5 | sys_user | 用户表 | 系统用户信息 |
| 6 | sys_user_role | 用户角色关联表 | 用户与角色多对多关系 |
| 7 | sys_role_permission | 角色权限关联表 | 角色与权限多对多关系 |
| 8 | sys_config | 系统配置表 | 键值对配置存储 |
| 9 | sys_operation_log | 操作日志表 | 用户操作审计日志 |
| 10 | sys_message | 消息表 | 站内消息通知 |

---

### 4.2 办公管理模块 ER图

```mermaid
erDiagram
    sys_user ||--o{ oa_attendance : "user"
    sys_user ||--o{ att_location : "user"
    oa_attendance {
        bigint id PK "主键ID"
        bigint user_id FK "用户ID"
        date attend_date "考勤日期"
        datetime clock_in_time "上班打卡时间"
        datetime clock_out_time "下班打卡时间"
        decimal(4,2) work_hours "工作时长"
        varchar(255) clock_in_location "上班打卡地点"
        varchar(255) clock_out_location "下班打卡地点"
        decimal(10,7) clock_in_latitude "上班打卡纬度"
        decimal(10,7) clock_in_longitude "上班打卡经度"
        decimal(10,7) clock_out_latitude "下班打卡纬度"
        decimal(10,7) clock_out_longitude "下班打卡经度"
        varchar(100) clock_in_device "上班打卡设备"
        varchar(100) clock_out_device "下班打卡设备"
        varchar(20) status "状态: normal/late/early/late_early/absent/leave"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
    
    att_location {
        bigint id PK "主键ID"
        bigint user_id FK "用户ID"
        date date "打卡日期"
        decimal(10,6) clock_in_lat "上班打卡纬度"
        decimal(10,6) clock_in_lng "上班打卡经度"
        varchar(200) clock_in_addr "上班打卡地址"
        decimal(10,6) clock_out_lat "下班打卡纬度"
        decimal(10,6) clock_out_lng "下班打卡经度"
        varchar(200) clock_out_addr "下班打卡地址"
        datetime created_at "创建时间"
    }
    
    oa_process_template ||--o{ oa_approval : "template"
    oa_process_template {
        bigint id PK "主键ID"
        varchar(50) template_code UK "模板编码"
        varchar(200) template_name "模板名称"
        varchar(50) type "流程类型"
        varchar(50) scope "使用范围"
        text dept_ids "适用部门ID列表"
        json nodes "流程节点配置"
        json form_fields "表单字段配置"
        tinyint status "状态: 0禁用 1正常"
        int sort "排序号"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user ||--o{ oa_approval : "applicant"
    oa_approval ||--o{ oa_approval_flow : "approval"
    oa_approval {
        bigint id PK "主键ID"
        varchar(50) approval_no UK "审批单号"
        varchar(50) type "审批类型"
        varchar(200) title "审批标题"
        bigint applicant_id FK "申请人ID"
        bigint dept_id "所属部门"
        json content "审批内容"
        bigint template_id FK "关联模板ID"
        int current_node "当前节点"
        bigint current_approver_id "当前审批人ID"
        varchar(20) status "状态: pending/approved/rejected/cancelled"
        text reject_reason "驳回原因"
        text cancel_reason "取消原因"
        datetime approved_time "审批完成时间"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
    
    oa_approval_flow {
        bigint id PK "主键ID"
        bigint approval_id FK "审批ID"
        varchar(100) node_name "节点名称"
        int node_order "节点顺序"
        bigint approver_id "审批人ID"
        varchar(100) approver_name "审批人姓名"
        varchar(50) approver_type "审批人类型"
        bigint role_id "审批角色ID"
        varchar(50) status "处理状态"
        text opinion "审批意见"
        datetime handle_time "处理时间"
        datetime create_time "创建时间"
    }
    
    sys_user ||--o{ oa_project : "manager"
    oa_project ||--o{ oa_task : "project"
    oa_project {
        bigint id PK "主键ID"
        varchar(50) project_no UK "项目编号"
        varchar(200) project_name "项目名称"
        text description "项目描述"
        bigint manager_id FK "项目经理ID"
        date start_date "开始日期"
        date end_date "结束日期"
        int progress "项目进度(%)"
        varchar(50) status "项目状态"
        varchar(50) priority "优先级"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user ||--o{ oa_task : "assignee"
    sys_user ||--o{ oa_task : "creator"
    oa_task {
        bigint id PK "主键ID"
        varchar(50) task_no UK "任务编号"
        varchar(200) title "任务标题"
        text description "任务描述"
        bigint project_id FK "所属项目ID"
        bigint assignee_id FK "负责人ID"
        bigint creator_id FK "创建人ID"
        varchar(50) priority "优先级"
        date due_date "截止日期"
        int progress "完成进度(%)"
        varchar(20) status "状态: pending/in_progress/completed/overdue"
        datetime completed_time "完成时间"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user ||--o{ oa_meeting : "organizer"
    oa_meeting {
        bigint id PK "主键ID"
        varchar(50) meeting_no UK "会议编号"
        varchar(200) title "会议主题"
        bigint organizer_id FK "组织人ID"
        bigint room_id "会议室ID"
        varchar(100) room_name "会议室名称"
        datetime start_time "开始时间"
        datetime end_time "结束时间"
        json attendees "参会人员"
        varchar(50) status "会议状态"
        text minutes "会议纪要"
        varchar(500) cancel_reason "取消原因"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user ||--o{ oa_schedule : "user"
    oa_schedule {
        bigint id PK "主键ID"
        varchar(200) title "日程标题"
        text description "日程描述"
        bigint user_id FK "用户ID"
        datetime start_time "开始时间"
        datetime end_time "结束时间"
        varchar(255) location "日程地点"
        varchar(20) type "类型: personal/team/meeting"
        json attendees "参与人员"
        int remind_minutes "提前提醒分钟数"
        tinyint reminded "已提醒标记"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
```

**办公管理模块包含表清单：**

| 序号 | 表名 | 中文名 | 说明 |
|-----|------|-------|------|
| 1 | oa_attendance | 考勤表 | 员工打卡考勤记录 |
| 2 | oa_process_template | 流程模板表 | 审批流程模板配置 |
| 3 | oa_approval | 审批表 | 审批申请主表 |
| 4 | oa_approval_flow | 审批流程表 | 审批流程节点记录 |
| 5 | oa_project | 项目表 | 项目信息管理 |
| 6 | oa_task | 任务表 | 项目任务分解 |
| 7 | oa_meeting | 会议表 | 会议室预约与会议管理 |
| 8 | oa_schedule | 日程表 | 个人/团队日程安排 |
| 9 | att_location | 打卡定位表 | 打卡位置信息记录 |

---

### 4.3 人事管理模块 ER图

```mermaid
erDiagram
    sys_user ||--o{ hr_employee_contract : "user"
    hr_employee_contract {
        bigint id PK "主键ID"
        bigint user_id FK "员工ID"
        varchar(50) contract_no UK "合同编号"
        varchar(20) contract_type "合同类型: labor/intern/outsource"
        date start_date "合同开始日期"
        date end_date "合同结束日期"
        int probation_months "试用期月数"
        date probation_end_date "试用期结束日"
        decimal(10,2) salary "薪资"
        varchar(20) status "状态: active/expired/terminated"
        date sign_date "签订日期"
        date terminate_date "终止日期"
        varchar(500) terminate_reason "终止原因"
        varchar(500) attachment_url "合同附件URL"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
```

**人事管理模块包含表清单：**

| 序号 | 表名 | 中文名 | 说明 |
|-----|------|-------|------|
| 1 | hr_employee_contract | 员工合同表 | 员工劳动合同管理 |

---

### 4.4 业务管理模块 ER图

```mermaid
erDiagram
    sys_user ||--o{ oa_salary : "user"
    oa_salary {
        bigint id PK "主键ID"
        bigint user_id FK "用户ID"
        varchar(7) month "薪资月份: YYYY-MM"
        decimal(10,2) base_salary "基本工资"
        decimal(10,2) position_allowance "岗位津贴"
        decimal(10,2) performance_bonus "绩效奖金"
        decimal(10,2) meal_allowance "餐补"
        decimal(10,2) transport_allowance "交通补贴"
        decimal(10,2) housing_allowance "住房补贴"
        decimal(10,2) overtime_pay "加班费"
        decimal(10,2) other_income "其他收入"
        decimal(10,2) social_security "社保"
        decimal(10,2) housing_fund "公积金"
        decimal(10,2) insurance "五险一金扣除"
        decimal(10,2) tax "个税"
        decimal(10,2) income_tax "个人所得税"
        decimal(10,2) other_deduction "其他扣款"
        decimal(10,2) net_salary "实发工资"
        varchar(20) status "状态: draft/paid"
        datetime paid_time "发放时间"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
    
    sys_user ||--o{ oa_asset : "user"
    oa_asset ||--o{ oa_asset_record : "asset"
    oa_asset {
        bigint id PK "主键ID"
        varchar(50) asset_no UK "资产编号"
        varchar(200) asset_name "资产名称"
        varchar(20) category "资产类别: computer/phone/device/furniture/other"
        varchar(100) brand "品牌"
        varchar(100) model "型号"
        varchar(255) specification "规格参数"
        bigint user_id FK "使用人ID"
        date purchase_date "购买日期"
        decimal(10,2) original_value "原值"
        decimal(10,2) current_value "当前价值"
        decimal(5,2) depreciation_rate "折旧率(%)"
        varchar(20) status "状态: idle/in_use/maintenance/scrapped"
        varchar(255) location "存放位置"
        varchar(100) sn_code "序列号"
        date warranty_end_date "保修截止日"
        varchar(500) image_url "资产图片"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user ||--o{ oa_asset_record : "user"
    oa_asset_record {
        bigint id PK "主键ID"
        bigint asset_id FK "资产ID"
        bigint user_id FK "操作人ID"
        varchar(20) type "操作类型: borrow/return/transfer/repair"
        datetime borrow_date "借出日期"
        datetime return_date "归还日期"
        datetime expected_return_date "预计归还日期"
        varchar(20) status "状态: active/completed/cancelled"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
    }
```

**业务管理模块包含表清单：**

| 序号 | 表名 | 中文名 | 说明 |
|-----|------|-------|------|
| 1 | oa_salary | 薪资表 | 员工薪资明细管理 |
| 2 | oa_asset | 资产表 | 企业资产信息管理 |
| 3 | oa_asset_record | 资产领用记录表 | 资产领用/归还/转移记录 |

---

### 4.5 沟通协作模块 ER图

```mermaid
erDiagram
    oa_announcement ||--o{ oa_announcement_read : "announcement"
    oa_announcement {
        bigint id PK "主键ID"
        varchar(200) title "公告标题"
        varchar(20) type "公告类型: announce/notice/policy"
        varchar(50) scope "可见范围: all/dept"
        text dept_ids "可见部门ID列表"
        bigint publisher_id "发布人ID"
        longtext content "公告内容(HTML)"
        varchar(500) attachments "附件URL列表"
        int view_count "浏览次数"
        varchar(20) status "状态: draft/published/withdrawn"
        datetime publish_time "发布时间"
        datetime withdraw_time "撤回时间"
        tinyint top "置顶标记"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    oa_announcement_read {
        bigint id PK "主键ID"
        bigint announcement_id FK "公告ID"
        bigint user_id FK "用户ID"
        datetime read_time "阅读时间"
    }
    
    sys_user ||--o{ oa_handover : "initiator"
    sys_user ||--o{ oa_handover : "receiver"
    oa_handover {
        bigint id PK "主键ID"
        varchar(50) handover_no UK "交接单号"
        varchar(200) title "交接标题"
        bigint initiator_id FK "发起人ID"
        bigint receiver_id FK "接收人ID"
        text content "交接内容"
        varchar(500) attachments "附件"
        int progress "完成进度(%)"
        varchar(50) status "交接状态"
        datetime confirm_time "确认时间"
        datetime complete_time "完成时间"
        varchar(500) cancel_reason "取消原因"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user ||--o{ oa_document : "uploader"
    oa_document {
        bigint id PK "主键ID"
        varchar(200) doc_name "文档名称"
        varchar(20) doc_type "文档类型: word/excel/pdf/ppt/image/other"
        bigint file_size "文件大小(字节)"
        varchar(500) file_url "文件URL"
        bigint folder_id "所属文件夹ID"
        bigint uploader_id FK "上传人ID"
        varchar(50) scope "可见范围: personal/dept/public"
        text dept_ids "可见部门ID列表"
        int download_count "下载次数"
        int view_count "浏览次数"
        varchar(500) remark "备注"
        datetime create_time "创建时间"
        datetime update_time "更新时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user ||--o{ chat_message : "sender"
    sys_user ||--o{ chat_message : "receiver"
    chat_message {
        bigint id PK "主键ID"
        bigint sender_id FK "发送人ID"
        bigint receiver_id FK "接收人ID"
        varchar(1000) content "消息内容"
        tinyint type "消息类型: 0文本 1图片 2文件"
        tinyint is_read "已读: 0未读 1已读"
        datetime created_at "创建时间"
        tinyint is_deleted "删除标记"
    }
    
    sys_user ||--o{ feedback : "user"
    sys_user ||--o{ feedback : "handler"
    feedback {
        bigint id PK "主键ID"
        bigint user_id FK "反馈人ID"
        varchar(20) category "类型标签"
        text content "反馈内容"
        varchar(50) contact "联系方式"
        tinyint status "状态: 0待处理 1处理中 2已解决 3已关闭"
        text reply "回复内容"
        bigint handler_id FK "处理人ID"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
        tinyint is_deleted "删除标记"
    }
```

**沟通协作模块包含表清单：**

| 序号 | 表名 | 中文名 | 说明 |
|-----|------|-------|------|
| 1 | oa_announcement | 公告表 | 企业公告通知发布 |
| 2 | oa_announcement_read | 公告阅读表 | 公告阅读记录追踪 |
| 3 | oa_handover | 工作交接表 | 员工工作交接管理 |
| 4 | oa_document | 文档表 | 企业文档共享管理 |
| 5 | chat_message | 聊天消息表 | 即时聊天消息记录 |
| 6 | feedback | 问题反馈表 | 用户问题反馈管理 |

---

## 5. 系统支撑模块

### 5.1 系统支撑模块 ER图

```mermaid
erDiagram
    sys_user ||--o{ sys_user_config : "user"
    sys_user_config {
        bigint id PK "主键ID"
        varchar(50) config_key "配置键"
        varchar(200) config_value "配置值"
        varchar(30) config_group "配置分组: notification/security/display"
        varchar(100) description "配置说明"
        bigint user_id "用户ID: 0为全局配置"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }
    
    faq {
        bigint id PK "主键ID"
        varchar(200) question "问题"
        text answer "回答"
        int sort_order "排序序号"
        tinyint status "状态: 0禁用 1启用"
        datetime created_at "创建时间"
        datetime updated_at "更新时间"
    }
```

**系统支撑模块包含表清单：**

| 序号 | 表名 | 中文名 | 说明 |
|-----|------|-------|------|
| 1 | sys_user_config | 用户配置表 | 用户个性化配置管理 |
| 2 | faq | 常见问题表 | 帮助中心FAQ管理 |

---

## 6. 数据字典

### 6.1 状态枚举值

#### 用户状态 (sys_user.status)

| 值 | 含义 | 说明 |
|---|------|------|
| 0 | 禁用 | 账号不可登录 |
| 1 | 正常 | 账号可正常使用 |

#### 性别 (sys_user.gender)

| 值 | 含义 |
|---|------|
| 0 | 女 |
| 1 | 男 |

#### 审批类型 (oa_approval.type)

| 值 | 含义 | 说明 |
|---|------|------|
| leave | 请假 | 请假申请 |
| expense | 报销 | 费用报销 |
| travel | 出差 | 出差申请 |
| overtime | 加班 | 加班申请 |
| purchase | 采购 | 物资采购 |
| seal | 用章 | 印章使用 |

#### 审批状态 (oa_approval.status)

| 值 | 含义 | 说明 |
|---|------|------|
| pending | 待审批 | 审批流程进行中 |
| approved | 已通过 | 审批通过 |
| rejected | 已驳回 | 审批被驳回 |
| cancelled | 已取消 | 申请人主动取消 |

#### 考勤状态 (oa_attendance.status)

| 值 | 含义 | 说明 |
|---|------|------|
| normal | 正常 | 正常打卡 |
| late | 迟到 | 上班迟到 |
| early | 早退 | 下班早退 |
| late_early | 迟到早退 | 既有迟到又有早退 |
| absent | 旷工 | 未打卡缺勤 |
| leave | 请假 | 已请假 |

#### 任务状态 (oa_task.status)

| 值 | 含义 | 说明 |
|---|------|------|
| pending | 待开始 | 任务未开始 |
| in_progress | 进行中 | 任务执行中 |
| completed | 已完成 | 任务已完成 |
| overdue | 已逾期 | 任务逾期未完成 |

#### 资产状态 (oa_asset.status)

| 值 | 含义 | 说明 |
|---|------|------|
| idle | 闲置 | 资产未使用 |
| in_use | 使用中 | 资产正在使用 |
| maintenance | 维修中 | 资产送修 |
| scrapped | 已报废 | 资产已报废 |

#### 合同类型 (hr_employee_contract.contract_type)

| 值 | 含义 | 说明 |
|---|------|------|
| labor | 劳动合同 | 标准劳动合同 |
| intern | 实习协议 | 实习生协议 |
| outsource | 外包合同 | 劳务外包合同 |

#### 合同状态 (hr_employee_contract.status)

| 值 | 含义 | 说明 |
|---|------|------|
| active | 生效中 | 合同正常生效 |
| expired | 已到期 | 合同已到期 |
| terminated | 已终止 | 合同提前终止 |

#### 薪资状态 (oa_salary.status)

| 值 | 含义 | 说明 |
|---|------|------|
| draft | 待发放 | 薪资数据待确认 |
| paid | 已发放 | 薪资已发放 |

#### 公告类型 (oa_announcement.type)

| 值 | 含义 | 说明 |
|---|------|------|
| announce | 公告 | 一般性公告 |
| notice | 通知 | 重要通知 |
| policy | 制度 | 规章制度 |

#### 公告状态 (oa_announcement.status)

| 值 | 含义 | 说明 |
|---|------|------|
| draft | 草稿 | 未发布草稿 |
| published | 已发布 | 已对外发布 |
| withdrawn | 已撤回 | 已撤回公告 |

#### 消息类型 (sys_message.type)

| 值 | 含义 | 说明 |
|---|------|------|
| approval | 审批消息 | 审批流程通知 |
| notice | 通知消息 | 系统通知 |
| system | 系统消息 | 系统自动消息 |

#### 权限类型 (sys_permission.permission_type)

| 值 | 含义 | 说明 |
|---|------|------|
| menu | 菜单 | 左侧菜单项 |
| button | 按钮 | 操作按钮 |
| api | 接口 | API接口权限 |

#### 资产类别 (oa_asset.category)

| 值 | 含义 | 说明 |
|---|------|------|
| computer | 电脑设备 | 台式机/笔记本 |
| phone | 通讯设备 | 手机/电话 |
| device | 其他设备 | 打印机/投影仪等 |
| furniture | 办公家具 | 桌椅柜等 |
| other | 其他 | 其他类别 |

#### 资产操作类型 (oa_asset_record.type)

| 值 | 含义 | 说明 |
|---|------|------|
| borrow | 领用 | 资产领用 |
| return | 归还 | 资产归还 |
| transfer | 转移 | 资产调拨 |
| repair | 维修 | 资产报修 |

#### 资产记录状态 (oa_asset_record.status)

| 值 | 含义 | 说明 |
|---|------|------|
| active | 进行中 | 领用待归还 |
| completed | 已完成 | 已归还 |
| cancelled | 已取消 | 领用取消 |

#### 日程类型 (oa_schedule.type)

| 值 | 含义 | 说明 |
|---|------|------|
| personal | 个人日程 | 个人专属日程 |
| team | 团队日程 | 团队共享日程 |
| meeting | 会议日程 | 会议相关日程 |

#### 文档类型 (oa_document.doc_type)

| 值 | 含义 | 说明 |
|---|------|------|
| word | Word文档 | .doc/.docx文件 |
| excel | Excel表格 | .xls/.xlsx文件 |
| pdf | PDF文档 | .pdf文件 |
| ppt | PPT演示 | .ppt/.pptx文件 |
| image | 图片 | 图片文件 |
| other | 其他 | 其他类型 |

#### 文档可见范围 (oa_document.scope)

| 值 | 含义 | 说明 |
|---|------|------|
| personal | 个人文档 | 仅创建者可见 |
| dept | 部门文档 | 部门内可见 |
| public | 公共文档 | 全员可见 |

#### 聊天消息类型 (chat_message.type)

| 值 | 含义 | 说明 |
|---|------|------|
| 0 | 文本 | 文字消息 |
| 1 | 图片 | 图片消息 |
| 2 | 文件 | 文件消息 |

#### 消息已读状态 (chat_message.is_read)

| 值 | 含义 | 说明 |
|---|------|------|
| 0 | 未读 | 消息未读 |
| 1 | 已读 | 消息已读 |

#### 问题反馈类型 (feedback.category)

| 值 | 含义 | 说明 |
|---|------|------|
| 功能异常 | 功能异常 | 系统功能Bug |
| 体验问题 | 体验问题 | 用户体验相关问题 |
| 建议 | 建议 | 功能改进建议 |
| 其他 | 其他 | 其他类型反馈 |

#### 问题反馈状态 (feedback.status)

| 值 | 含义 | 说明 |
|---|------|------|
| 0 | 待处理 | 等待处理 |
| 1 | 处理中 | 正在处理 |
| 2 | 已解决 | 问题已解决 |
| 3 | 已关闭 | 已关闭处理 |

#### 用户配置分组 (sys_user_config.config_group)

| 值 | 含义 | 说明 |
|---|------|------|
| notification | 通知设置 | 消息推送相关配置 |
| security | 安全设置 | 账号安全相关配置 |
| display | 显示设置 | 界面显示相关配置 |

#### FAQ状态 (faq.status)

| 值 | 含义 | 说明 |
|---|------|------|
| 0 | 禁用 | FAQ不可见 |
| 1 | 启用 | FAQ可见 |

---

### 6.2 通用字段说明

| 字段名 | 类型 | 说明 |
|-------|------|------|
| id | bigint | 主键ID，自增 |
| create_time | datetime | 创建时间 |
| update_time | datetime | 更新时间 |
| is_deleted | tinyint | 删除标记：0未删除 1已删除 |
| remark | varchar(500) | 备注说明 |
| status | tinyint/varchar | 状态字段，含义见各状态枚举 |

---

## 6. 种子数据

### 6.1 初始用户账号

| 用户名 | 真实姓名 | 工号 | 部门 | 职位 | 角色 | 默认密码 |
|-------|---------|------|------|------|------|---------|
| admin | 系统管理员 | EMP001 | 总经理室 | 系统管理员 | 超级管理员 | admin123 |
| chen | 陈经理 | EMP002 | 研发部 | 研发经理 | 系统管理员 | admin123 |
| liu | 刘主管 | EMP003 | 研发部 | 技术主管 | 普通用户 | admin123 |

### 6.2 初始部门数据

| 部门编码 | 部门名称 | 父部门 | 层级 |
|---------|---------|-------|-----|
| DEPT001 | 总经理室 | - | 1 |
| DEPT002 | 研发部 | 总经理室 | 2 |
| DEPT003 | 产品部 | 总经理室 | 2 |
| DEPT004 | 运营部 | 总经理室 | 2 |
| DEPT005 | 人事部 | 总经理室 | 2 |

### 6.3 初始角色数据

| 角色编码 | 角色名称 | 角色描述 |
|---------|---------|---------|
| ROLE_ADMIN | 超级管理员 | 拥有系统所有权限 |
| ROLE_MANAGER | 部门经理 | 管理部门日常事务 |
| ROLE_USER | 普通员工 | 基本功能使用权限 |

### 6.4 初始权限数据(菜单树结构)

```
系统管理
├── 系统配置
├── 部门管理
├── 职位管理
├── 用户管理
├── 角色管理
└── 权限管理

办公管理
├── 考勤打卡
├── 审批流程
│   ├── 请假申请
│   ├── 费用报销
│   ├── 出差申请
│   └── 加班申请
├── 项目管理
├── 任务管理
├── 会议管理
└── 日程管理

人事管理
└── 合同管理

业务管理
├── 薪资管理
└── 资产管理
    ├── 资产列表
    └── 领用记录

沟通协作
├── 公告管理
├── 工作交接
├── 文档管理
├── 即时聊天
└── 问题反馈

系统支撑
├── 用户配置
└── 常见问题
```

---

## 7. 数据库命名规范

### 7.1 表命名规范

| 前缀 | 含义 | 示例 |
|-----|------|------|
| sys_ | 系统管理 | sys_user, sys_role |
| oa_ | 办公业务 | oa_attendance, oa_approval |
| hr_ | 人事管理 | hr_employee_contract |
| biz_ | 业务管理 | biz_order, biz_product |

### 7.2 字段命名规范

| 类型 | 规范 | 示例 |
|-----|------|------|
| 主键 | id | id, dept_id, user_id |
| 外键 | xxx_id | dept_id, position_id, role_id |
| 编码 | xxx_no | emp_no, contract_no |
| 名称 | xxx_name | dept_name, role_name |
| 时间 | xxx_time | create_time, update_time |
| 标记 | is_xxx / xxx_flag | is_deleted, is_read |
| 数量 | xxx_count | view_count, download_count |

### 7.3 索引命名规范

| 类型 | 规范 | 示例 |
|-----|------|------|
| 主键索引 | pk_表名 | pk_sys_user |
| 唯一索引 | uk_表名_字段 | uk_sys_user_username |
| 普通索引 | idx_表名_字段 | idx_oa_attendance_user_date |
| 外键索引 | fk_表名_字段 | fk_sys_user_dept |

---

## 8. 附录

### 8.1 表清单总览

| 序号 | 表名 | 模块 | 中文名 | 说明 |
|-----|------|-----|-------|------|
| 1 | sys_department | 系统管理 | 部门表 | 组织架构管理 |
| 2 | sys_position | 系统管理 | 职位表 | 职位职级管理 |
| 3 | sys_role | 系统管理 | 角色表 | 角色定义与权限分组 |
| 4 | sys_permission | 系统管理 | 权限表 | 菜单/按钮/API权限 |
| 5 | sys_user | 系统管理 | 用户表 | 系统用户信息 |
| 6 | sys_user_role | 系统管理 | 用户角色关联表 | 用户与角色多对多关系 |
| 7 | sys_role_permission | 系统管理 | 角色权限关联表 | 角色与权限多对多关系 |
| 8 | sys_config | 系统管理 | 系统配置表 | 键值对配置存储 |
| 9 | sys_operation_log | 系统管理 | 操作日志表 | 用户操作审计日志 |
| 10 | sys_message | 系统管理 | 消息表 | 站内消息通知 |
| 11 | oa_attendance | 办公管理 | 考勤表 | 员工打卡考勤记录 |
| 12 | oa_process_template | 办公管理 | 流程模板表 | 审批流程模板配置 |
| 13 | oa_approval | 办公管理 | 审批表 | 审批申请主表 |
| 14 | oa_approval_flow | 办公管理 | 审批流程表 | 审批流程节点记录 |
| 15 | oa_project | 办公管理 | 项目表 | 项目信息管理 |
| 16 | oa_task | 办公管理 | 任务表 | 项目任务分解 |
| 17 | oa_meeting | 办公管理 | 会议表 | 会议室预约与会议管理 |
| 18 | oa_schedule | 办公管理 | 日程表 | 个人/团队日程安排 |
| 19 | att_location | 办公管理 | 打卡定位表 | 打卡位置信息记录 |
| 20 | hr_employee_contract | 人事管理 | 员工合同表 | 员工劳动合同管理 |
| 21 | oa_salary | 业务管理 | 薪资表 | 员工薪资明细管理 |
| 22 | oa_asset | 业务管理 | 资产表 | 企业资产信息管理 |
| 23 | oa_asset_record | 业务管理 | 资产领用记录表 | 资产领用/归还/转移记录 |
| 24 | oa_announcement | 沟通协作 | 公告表 | 企业公告通知发布 |
| 25 | oa_announcement_read | 沟通协作 | 公告阅读表 | 公告阅读记录追踪 |
| 26 | oa_handover | 沟通协作 | 工作交接表 | 员工工作交接管理 |
| 27 | oa_document | 沟通协作 | 文档表 | 企业文档共享管理 |
| 28 | chat_message | 沟通协作 | 聊天消息表 | 即时聊天消息记录 |
| 29 | feedback | 沟通协作 | 问题反馈表 | 用户问题反馈管理 |
| 30 | sys_user_config | 系统支撑 | 用户配置表 | 用户个性化配置管理 |
| 31 | faq | 系统支撑 | 常见问题表 | 帮助中心FAQ管理 |

### 8.2 ER图图例

```mermaid
erDiagram
    TABLE_A {
        int id PK "主键"
        varchar name UK "唯一键"
        int fk_id FK "外键"
    }
    
    TABLE_B ||--o{ TABLE_C : "一对多"
    TABLE_D ||--|| TABLE_E : "一对一"
    TABLE_F }o--o{ TABLE_G : "多对多"
    
    TABLE_B {
        int id PK "主键"
    }
    
    TABLE_C {
        int id PK "主键"
        int fk_id FK "外键"
    }
    
    TABLE_D {
        int id PK "主键"
    }
    
    TABLE_E {
        int id PK "主键"
    }
    
    TABLE_F {
        int id PK "主键"
    }
    
    TABLE_G {
        int id PK "主键"
    }
```

**关系线说明：**

| 符号 | 含义 |
|-----|------|
| \|\|--o{ | 一对多(父到子) |
| \|\|--\|\| | 一对一 |
| }o--o{ | 多对多 |
| \|\| | 唯一端 |
| }o | 多端 |

---

*文档版本: v1.1*
*最后更新: 2026-06-25*
