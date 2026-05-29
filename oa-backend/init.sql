-- 创建数据库
CREATE DATABASE IF NOT EXISTS smart_oa DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_oa;

-- 1. 用户表 (sys_user)
CREATE TABLE IF NOT EXISTS `sys_user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) NOT NULL COMMENT '登录账号',
  `password` varchar(100) NOT NULL COMMENT '密码',
  `name` varchar(50) NOT NULL COMMENT '真实姓名',
  `gender` varchar(10) DEFAULT NULL COMMENT '性别',
  `dept_name` varchar(50) DEFAULT NULL COMMENT '所属部门',
  `position` varchar(50) DEFAULT NULL COMMENT '职位',
  `role` varchar(20) DEFAULT '普通用户' COMMENT '角色',
  `status` varchar(20) DEFAULT '正常' COMMENT '状态',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `entry_date` date DEFAULT NULL COMMENT '入职日期',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户信息表';

-- 初始化测试用户 (密码均为 123456，此处存明文仅为测试，实际应存BCrypt等加密后密码)
INSERT INTO `sys_user` (`username`, `password`, `name`, `gender`, `dept_name`, `position`, `role`, `status`, `phone`, `entry_date`) VALUES
('admin', '123456', '系统管理员', '男', '管理层', 'CEO', '管理员', '正常', '13800000000', '2023-01-01'),
('chen', '123456', '陈经理', '男', '技术部', '技术总监', '管理员', '正常', '13888888001', '2025-01-01'),
('liu', '123456', '刘思彤', '女', '技术部', '高级开发工程师', '普通用户', '正常', '13999998002', '2025-03-15');

-- 2. 考勤表 (oa_attendance)
CREATE TABLE IF NOT EXISTS `oa_attendance` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `date` date NOT NULL COMMENT '考勤日期',
  `check_in` time DEFAULT NULL COMMENT '上班打卡时间',
  `check_out` time DEFAULT NULL COMMENT '下班打卡时间',
  `work_hours` decimal(4,2) DEFAULT '0.00' COMMENT '工作时长(小时)',
  `status` varchar(20) DEFAULT '正常' COMMENT '状态(正常/迟到/早退/缺卡)',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='考勤记录表';

-- 3. 审批表 (oa_approval)
CREATE TABLE IF NOT EXISTS `oa_approval` (
  `id` varchar(30) NOT NULL COMMENT '审批编号(如 AP20260511001)',
  `user_id` bigint NOT NULL COMMENT '申请人ID',
  `type` varchar(20) NOT NULL COMMENT '审批类型(请假/报销/出差等)',
  `title` varchar(100) NOT NULL COMMENT '审批标题',
  `reason` text COMMENT '申请事由',
  `status` varchar(20) DEFAULT '待审批' COMMENT '状态(待审批/已通过/已拒绝)',
  `apply_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '申请时间',
  `approve_time` datetime DEFAULT NULL COMMENT '处理时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审批流程表';

-- 4. 任务表 (oa_task)
CREATE TABLE IF NOT EXISTS `oa_task` (
  `id` varchar(30) NOT NULL COMMENT '任务编号',
  `title` varchar(100) NOT NULL COMMENT '任务名称',
  `project_name` varchar(100) DEFAULT NULL COMMENT '所属项目',
  `owner_id` bigint NOT NULL COMMENT '负责人ID',
  `priority` varchar(10) DEFAULT '中' COMMENT '优先级(高/中/低)',
  `deadline` date NOT NULL COMMENT '截止日期',
  `status` varchar(20) DEFAULT '待开始' COMMENT '状态(待开始/进行中/已完成)',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务分配表';

-- 5. 项目表 (oa_project)
CREATE TABLE IF NOT EXISTS `oa_project` (
  `id` varchar(30) NOT NULL COMMENT '项目编号',
  `name` varchar(100) NOT NULL COMMENT '项目名称',
  `manager_id` bigint NOT NULL COMMENT '项目负责人ID',
  `progress` int DEFAULT '0' COMMENT '当前进度(0-100)',
  `start_date` date DEFAULT NULL COMMENT '开始日期',
  `end_date` date DEFAULT NULL COMMENT '截止日期',
  `status` varchar(20) DEFAULT '进行中' COMMENT '状态(进行中/已结项)',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='项目管理表';
