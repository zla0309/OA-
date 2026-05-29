# 智能OA系统架构设计方案

---

## 文档控制页

### 版本记录表

| 版本号 | 日期 | 作者 | 审核人 | 变更说明 |
|--------|------|------|--------|----------|
| v0.1 | 2024-01-15 | 项目组 | - | 初稿起草，完成章节结构和大纲 |
| v0.2 | 2024-02-01 | 项目组 | - | 补充业务需求和功能清单 |
| v1.0 | 2024-03-15 | 项目组 | 张总 | 正式发布基线版本 |
| v1.1 | 2024-04-10 | 项目组 | - | 新增移动端功能架构（即时通讯、GPS定位打卡、注册模块、帮助与反馈、系统配置）；补充管理端审批链可视化、批量审批、实时搜索；补充双端数据互通机制、安全架构（私聊隐私隔离） |

---

## 目录

[TOC]

---

## 一、项目背景

基于已有的OA系统后端接口服务（Spring Boot + MySQL），需要开发移动端和管理后台前端，实现完整的办公自动化解决方案。

### 已完成组件

- **后端API服务**：Spring Boot 3.x + MyBatis，已实现52+个接口
- **数据库设计**：26张表
- **接口文档**：Knife4j在线文档
- **原型图**：管理后台HTML原型 + 移动端HTML原型

---

## 二、技术选型

### 2.1 移动端

| 类别 | 技术方案 |
|------|----------|
| 框架 | React Native via Expo |
| 开发语言 | TypeScript |
| 状态管理 | Zustand |
| 路由 | Expo Router |
| UI组件 | React Native Paper |
| 网络请求 | 原生fetch封装 |
| 本地存储 | AsyncStorage |
| 定位服务 | expo-location（GPS定位打卡） |
| 即时通讯 | WebSocket（长连接）+ 轮询机制（兜底） |

### 2.2 管理后台

| 类别 | 技术方案 |
|------|----------|
| 框架 | React 18 |
| 构建工具 | Vite 5.x |
| 语言 | TypeScript |
| 状态管理 | Redux Toolkit / Zustand |
| 路由 | React Router v6 |
| UI组件库 | Ant Design 5.x |
| 图表 | ECharts / Recharts |
| 图标 | @ant-design/icons |
| 请求库 | Axios |

### 2.3 后端服务

| 类别 | 技术方案 |
|------|----------|
| 框架 | Spring Boot 3.x |
| ORM | MyBatis |
| 数据库 | MySQL 8.0 |
| 构建工具 | Maven |
| 认证 | JWT |
| 接口文档 | Knife4j v4.x |
| 密码加密 | BCrypt |

### 2.4 共享依赖

| 类别 | 技术方案 |
|------|----------|
| 接口基地址 | http://localhost:8080 |
| 认证方式 | JWT Bearer Token |
| 数据格式 | JSON |

---

## 三、项目结构

### 3.1 后端项目结构（oa-backend）

```
oa-backend/
├── src/main/java/com/oa/
│   ├── controller/          # 控制器层
│   │   ├── UserController.java
│   │   ├── DepartmentController.java
│   │   └── ...
│   ├── service/             # 服务层
│   │   ├── UserService.java
│   │   ├── DepartmentService.java
│   │   └── ...
│   ├── mapper/              # 数据访问层
│   │   ├── UserMapper.java
│   │   ├── DepartmentMapper.java
│   │   └── ...
│   ├── entity/              # 实体类
│   │   ├── User.java
│   │   ├── Department.java
│   │   └── ...
│   ├── config/              # 配置类
│   │   ├── WebConfig.java
│   │   ├── MybatisConfig.java
│   │   └── ...
│   ├── common/              # 通用工具
│   │   ├── Result.java               # 统一响应体
│   │   ├── GlobalExceptionHandler.java  # 全局异常处理
│   │   └── JwtUtil.java              # JWT工具类
│   └── OaBackendApplication.java
├── src/main/resources/
│   ├── application.yml
│   ├── mapper/              # MyBatis XML映射文件
│   └── sql/                 # 数据库脚本
│       └── init.sql
└── pom.xml
```

### 3.2 移动端项目结构（expo-demo）

```
expo-demo/
├── app/                     # Expo Router页面（基于文件路由）
│   ├── _layout.tsx          # 根布局
│   ├── index.tsx            # 首页/登录页
│   ├── register.tsx         # 注册页（自动生成拼音账号）
│   ├── (tabs)/              # Tab导航组
│   │   ├── _layout.tsx      # Tab布局
│   │   ├── home.tsx         # 工作台
│   │   ├── message.tsx      # 消息中心
│   │   ├── approval.tsx     # 审批中心
│   │   └── mine.tsx         # 个人中心
│   ├── (stack)/             # Stack导航组
│   │   ├── _layout.tsx
│   │   ├── detail.tsx       # 详情页
│   │   ├── approval-form.tsx  # 审批表单
│   │   ├── settings.tsx     # 设置页
│   │   ├── chat.tsx         # 即时通讯聊天页
│   │   ├── feedback.tsx     # 帮助与反馈
│   │   ├── feedback-list.tsx  # 反馈列表
│   │   └── config.tsx       # 系统配置页
│   └── +html.tsx            # HTML页面（可选）
├── components/              # 公共组件
│   ├── common/              # 通用组件
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   └── Loading.tsx
│   ├── business/            # 业务组件
│   │   ├── ApprovalCard.tsx
│   │   ├── LeaveForm.tsx
│   │   ├── NoticeItem.tsx
│   │   ├── ChatMessage.tsx  # 聊天消息组件
│   │   ├── LocationPicker.tsx  # GPS定位组件
│   │   └── ...
│   └── layout/              # 布局组件
│       ├── Header.tsx
│       ├── TabBar.tsx
│       └── Empty.tsx
├── store/                   # Zustand状态管理
│   ├── authStore.ts         # 认证状态
│   ├── userStore.ts         # 用户信息
│   ├── messageStore.ts      # 消息状态
│   ├── approvalStore.ts     # 审批状态
│   ├── chatStore.ts         # 即时通讯状态
│   └── configStore.ts       # 系统配置状态
├── services/                # API服务层
│   ├── api.ts               # Axios实例配置
│   ├── auth.ts              # 认证相关接口
│   ├── user.ts              # 用户相关接口
│   ├── approval.ts          # 审批相关接口
│   ├── message.ts           # 消息相关接口
│   ├── chat.ts              # 即时通讯接口
│   ├── feedback.ts          # 反馈接口
│   ├── location.ts          # GPS定位接口
│   └── websocket.ts         # WebSocket服务
├── hooks/                   # 自定义Hooks
│   ├── useWebSocket.ts      # WebSocket连接Hook
│   ├── useLocation.ts       # GPS定位Hook
│   └── useAsyncRender.ts    # 异步渲染Hook
├── utils/                   # 工具函数
│   ├── storage.ts           # AsyncStorage封装
│   ├── request.ts           # 请求封装
│   ├── date.ts              # 日期处理
│   ├── validation.ts        # 表单验证
│   └── pinyin.ts            # 拼音转换工具
├── types/                   # TypeScript类型定义
│   ├── api.ts               # API响应类型
│   ├── user.ts              # 用户相关类型
│   ├── approval.ts          # 审批相关类型
│   ├── chat.ts              # 即时通讯类型
│   └── index.ts             # 公共类型导出
├── assets/                  # 静态资源
│   ├── images/
│   └── fonts/
├── app.json                 # Expo配置文件
├── package.json
└── tsconfig.json
```

### 3.3 管理后台项目结构（oa-admin）

```
oa-admin/
├── src/
│   ├── pages/                # 页面组件
│   │   ├── login/           # 登录页
│   │   │   └── Login.tsx
│   │   ├── dashboard/       # 仪表盘
│   │   │   └── Dashboard.tsx
│   │   ├── system/          # 系统管理
│   │   │   ├── user/        # 用户管理
│   │   │   │   ├── UserList.tsx
│   │   │   │   └── UserForm.tsx
│   │   │   ├── role/        # 角色管理
│   │   │   └── menu/        # 菜单管理
│   │   ├── approval/        # 审批管理
│   │   │   ├── LeaveApproval.tsx
│   │   │   ├── ExpenseApproval.tsx
│   │   │   ├── ApprovalChain.tsx    # 审批链流转可视化
│   │   │   └── BatchApproval.tsx    # 批量审批
│   │   ├── person/          # 个人中心
│   │   │   └── Profile.tsx
│   │   ├── report/          # 报表统计
│   │   │   └── Statistics.tsx
│   │   └── feedback/         # 移动端反馈管理
│   │       └── FeedbackList.tsx
│   ├── components/          # 公共组件
│   │   ├── common/          # 通用组件
│   │   │   ├── Table.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Form.tsx
│   │   │   ├── Upload.tsx
│   │   │   ├── Search.tsx
│   │   │   └── UserSearch.tsx   # 审批人实时搜索（拼音/汉字）
│   │   ├── layout/          # 布局组件
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Breadcrumb.tsx
│   │   │   └── Footer.tsx
│   │   └── business/         # 业务组件
│   │       ├── TreeSelect.tsx
│   │       ├── StatusTag.tsx
│   │       ├── ImagePreview.tsx
│   │       └── ApprovalFlow.tsx    # 审批流程图组件
│   ├── store/               # 状态管理
│   │   ├── store.ts         # Redux store配置
│   │   ├── authSlice.ts     # 认证状态
│   │   ├── userSlice.ts     # 用户状态
│   │   └── commonSlice.ts   # 公共状态
│   ├── services/            # API服务层
│   │   ├── request.ts       # Axios封装
│   │   ├── auth.ts          # 认证接口
│   │   ├── user.ts          # 用户接口
│   │   ├── department.ts    # 部门接口
│   │   ├── approval.ts       # 审批接口
│   │   └── feedback.ts       # 反馈接口
│   ├── router/              # 路由配置
│   │   ├── index.tsx        # 路由主文件
│   │   ├── routes.ts        # 路由配置
│   │   └── guards.ts        # 路由守卫
│   ├── utils/               # 工具函数
│   │   ├── storage.ts       # localStorage封装
│   │   ├── date.ts          # 日期格式化
│   │   ├── validate.ts      # 表单验证
│   │   ├── export.ts        # 导出功能
│   │   └── pinyin.ts        # 拼音搜索工具
│   ├── types/               # TypeScript类型
│   │   ├── api.d.ts         # API类型定义
│   │   ├── user.d.ts        # 用户类型
│   │   └── global.d.ts      # 全局类型
│   ├── styles/              # 样式文件
│   │   ├── global.less      # 全局样式
│   │   └── variables.less   # 样式变量
│   ├── App.tsx              # 应用入口
│   └── main.tsx             # 渲染入口
├── public/                   # 静态资源
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .env                      # 环境变量
```

---

## 四、架构设计

### 4.1 整体架构图

```mermaid
graph TD
    subgraph 前端展示层
        A[移动端 App<br/>React Native + Expo]
        B[管理后台 Web<br/>React + Ant Design]
    end
    
    subgraph API网关层
        C[Nginx<br/>反向代理/负载均衡]
    end
    
    subgraph 后端服务层
        D[Controller<br/>控制器层]
        E[Service<br/>服务层]
        F[Mapper<br/>数据访问层]
    end
    
    subgraph 实时通信层
        G[WebSocket服务<br/>即时通讯/推送]
    end
    
    subgraph 定位服务层
        H[GPS定位服务<br/>位置获取/打卡验证]
    end
    
    subgraph 数据层
        I[(MySQL 8.0<br/>关系型数据库)]
    end
    
    A -->|HTTP/HTTPS| C
    B -->|HTTP/HTTPS| C
    A -->|WebSocket长连接| G
    A -->|GPS定位请求| H
    C -->|代理分发| D
    D -->|业务调用| E
    E -->|数据操作| F
    F -->|SQL查询| I
    G -->|消息持久化| F
    H -->|位置验证| E
    
    style A fill:#e1f5fe
    style B fill:#e1f5fe
    style C fill:#fff3e0
    style D fill:#fff8e1
    style E fill:#fff8e1
    style F fill:#fff8e1
    style G fill:#fce4ec
    style H fill:#e8f5e9
    style I fill:#e8f5e9
```

**架构说明**：

- **WebSocket服务**：支撑即时通讯（私聊）功能，提供独立聊天通道，支持消息实时推送与历史消息拉取
- **GPS定位服务**：支撑移动端定位打卡功能，获取设备地理位置，验证打卡位置有效性
- **双端数据互通**：移动端与Web端共用同一后端服务，通过JWT统一认证，保证数据实时一致性

### 4.2 后端分层架构

```mermaid
graph LR
    subgraph 表示层
        A[Controller<br/>接收请求/返回响应]
    end
    
    subgraph 业务逻辑层
        B[Service<br/>业务处理/事务管理]
    end
    
    subgraph 数据访问层
        C[Mapper<br/>MyBatis映射]
    end
    
    subgraph 数据存储层
        D[(MySQL<br/>数据持久化)]
    end
    
    A -->|1. 调用| B
    B -->|2. 调用| C
    C -->|3. SQL| D
    D -->|4. 结果| C
    C -->|5. 结果| B
    B -->|6. 结果| A
    
    style A fill:#bbdefb
    style B fill:#c8e6c9
    style C fill:#ffe0b2
    style D fill:#d1c4e9
```

### 4.3 认证流程

```mermaid
sequenceDiagram
    participant U as 用户端
    participant F as 前端应用
    participant BE as 后端服务
    participant DB as 数据库
    
    U->>F: 输入用户名密码
    F->>BE: POST /api/auth/login
    BE->>DB: 验证用户凭证
    DB-->>BE: 用户信息
    BE->>BE: 生成JWT Token
    BE-->>F: { token, userInfo }
    F->>F: 存储Token到本地
    F-->>U: 登录成功，跳转首页
    
    Note over U,DB: 后续请求携带Token
    
    U->>F: 发起业务请求
    F->>BE: GET /api/xxx<br/>Authorization: Bearer {token}
    BE->>BE: JwtFilter拦截验证
    alt Token有效
        BE-->>F: 业务数据响应
        F-->>U: 展示数据
    else Token无效/过期
        BE-->>F: 401 Unauthorized
        F-->>U: 跳转登录页
    end
```

### 4.4 统一响应设计

```java
Result<T> {
    int code;           // 状态码
                        // 200 - 成功
                        // 400 - 参数错误/业务异常
                        // 401 - 未授权/Token无效
                        // 403 - 禁止访问/权限不足
                        // 404 - 资源不存在
                        // 500 - 系统内部错误
    
    String message;     // 提示信息，用于前端展示
    
    T data;             // 业务数据，泛型支持
    
    long timestamp;     // 时间戳，毫秒级
}
```

### 4.5 异常处理设计

```mermaid
graph TD
    A[请求进入] --> B{JwtFilter校验}
    B -->|Token无效| C[返回401]
    B -->|Token有效| D{业务处理}
    
    D --> E{异常捕获}
    E -->|BusinessException| F[记录业务日志<br/>返回400]
    E -->|UnauthorizedException| G[记录安全日志<br/>返回401]
    E -->|MethodArgumentNotValidException| H[参数校验失败<br/>返回400]
    E -->|BindException| I[参数绑定失败<br/>返回400]
    E -->|Exception| J[记录系统日志<br/>返回500]
    
    F --> K[统一响应格式]
    G --> K
    H --> K
    I --> K
    J --> K
    C --> K
    
    K --> L[JSON响应]
    
    style C fill:#ffcdd2
    style F fill:#ffecb3
    style G fill:#ffcdd2
    style H fill:#ffecb3
    style I fill:#ffecb3
    style J fill:#ef9a9a
```

### 4.6 双端数据互通机制

#### 4.6.1 数据同步架构

```mermaid
graph LR
    subgraph 移动端
        A[注册模块<br/>自动生成拼音账号]
        B[用户数据<br/>Zustand状态管理]
    end
    
    subgraph 后端服务
        C[用户服务<br/>统一数据源]
        D[审批服务]
        E[消息服务]
    end
    
    subgraph 管理端
        F[Web管理后台<br/>实时数据展示]
    end
    
    A -->|注册请求| C
    C -->|数据同步| B
    C -->|数据同步| F
    D -->|审批链可视化| F
    E -->|WebSocket推送| B
    E -->|轮询拉取| B
    
    style A fill:#e1f5fe
    style B fill:#e1f5fe
    style C fill:#fff8e1
    style D fill:#fff8e1
    style E fill:#fce4ec
    style F fill:#e8f5e9
```

#### 4.6.2 同步策略

| 同步场景 | 同步方式 | 实时性要求 |
|----------|----------|------------|
| 移动端注册 | 移动端发起 -> 后端处理 -> 管理端自动兜底 | 高 |
| 用户信息变更 | 后端统一更新 -> 双端拉取/推送 | 高 |
| 审批状态变更 | Web端操作 -> 后端处理 -> 移动端推送 | 高 |
| 消息推送 | WebSocket推送 + 轮询兜底 | 实时 |
| 审批人搜索 | 拼音/汉字混合搜索 -> 后端实时返回 | 高 |

#### 4.6.3 即时通讯数据流

```mermaid
sequenceDiagram
    participant M as 移动端
    participant WS as WebSocket服务
    participant BE as 后端服务
    participant DB as 数据库
    participant WEB as Web管理端
    
    Note over M: 用户登录建立WebSocket连接
    
    M->>WS: 建立长连接<br/>携带JWT认证
    WS->>BE: 验证Token
    
    Note over M: 发送私聊消息
    
    M->>WS: 发送消息<br/>{toUserId, content, timestamp}
    WS->>BE: 消息转发
    BE->>DB: 持久化消息
    DB-->>BE: 保存成功
    BE->>WS: 消息确认
    
    alt 目标用户在线
        WS-->>M: 消息已送达
        WS-->>WEB: 通过同一连接推送<br/>（Web端复用同一通道）
    else 目标用户离线
        WS-->>M: 消息已存储
        Note over WEB: Web端通过轮询<br/>或长连接接收消息
    end
    
    Note over M,WEB: 消息通道独立<br/>隐私隔离
```

#### 4.6.4 异步渲染保护机制

移动端采用async/await阻塞获取机制确保数据渲染完整性：

```
示例：审批详情加载
1. setLoading(true) - 显示加载状态
2. await approvalService.getDetail(id) - 阻塞等待详情
3. await approvalService.getApprovers(id) - 阻塞等待审批人
4. await approvalService.getHistory(id) - 阻塞等待历史记录
5. setLoading(false) - 数据就绪后关闭加载状态
```

---

## 五、数据库设计概述

### 5.1 设计原则

| 原则 | 说明 |
|------|------|
| 逻辑删除 | 所有表采用is_deleted字段标识删除状态，避免数据物理丢失 |
| 主键规范 | 主键使用BIGINT自增，支持ID生成器雪花算法扩展 |
| 审计字段 | 统一包含create_time、update_time字段 |
| 金额精度 | 金额字段使用DECIMAL(10,2)，保证精度 |
| 状态管理 | 状态字段使用TINYINT配合枚举值，便于扩展 |
| 索引设计 | 频繁查询字段建立索引，外键建立关联索引 |
| 命名规范 | 表名和字段名采用snake_case命名法 |

### 5.2 模块划分

| 模块 | 表数量 | 主要表 | 说明 |
|------|--------|--------|------|
| 系统管理 | 10 | sys_user、sys_role、sys_menu、sys_dept、sys_dict、sys_config、sys_log、sys_file、sys_notice、sys_dict_data | 用户、角色、权限、部门、系统配置 |
| 办公管理 | 9 | oa_attendance、oa_leave、oa_expense、oa_process_template、oa_approval、oa_project、oa_task、oa_meeting、oa_schedule | 考勤、审批流程、会议、任务、打卡定位 |
| 人事管理 | 2 | hr_employee、hr_employee_contract | 员工档案、劳动合同管理 |
| 业务管理 | 3 | oa_salary、oa_asset、oa_asset_record | 薪资管理、资产管理、领用记录 |
| 沟通协作 | 6 | oa_announcement、oa_announcement_read、oa_handover、oa_document、chat_message、feedback | 公告、工作交接、文档、即时聊天、反馈 |
| 系统支撑 | 3 | sys_user_config、faq、att_location | 用户个性化配置、常见问题、定位记录 |

**总计：33张表**

---

## 六、部署架构

### 6.1 开发环境

| 组件 | 技术方案 | 端口 |
|------|----------|------|
| 前端开发服务器 | Vite dev server | 5173 |
| 后端服务 | Spring Boot embedded Tomcat | 8080 |
| 数据库 | MySQL | 3306 |

开发模式采用前后端分离开发，通过CORS跨域配置解决本地开发问题。

### 6.2 生产部署（建议）

```mermaid
graph TB
    subgraph 用户访问层
        A[用户浏览器/APP]
    end
    
    subgraph 网络层
        B[DNS解析]
        C[CDN加速<br/>静态资源]
    end
    
    subgraph 负载层
        D[Nginx<br/>反向代理/负载均衡]
    end
    
    subgraph 应用层
        E[Nginx<br/>静态文件服务]
        F[后端服务集群<br/>Tomcat/Jetty]
    end
    
    subgraph 数据层
        G[(MySQL主库<br/>读写分离)]
        H[(MySQL从库<br/>读负载)]
        I[(Redis缓存<br/>Session/数据缓存)]
    end
    
    A --> B
    B --> C
    C --> D
    D -->|静态请求| E
    D -->|API请求| F
    F --> G
    F --> H
    F --> I
    
    style C fill:#e3f2fd
    style E fill:#e8f5e9
    style F fill:#fff8e1
    style G fill:#fce4ec
    style H fill:#fce4ec
    style I fill:#e1f5fe
```

**部署建议**：

- Nginx：处理静态资源、SSL termination、反向代理
- 后端服务：支持水平扩展，通过Nginx负载分发
- MySQL：主从复制实现读写分离，提升查询性能
- Redis：热点数据缓存、Session共享

---

## 七、安全设计

| 安全措施 | 实现方案 |
|----------|----------|
| 密码安全 | BCrypt不可逆加密，盐值自动生成，强度因子10 |
| 身份认证 | JWT无状态令牌，24小时有效期 |
| 登录保护 | 连续5次密码错误锁定账户10分钟 |
| XSS防护 | 输入数据HTML转义，输出内容安全过滤 |
| CSRF防护 | 请求携带CSRF Token验证 |
| SQL注入 | MyBatis参数化查询，禁止字符串拼接SQL |
| 数据安全 | 逻辑删除，数据不可物理删除 |
| 操作审计 | 关键业务操作记录操作日志，便于追溯 |
| 敏感数据 | 敏感字段加密存储，如手机号、身份证号 |
| 权限控制 | 基于RBAC模型的菜单权限和数据权限控制 |
| 私聊隐私隔离 | 即时通讯私聊通道独立隔离，基于发送方和接收方ID加密会话Key；消息仅对会话双方可见，后台管理员无权限查看私聊内容 |
| 定位数据保护 | GPS定位数据仅用于考勤打卡验证，不做持久化存储位置轨迹，数据最小化原则 |

---

## 八、接口规范

### 8.1 通信协议

系统应支持HTTP/HTTPS协议进行数据传输，生产环境应强制使用HTTPS。

### 8.2 数据格式

| 属性 | 要求 |
|------|------|
| 请求格式 | JSON |
| 响应格式 | JSON |
| 字符编码 | UTF-8 |

### 8.3 接口风格

系统应遵循RESTful API设计规范，使用HTTP方法表示操作类型：

| 方法 | 用途 | 示例 |
|------|------|------|
| GET | 查询资源 | GET /api/users |
| POST | 创建资源 | POST /api/users |
| PUT | 更新资源 | PUT /api/users/{id} |
| DELETE | 删除资源 | DELETE /api/users/{id} |

### 8.4 统一响应体

所有接口应返回统一响应格式：

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {},
  "timestamp": 1716201000000
}
```

### 8.5 状态码定义

| 状态码 | 含义 | 说明 |
|--------|------|------|
| 200 | 成功 | 请求处理成功 |
| 400 | 请求错误 | 参数错误或请求格式错误 |
| 401 | 未认证 | 未登录或JWT令牌无效 |
| 403 | 无权限 | 无访问该资源的权限 |
| 404 | 资源不存在 | 请求的资源不存在 |
| 500 | 服务器错误 | 服务器内部错误 |

### 8.6 认证机制

| 属性 | 要求 |
|------|------|
| 认证方式 | JWT Bearer Token |
| 请求头 | Authorization: Bearer {token} |
| 令牌有效期 | 24小时 |

### 8.7 接口文档

| 属性 | 要求 |
|------|------|
| 文档工具 | Knife4j v4.x |
| 访问地址 | /doc.html |

---

## 九、扩展规划

| 模块 | 规划内容 |
|------|----------|
| 移动端 | 集成极光推送，实现消息实时推送 |
| 移动端 | 集成微信/支付宝支付 |
| 管理后台 | 集成工作流引擎Activiti |
| 数据分析 | 引入BI工具，支持数据可视化报表 |
| 文档协作 | 集成在线文档服务 |
| 低代码 | 后续可扩展表单设计和流程配置能力 |

---

## 十、技术亮点

### 10.1 移动端技术亮点

| 特性 | 说明 |
|------|------|
| 异步渲染保护 | 采用async/await阻塞获取机制，确保依赖数据完整加载后再渲染，避免闪屏/白屏问题 |
| 双端强一致性 | 移动端与Web端共用后端接口，通过JWT统一认证，WebSocket实时推送，保证数据实时同步 |
| 键盘防遮挡 | 使用KeyboardAvoidingView组件，智能调整页面布局，确保输入框不被键盘遮挡 |
| 颜色语义化 | Tag/Badge组件根据数据类型自动匹配颜色语义（如状态-tag、计数-badge），提升可读性 |
| 灵活表单系统 | 表单提交后自动重置，强校验规则统一管理，支持动态表单扩展 |
| GPS定位打卡 | expo-location获取设备位置，验证打卡范围有效性，支持考勤范围配置，记录打卡经纬度和地址 |
| 即时通讯 | WebSocket长连接实现私聊，支持消息实时推送与历史消息拉取，轮询机制兜底，端到端加密 |
| 自动拼音账号 | 注册时根据姓名自动生成拼音账号，重名时尾部追加序号，便于记忆和检索 |
| 端到端加密聊天 | 私聊通道独立隔离，基于用户ID加密会话Key，消息仅对双方可见，后台无权限查看 |

### 10.2 管理端技术亮点

| 特性 | 说明 |
|------|------|
| 审批链流转可视化 | 图形化展示审批流程节点，支持查看当前审批状态、历史审批轨迹，审批进度一目了然 |
| 批量审批 | 支持多选批量处理审批单据，一键批量同意/拒绝，大幅提升审批效率 |
| 实时搜索 | 支持拼音/汉字混合搜索审批人、员工、部门，后端实时返回搜索结果，输入即搜 |
| 双端数据互通 | 移动端注册数据自动同步至管理端，管理端操作实时推送至移动端，数据100%一致 |
| 富文本表单 | 审批表单支持附件上传、意见填写等富文本编辑能力，支持图片预览 |
| 颜色语义化Tag | 状态标签根据数据类型自动配色，绿色=通过/正常，黄色=待处理，红色=拒绝，提升可读性 |
| 防串号编辑保护 | 账号字段编辑时锁定不可更改，防止后台误操作导致前端员工登录失败 |
| 双端智能兜底 | 移动端新增人员即使未填写职位和入职日期，管理端也能自动利用角色名和账号创建时间进行兜底展示 |

---

**文档版本**：v1.1

**编写日期**：2024年

**适用范围**：智能OA系统开发团队
