-- 创建数据库
CREATE DATABASE IF NOT EXISTS smart_oa DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_oa;

-- 禁用外键检查以允许重新创建
SET FOREIGN_KEY_CHECKS = 0;

-- 1. sys_user（用户表）
DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` VARCHAR(50) NOT NULL UNIQUE COMMENT '登录用户名',
  `emp_no` VARCHAR(20) NOT NULL COMMENT '工号',
  `name` VARCHAR(50) NOT NULL COMMENT '姓名',
  `gender` TINYINT DEFAULT 1 COMMENT '性别(0女/1男)',
  `dept_id` BIGINT DEFAULT NULL COMMENT '部门id',
  `position` VARCHAR(50) DEFAULT NULL COMMENT '职位',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  `password` VARCHAR(100) NOT NULL COMMENT '密码（加密存储）',
  `role_id` BIGINT DEFAULT NULL COMMENT '角色id',
  `status` TINYINT DEFAULT 1 COMMENT '状态(0离职/1在职/2试用)',
  `hire_date` DATE DEFAULT NULL COMMENT '入职日期',
  `contract_end` DATE DEFAULT NULL COMMENT '合同到期日',
  `avatar` VARCHAR(200) DEFAULT NULL COMMENT '头像URL',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 2. sys_department（部门表）
DROP TABLE IF EXISTS `sys_department`;
CREATE TABLE `sys_department` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` VARCHAR(50) NOT NULL COMMENT '部门名称',
  `parent_id` BIGINT DEFAULT 0 COMMENT '上级部门id(0为顶级)',
  `leader_id` BIGINT DEFAULT NULL COMMENT '负责人id',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='部门表';

-- 3. sys_role（角色表）
DROP TABLE IF EXISTS `sys_role`;
CREATE TABLE `sys_role` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `role_name` VARCHAR(50) NOT NULL COMMENT '角色名(管理员/普通员工等)',
  `permissions` VARCHAR(500) DEFAULT NULL COMMENT '权限标识列表(逗号分隔)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- 4. att_record（考勤记录）
DROP TABLE IF EXISTS `att_record`;
CREATE TABLE `att_record` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT NOT NULL COMMENT '用户id',
  `date` DATE NOT NULL COMMENT '考勤日期',
  `clock_in` TIME DEFAULT NULL COMMENT '上班打卡时间',
  `clock_out` TIME DEFAULT NULL COMMENT '下班打卡时间',
  `work_hours` DECIMAL(4,2) DEFAULT '0.00' COMMENT '工时(小时)',
  `status` TINYINT DEFAULT 0 COMMENT '状态(0正常/1迟到/2早退/3缺勤)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='考勤记录';

-- 5. approval（审批单）
DROP TABLE IF EXISTS `approval`;
CREATE TABLE `approval` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `approval_no` VARCHAR(30) NOT NULL COMMENT '审批编号(如AP20260511001)',
  `type` VARCHAR(20) NOT NULL COMMENT '类型(LEAVE/EXPENSE/TRAVEL/OVERTIME/PURCHASE/SEAL)',
  `title` VARCHAR(100) NOT NULL COMMENT '标题',
  `applicant_id` BIGINT NOT NULL COMMENT '申请人id',
  `status` TINYINT DEFAULT 0 COMMENT '状态(0待审批/1已通过/2已拒绝)',
  `content` JSON DEFAULT NULL COMMENT '审批详情(请假天数/报销金额等)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_approval_no` (`approval_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审批单';

-- 6. approval_node（审批节点）
DROP TABLE IF EXISTS `approval_node`;
CREATE TABLE `approval_node` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `approval_id` BIGINT NOT NULL COMMENT '审批单id',
  `approver_id` BIGINT NOT NULL COMMENT '审批人id',
  `node_order` INT NOT NULL COMMENT '节点顺序',
  `result` TINYINT DEFAULT 0 COMMENT '结果(0待审/1通过/2拒绝)',
  `comment` VARCHAR(200) DEFAULT NULL COMMENT '审批意见',
  `created_at` DATETIME DEFAULT NULL COMMENT '审批时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审批节点';

-- 7. task（任务）
DROP TABLE IF EXISTS `task`;
CREATE TABLE `task` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `title` VARCHAR(100) NOT NULL COMMENT '任务名称',
  `project_id` BIGINT DEFAULT NULL COMMENT '所属项目id',
  `assignee_id` BIGINT NOT NULL COMMENT '负责人id',
  `priority` TINYINT DEFAULT 1 COMMENT '优先级(0高/1中/2低)',
  `deadline` DATE DEFAULT NULL COMMENT '截止日期',
  `progress` TINYINT DEFAULT 0 COMMENT '进度(0-100)',
  `status` TINYINT DEFAULT 0 COMMENT '状态(0待开始/1进行中/2已完成/3已逾期)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务表';

-- 8. project（项目）
DROP TABLE IF EXISTS `project`;
CREATE TABLE `project` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` VARCHAR(100) NOT NULL COMMENT '项目名称',
  `leader_id` BIGINT NOT NULL COMMENT '负责人id',
  `dept_ids` VARCHAR(100) DEFAULT NULL COMMENT '参与部门id列表(逗号分隔)',
  `start_date` DATE DEFAULT NULL COMMENT '开始日期',
  `end_date` DATE DEFAULT NULL COMMENT '截止日期',
  `progress` TINYINT DEFAULT 0 COMMENT '进度(0-100)',
  `status` TINYINT DEFAULT 0 COMMENT '状态(0规划中/1进行中/2已完成)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='项目表';

-- 9. meeting（会议）
DROP TABLE IF EXISTS `meeting`;
CREATE TABLE `meeting` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `title` VARCHAR(100) NOT NULL COMMENT '会议主题',
  `room` VARCHAR(50) NOT NULL COMMENT '会议室',
  `organizer_id` BIGINT NOT NULL COMMENT '组织者id',
  `start_time` DATETIME DEFAULT NULL COMMENT '开始时间',
  `end_time` DATETIME DEFAULT NULL COMMENT '结束时间',
  `attendee_ids` VARCHAR(200) DEFAULT NULL COMMENT '参会人id列表(逗号分隔)',
  `status` TINYINT DEFAULT 0 COMMENT '状态(0未开始/1进行中/2已结束/3已取消)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会议表';

-- 10. schedule（日程）
DROP TABLE IF EXISTS `schedule`;
CREATE TABLE `schedule` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT NOT NULL COMMENT '用户id',
  `title` VARCHAR(100) NOT NULL COMMENT '标题',
  `date` DATE NOT NULL COMMENT '日期',
  `start_time` TIME DEFAULT NULL COMMENT '开始时间',
  `end_time` TIME DEFAULT NULL COMMENT '结束时间',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '描述',
  `color` VARCHAR(20) DEFAULT NULL COMMENT '颜色标签',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='日程表';

-- 11. document（文档）
DROP TABLE IF EXISTS `document`;
CREATE TABLE `document` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `filename` VARCHAR(200) NOT NULL COMMENT '文件名',
  `type` VARCHAR(20) NOT NULL COMMENT '类型(Word/Excel/PDF/PPT)',
  `size` BIGINT DEFAULT 0 COMMENT '文件大小(字节)',
  `uploader_id` BIGINT NOT NULL COMMENT '上传者id',
  `folder_id` BIGINT DEFAULT 0 COMMENT '所属目录id',
  `permission` TINYINT DEFAULT 2 COMMENT '权限(0私有/1部门可见/2全员可见)',
  `file_url` VARCHAR(500) DEFAULT NULL COMMENT '文件存储地址',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文档表';

-- 12. performance（绩效）
DROP TABLE IF EXISTS `performance`;
CREATE TABLE `performance` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT NOT NULL COMMENT '用户id',
  `month` VARCHAR(7) NOT NULL COMMENT '考核月份(如2026-04)',
  `work_score` TINYINT DEFAULT 0 COMMENT '工作业绩分',
  `attitude_score` TINYINT DEFAULT 0 COMMENT '工作态度分',
  `teamwork_score` TINYINT DEFAULT 0 COMMENT '团队协作分',
  `innovation_score` TINYINT DEFAULT 0 COMMENT '创新能力分',
  `total_score` TINYINT DEFAULT 0 COMMENT '综合得分',
  `grade` CHAR(1) DEFAULT '-' COMMENT '等级(A/B/C/D)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='绩效表';

-- 13. salary（薪资）
DROP TABLE IF EXISTS `salary`;
CREATE TABLE `salary` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT NOT NULL COMMENT '用户id',
  `month` VARCHAR(7) NOT NULL COMMENT '薪资月份(如2026-05)',
  
  -- 应发工资（税前）
  `base_salary` DECIMAL(10,2) DEFAULT '0.00' COMMENT '基本工资',
  `position_salary` DECIMAL(10,2) DEFAULT '0.00' COMMENT '岗位工资',
  `performance_salary` DECIMAL(10,2) DEFAULT '0.00' COMMENT '绩效工资',
  `overtime_pay` DECIMAL(10,2) DEFAULT '0.00' COMMENT '加班费',
  `allowances` DECIMAL(10,2) DEFAULT '0.00' COMMENT '各类补贴(餐补/交通等)',
  `bonus` DECIMAL(10,2) DEFAULT '0.00' COMMENT '奖金/提成',
  `total_payable` DECIMAL(10,2) DEFAULT '0.00' COMMENT '应发合计',
  
  -- 代扣项
  `pension_personal` DECIMAL(10,2) DEFAULT '0.00' COMMENT '养老保险(个人)',
  `medical_personal` DECIMAL(10,2) DEFAULT '0.00' COMMENT '医疗保险(个人)',
  `unemployment_personal` DECIMAL(10,2) DEFAULT '0.00' COMMENT '失业保险(个人)',
  `housing_fund_personal` DECIMAL(10,2) DEFAULT '0.00' COMMENT '住房公积金(个人)',
  `personal_tax` DECIMAL(10,2) DEFAULT '0.00' COMMENT '个人所得税',
  `other_deductions` DECIMAL(10,2) DEFAULT '0.00' COMMENT '其他扣款',
  `total_deductions` DECIMAL(10,2) DEFAULT '0.00' COMMENT '代扣合计',
  
  -- 实发工资（税后）
  `net_salary` DECIMAL(10,2) DEFAULT '0.00' COMMENT '实发工资(税后)',
  
  -- 状态与流转
  `status` TINYINT DEFAULT 0 COMMENT '状态(0待计算/1待审批/2待发放/3已发放/4已签收)',
  `remarks` VARCHAR(500) DEFAULT NULL COMMENT '备注(绩效系数等)',
  `issue_date` DATETIME DEFAULT NULL COMMENT '发放日期',
  `sign_date` DATETIME DEFAULT NULL COMMENT '签收日期',
  
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='薪资表';

-- 14. asset（资产）
DROP TABLE IF EXISTS `asset`;
CREATE TABLE `asset` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` VARCHAR(100) NOT NULL COMMENT '资产名称',
  `type` VARCHAR(30) DEFAULT NULL COMMENT '类型(电脑/显示器/手机等)',
  `asset_no` VARCHAR(30) NOT NULL COMMENT '资产编号',
  `user_id` BIGINT DEFAULT 0 COMMENT '使用人id(0为闲置)',
  `status` TINYINT DEFAULT 0 COMMENT '状态(0闲置/1使用中/2维修中)',
  `acquired_date` DATE DEFAULT NULL COMMENT '领用日期',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资产表';

-- 15. notice（公告）
DROP TABLE IF EXISTS `notice`;
CREATE TABLE `notice` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `type` TINYINT DEFAULT 0 COMMENT '类型(0公告/1制度)',
  `title` VARCHAR(100) NOT NULL COMMENT '标题',
  `content` TEXT COMMENT '内容',
  `publisher_id` BIGINT NOT NULL COMMENT '发布人id',
  `status` TINYINT DEFAULT 0 COMMENT '状态(0草稿/1已发布)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='公告表';

-- 16. message（消息）
DROP TABLE IF EXISTS `message`;
CREATE TABLE `message` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `receiver_id` BIGINT NOT NULL COMMENT '接收人id',
  `type` TINYINT DEFAULT 0 COMMENT '类型(0审批/1通知/2系统/3会议/4薪资)',
  `title` VARCHAR(100) NOT NULL COMMENT '标题',
  `content` VARCHAR(500) DEFAULT NULL COMMENT '内容',
  `is_read` TINYINT DEFAULT 0 COMMENT '已读(0未读/1已读)',
  `biz_id` BIGINT DEFAULT NULL COMMENT '关联业务id',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息表';

-- 17. handover（工作交接）
DROP TABLE IF EXISTS `handover`;
CREATE TABLE `handover` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `from_user_id` BIGINT NOT NULL COMMENT '交接人id',
  `to_user_id` BIGINT NOT NULL COMMENT '接收人id',
  `content` TEXT COMMENT '交接内容',
  `status` TINYINT DEFAULT 0 COMMENT '状态(0待交接/1进行中/2已完成)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工作交接表';

-- 18. contract（合同表）
DROP TABLE IF EXISTS `contract`;
CREATE TABLE `contract` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `contract_no` VARCHAR(30) NOT NULL COMMENT '合同编号',
  `title` VARCHAR(100) NOT NULL COMMENT '合同名称',
  `type` TINYINT DEFAULT 0 COMMENT '类型(0采购合同/1销售合同/2服务合同/3劳动合同)',
  `party_a` VARCHAR(100) NOT NULL COMMENT '甲方',
  `party_b` VARCHAR(100) NOT NULL COMMENT '乙方',
  `amount` DECIMAL(12,2) DEFAULT '0.00' COMMENT '合同金额',
  `sign_date` DATE DEFAULT NULL COMMENT '签订日期',
  `start_date` DATE DEFAULT NULL COMMENT '合同开始日期',
  `end_date` DATE DEFAULT NULL COMMENT '合同结束日期',
  `status` TINYINT DEFAULT 0 COMMENT '状态(0草稿/1执行中/2已到期/3已终止)',
  `creator_id` BIGINT NOT NULL COMMENT '创建人id',
  `file_url` VARCHAR(500) DEFAULT NULL COMMENT '合同附件地址',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `is_deleted` TINYINT DEFAULT 0 COMMENT '是否逻辑删除(0否/1是)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='合同表';

SET FOREIGN_KEY_CHECKS = 1;

-- 初始化种子数据
-- 默认密码 123456 加密后的 BCrypt 哈希: $2a$10$2H6G.wL3j7sP6Xh5n/9gMee6P6K4iJ48iA5c6mQ.B53tqM3nN9rLq
-- (为了测试，我们预先生成BCrypt密码方便登录验证)
INSERT INTO `sys_user` (`username`, `emp_no`, `name`, `gender`, `dept_id`, `position`, `phone`, `password`, `role_id`, `status`, `hire_date`) VALUES
('admin', 'EMP-001', '系统管理员', 1, 1, 'CEO', '13800000000', '$2a$10$2H6G.wL3j7sP6Xh5n/9gMee6P6K4iJ48iA5c6mQ.B53tqM3nN9rLq', 1, 1, '2023-01-01'),
('chen', 'EMP-002', '陈经理', 1, 2, '技术总监', '13888888001', '$2a$10$2H6G.wL3j7sP6Xh5n/9gMee6P6K4iJ48iA5c6mQ.B53tqM3nN9rLq', 1, 1, '2025-01-01'),
('liu', 'EMP-003', '刘思彤', 0, 2, '高级开发工程师', '13999998002', '$2a$10$2H6G.wL3j7sP6Xh5n/9gMee6P6K4iJ48iA5c6mQ.B53tqM3nN9rLq', 2, 1, '2025-03-15'),
('zhangsan', 'EMP-004', '张三', 1, 2, '软件开发工程师', '13999998003', '$2a$10$2H6G.wL3j7sP6Xh5n/9gMee6P6K4iJ48iA5c6mQ.B53tqM3nN9rLq', 2, 1, '2025-06-01'),
('lisi', 'EMP-005', '李四', 1, 3, '市场策划', '13999998004', '$2a$10$2H6G.wL3j7sP6Xh5n/9gMee6P6K4iJ48iA5c6mQ.B53tqM3nN9rLq', 2, 1, '2025-07-01');

INSERT INTO `sys_department` (`name`, `parent_id`, `leader_id`) VALUES
('管理层', 0, 1),
('技术部', 1, 2),
('市场部', 1, 5);

INSERT INTO `sys_role` (`role_name`, `permissions`) VALUES
('管理员', 'ALL'),
('普通员工', 'VIEW_MY_DATA');
