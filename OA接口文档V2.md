# 智能OA系统 API接口文档

## 基本信息

| 项目 | 说明 |
|------|------|
| 接口协议 | HTTP/HTTPS |
| 数据格式 | JSON |
| 字符编码 | UTF-8 |
| 访问地址 | http://localhost:8080 |
| 文档地址 | http://localhost:8080/doc.html |

## 版本记录

| 版本 | 日期 | 更新内容 | 作者 |
|------|------|----------|------|
| V1.0 | 2026-01-15 | 初始版本，包含V1版本接口（52+接口） | 开发团队 |
| V2.0 | 2026-06-01 | 新增V2版本接口（26个新接口），包含即时通讯、反馈、FAQ、账号安全等模块 | 开发团队 |

## 认证说明

除登录接口外，其他接口需要在请求头中携带Token进行身份认证。

```
Authorization: Bearer {token}
```

---

## 统一响应格式

### 成功响应

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {},
  "timestamp": 1779196647353
}
```

### 分页响应

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 100,
    "records": [],
    "current": 1,
    "size": 10,
    "pages": 10
  },
  "timestamp": 1779196647353
}
```

### 错误响应

```json
{
  "code": 400,
  "message": "参数错误",
  "data": null,
  "timestamp": 1779196647353
}
```

---

## 错误码

| 错误码 | 说明 |
|--------|------|
| 200 | 操作成功 |
| 400 | 参数错误 |
| 401 | 未授权（Token无效或已过期） |
| 403 | 禁止访问（无权限） |
| 404 | 资源不存在 |
| 500 | 系统错误 |

---

## 枚举值说明

### 用户状态 (UserStatus)

| 值 | 说明 |
|----|------|
| 0 | 禁用 |
| 1 | 正常 |

### 性别 (Gender)

| 值 | 说明 |
|----|------|
| 0 | 女 |
| 1 | 男 |

### 审批类型 (ApprovalType)

| 值 | 说明 |
|----|------|
| leave | 请假 |
| expense | 报销 |
| travel | 出差 |
| overtime | 加班 |
| purchase | 采购 |
| seal | 用章 |

### 审批状态 (ApprovalStatus)

| 值 | 说明 |
|----|------|
| pending | 待审批 |
| approved | 已通过 |
| rejected | 已拒绝 |
| cancelled | 已撤销 |

### 任务状态 (TaskStatus)

| 值 | 说明 |
|----|------|
| pending | 待处理 |
| in_progress | 进行中 |
| completed | 已完成 |

### 资产状态 (AssetStatus)

| 值 | 说明 |
|----|------|
| idle | 空闲 |
| in_use | 使用中 |
| maintenance | 维修中 |
| scrapped | 已报废 |

### 考勤状态 (AttendanceStatus)

| 值 | 说明 |
|----|------|
| normal | 正常 |
| late | 迟到 |
| early | 早退 |
| late_early | 迟到早退 |
| absent | 缺勤 |
| leave | 请假 |

### 合同类型 (ContractType)

| 值 | 说明 |
|----|------|
| labor | 劳动合同 |
| intern | 实习合同 |
| outsource | 外包合同 |

### 薪资状态 (SalaryStatus)

| 值 | 说明 |
|----|------|
| draft | 草稿 |
| paid | 已发放 |

### 公告类型 (NoticeType)

| 值 | 说明 |
|----|------|
| announce | 系统公告 |
| notice | 通知 |
| policy | 政策制度 |

---

## 认证模块

### 用户登录

- **接口地址：** `POST /api/v1/auth/login`
- **接口说明：** 用户登录系统，获取访问令牌

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| username | String | 是 | 用户名，4-20字符 |
| password | String | 是 | 密码，8-50字符 |

**请求示例：**

```json
{
  "username": "admin",
  "password": "admin123"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzM4NCJ9.eyJ1c2VySWQiOjEsInVzZXJuYW1lIjoiYWRtaW4iLCJpYXQiOjE3NzkxOTY2NDMsImV4cCI6MTc3OTIwMDg0M30.abc123...",
    "refreshToken": "eyJhbGciOiJIUzM4NCJ9...",
    "tokenType": "Bearer",
    "userId": 1,
    "username": "admin",
    "realName": "系统管理员",
    "roleCode": "ROLE_ADMIN",
    "roleName": "系统管理员"
  },
  "timestamp": 1779196647353
}
```

---

### 用户登出

- **接口地址：** `POST /api/v1/auth/logout`
- **接口说明：** 用户登出系统，使当前Token失效

**请求头：**

```
Authorization: Bearer {token}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "登出成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

## 系统管理模块

### 用户管理

#### 获取用户列表

- **接口地址：** `GET /api/v1/system/users`
- **接口说明：** 分页获取用户列表，支持关键词搜索

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |
| keyword | String | 否 | - | 搜索关键词（用户名/真实姓名/手机号） |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 50,
    "records": [
      {
        "id": 1,
        "empNo": "10001",
        "username": "admin",
        "realName": "系统管理员",
        "nickname": null,
        "gender": 1,
        "mobile": "13800138000",
        "email": "admin@oa.com",
        "deptId": 1,
        "deptName": "技术部",
        "positionId": 1,
        "positionName": "系统管理员",
        "status": 1,
        "entryDate": "2026-05-19",
        "lastLoginTime": "2026-05-19T21:59:43"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 5
  },
  "timestamp": 1779196647353
}
```

---

#### 获取用户详情

- **接口地址：** `GET /api/v1/system/users/{id}`
- **接口说明：** 根据用户ID获取用户详细信息

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 用户ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "id": 1,
    "empNo": "10001",
    "username": "admin",
    "realName": "系统管理员",
    "nickname": null,
    "gender": 1,
    "mobile": "13800138000",
    "email": "admin@oa.com",
    "deptId": 1,
    "deptName": "技术部",
    "positionId": 1,
    "positionName": "系统管理员",
    "status": 1,
    "entryDate": "2026-05-19",
    "lastLoginTime": "2026-05-19T21:59:43",
    "createTime": "2026-05-19T10:00:00"
  },
  "timestamp": 1779196647353
}
```

---

#### 创建用户

- **接口地址：** `POST /api/v1/system/users`
- **接口说明：** 创建新用户

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| empNo | String | 是 | 员工工号 |
| username | String | 是 | 用户名，4-20字符 |
| password | String | 否 | 密码，不填则使用默认密码123456 |
| realName | String | 是 | 真实姓名 |
| gender | Integer | 否 | 性别：0-女，1-男 |
| mobile | String | 是 | 手机号 |
| email | String | 否 | 邮箱 |
| deptId | Long | 是 | 部门ID |
| positionId | Long | 否 | 岗位ID |
| roleIds | List | 否 | 角色ID列表 |
| entryDate | String | 否 | 入职日期，格式：yyyy-MM-dd |
| status | Integer | 否 | 状态：0-禁用，1-正常，默认1 |

**请求示例：**

```json
{
  "empNo": "E1001",
  "username": "zhangsan",
  "realName": "张三",
  "mobile": "13800138000",
  "email": "zhangsan@example.com",
  "deptId": 1,
  "positionId": 1,
  "gender": 1,
  "status": 1
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 10,
    "empNo": "E1001",
    "username": "zhangsan"
  },
  "timestamp": 1779196647353
}
```

---

#### 更新用户

- **接口地址：** `PUT /api/v1/system/users/{id}`
- **接口说明：** 更新用户信息

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 用户ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| realName | String | 否 | 真实姓名 |
| gender | Integer | 否 | 性别：0-女，1-男 |
| mobile | String | 否 | 手机号 |
| email | String | 否 | 邮箱 |
| deptId | Long | 否 | 部门ID |
| positionId | Long | 否 | 岗位ID |
| roleIds | List | 否 | 角色ID列表 |
| status | Integer | 否 | 状态：0-禁用，1-正常 |

**请求示例：**

```json
{
  "realName": "张三",
  "mobile": "13900139000",
  "email": "zhangsan_new@example.com",
  "deptId": 2,
  "status": 1
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 删除用户

- **接口地址：** `DELETE /api/v1/system/users/{id}`
- **接口说明：** 删除用户（逻辑删除，将用户状态置为禁用）

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 用户ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 重置密码

- **接口地址：** `POST /api/v1/system/users/{id}/reset-password`
- **接口说明：** 重置用户密码为默认密码123456

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 用户ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "密码重置成功",
  "data": {
    "newPassword": "123456"
  },
  "timestamp": 1779196647353
}
```

---

### 部门管理

#### 获取部门树

- **接口地址：** `GET /api/v1/system/departments/tree`
- **接口说明：** 获取完整的部门树形结构

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "id": 1,
      "deptCode": "D001",
      "deptName": "总公司",
      "parentId": 0,
      "level": 1,
      "leaderId": null,
      "sort": 1,
      "status": 1,
      "children": [
        {
          "id": 2,
          "deptCode": "D002",
          "deptName": "技术部",
          "parentId": 1,
          "level": 2,
          "leaderId": 1,
          "sort": 1,
          "status": 1,
          "children": []
        }
      ]
    }
  ],
  "timestamp": 1779196647353
}
```

---

#### 获取部门列表

- **接口地址：** `GET /api/v1/system/departments`
- **接口说明：** 获取部门列表（扁平结构）

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| keyword | String | 否 | - | 搜索关键词 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "id": 1,
      "deptCode": "D001",
      "deptName": "总公司",
      "parentId": 0,
      "level": 1,
      "leaderId": null,
      "sort": 1,
      "status": 1
    },
    {
      "id": 2,
      "deptCode": "D002",
      "deptName": "技术部",
      "parentId": 1,
      "level": 2,
      "leaderId": 1,
      "sort": 1,
      "status": 1
    }
  ],
  "timestamp": 1779196647353
}
```

---

#### 创建部门

- **接口地址：** `POST /api/v1/system/departments`
- **接口说明：** 创建新部门

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| deptCode | String | 是 | 部门编码 |
| deptName | String | 是 | 部门名称 |
| parentId | Long | 否 | 父部门ID，根部门为0 |
| leaderId | Long | 否 | 部门负责人ID |
| sort | Integer | 否 | 排序号 |
| status | Integer | 否 | 状态：0-禁用，1-正常，默认1 |

**请求示例：**

```json
{
  "deptCode": "D003",
  "deptName": "市场部",
  "parentId": 1,
  "leaderId": 2,
  "sort": 3,
  "status": 1
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 3,
    "deptCode": "D003",
    "deptName": "市场部"
  },
  "timestamp": 1779196647353
}
```

---

#### 更新部门

- **接口地址：** `PUT /api/v1/system/departments/{id}`
- **接口说明：** 更新部门信息

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 部门ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| deptName | String | 否 | 部门名称 |
| leaderId | Long | 否 | 部门负责人ID |
| sort | Integer | 否 | 排序号 |
| status | Integer | 否 | 状态：0-禁用，1-正常 |

**请求示例：**

```json
{
  "deptName": "市场运营部",
  "leaderId": 3,
  "sort": 2
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 删除部门

- **接口地址：** `DELETE /api/v1/system/departments/{id}`
- **接口说明：** 删除部门（需确保该部门下没有子部门和用户）

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 部门ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

### 角色管理

#### 获取角色列表

- **接口地址：** `GET /api/v1/system/roles`
- **接口说明：** 分页获取角色列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |
| roleName | String | 否 | - | 角色名称 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 4,
    "records": [
      {
        "id": 1,
        "roleCode": "ROLE_ADMIN",
        "roleName": "系统管理员",
        "description": "拥有系统所有权限",
        "status": 1,
        "sort": 1
      },
      {
        "id": 2,
        "roleCode": "ROLE_MANAGER",
        "roleName": "部门经理",
        "description": "可管理部门内数据",
        "status": 1,
        "sort": 2
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 1
  },
  "timestamp": 1779196647353
}
```

---

#### 获取所有角色

- **接口地址：** `GET /api/v1/system/roles/all`
- **接口说明：** 获取所有角色（不分页）

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "id": 1,
      "roleCode": "ROLE_ADMIN",
      "roleName": "系统管理员"
    },
    {
      "id": 2,
      "roleCode": "ROLE_MANAGER",
      "roleName": "部门经理"
    },
    {
      "id": 3,
      "roleCode": "ROLE_EMPLOYEE",
      "roleName": "普通员工"
    }
  ],
  "timestamp": 1779196647353
}
```

---

#### 创建角色

- **接口地址：** `POST /api/v1/system/roles`
- **接口说明：** 创建新角色

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| roleCode | String | 是 | 角色编码 |
| roleName | String | 是 | 角色名称 |
| description | String | 否 | 角色描述 |
| sort | Integer | 否 | 排序号 |
| status | Integer | 否 | 状态：0-禁用，1-正常，默认1 |

**请求示例：**

```json
{
  "roleCode": "ROLE_TESTER",
  "roleName": "测试员",
  "description": "负责系统测试工作",
  "sort": 4,
  "status": 1
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 5,
    "roleCode": "ROLE_TESTER",
    "roleName": "测试员"
  },
  "timestamp": 1779196647353
}
```

---

#### 更新角色

- **接口地址：** `PUT /api/v1/system/roles/{id}`
- **接口说明：** 更新角色信息

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 角色ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| roleName | String | 否 | 角色名称 |
| description | String | 否 | 角色描述 |
| sort | Integer | 否 | 排序号 |
| status | Integer | 否 | 状态：0-禁用，1-正常 |

**请求示例：**

```json
{
  "roleName": "高级测试员",
  "description": "负责系统测试及质量把控",
  "status": 1
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 删除角色

- **接口地址：** `DELETE /api/v1/system/roles/{id}`
- **接口说明：** 删除角色

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 角色ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 分配权限

- **接口地址：** `POST /api/v1/system/roles/{id}/permissions`
- **接口说明：** 为角色分配权限

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 角色ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| permissionIds | List | 是 | 权限ID列表 |

**请求示例：**

```json
{
  "permissionIds": [1, 2, 3, 5, 8, 10]
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "权限分配成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 获取角色权限

- **接口地址：** `GET /api/v1/system/roles/{id}/permissions`
- **接口说明：** 获取指定角色的所有权限

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 角色ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [1, 2, 3, 5, 8, 10],
  "timestamp": 1779196647353
}
```

---

### 权限管理

#### 获取权限树

- **接口地址：** `GET /api/v1/system/permissions/tree`
- **接口说明：** 获取完整的权限树形结构

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "id": 1,
      "parentId": 0,
      "permissionCode": "dashboard",
      "permissionName": "仪表盘",
      "permissionType": "menu",
      "routePath": "/dashboard",
      "component": "Dashboard/index",
      "icon": "dashboard",
      "sort": 1,
      "status": 1,
      "children": [
        {
          "id": 2,
          "parentId": 1,
          "permissionCode": "dashboard:view",
          "permissionName": "查看仪表盘",
          "permissionType": "button",
          "sort": 1,
          "status": 1,
          "children": []
        }
      ]
    }
  ],
  "timestamp": 1779196647353
}
```

---

#### 获取所有权限

- **接口地址：** `GET /api/v1/system/permissions`
- **接口说明：** 获取所有权限列表（扁平结构）

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "id": 1,
      "parentId": 0,
      "permissionCode": "dashboard",
      "permissionName": "仪表盘",
      "permissionType": "menu"
    },
    {
      "id": 2,
      "parentId": 1,
      "permissionCode": "dashboard:view",
      "permissionName": "查看仪表盘",
      "permissionType": "button"
    }
  ],
  "timestamp": 1779196647353
}
```

---

#### 创建权限

- **接口地址：** `POST /api/v1/system/permissions`
- **接口说明：** 创建新权限

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| parentId | Long | 否 | 父权限ID，根权限为0 |
| permissionCode | String | 是 | 权限编码 |
| permissionName | String | 是 | 权限名称 |
| permissionType | String | 否 | 权限类型：menu-菜单，button-按钮 |
| routePath | String | 否 | 路由路径 |
| component | String | 否 | 组件路径 |
| icon | String | 否 | 图标 |
| sort | Integer | 否 | 排序号 |
| status | Integer | 否 | 状态：0-禁用，1-正常，默认1 |

**请求示例：**

```json
{
  "parentId": 1,
  "permissionCode": "dashboard:export",
  "permissionName": "导出数据",
  "permissionType": "button",
  "sort": 2,
  "status": 1
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 10,
    "permissionCode": "dashboard:export",
    "permissionName": "导出数据"
  },
  "timestamp": 1779196647353
}
```

---

#### 更新权限

- **接口地址：** `PUT /api/v1/system/permissions/{id}`
- **接口说明：** 更新权限信息

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 权限ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| permissionName | String | 否 | 权限名称 |
| routePath | String | 否 | 路由路径 |
| component | String | 否 | 组件路径 |
| icon | String | 否 | 图标 |
| sort | Integer | 否 | 排序号 |
| status | Integer | 否 | 状态：0-禁用，1-正常 |

**请求示例：**

```json
{
  "permissionName": "导出统计报表",
  "icon": "download",
  "sort": 3
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 删除权限

- **接口地址：** `DELETE /api/v1/system/permissions/{id}`
- **接口说明：** 删除权限（需确保没有子权限）

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 权限ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

## 办公管理模块

### 考勤管理

#### 上班打卡

- **接口地址：** `POST /api/v1/office/attendance/clock-in`
- **接口说明：** 员工上班打卡

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| latitude | Double | 否 | 纬度坐标 |
| longitude | Double | 否 | 经度坐标 |
| location | String | 否 | 打卡位置描述 |
| device | String | 否 | 打卡设备信息 |

**请求示例：**

```json
{
  "latitude": 31.230416,
  "longitude": 121.473701,
  "location": "上海市浦东新区",
  "device": "iPhone 15 Pro"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "clockInTime": "09:00:00",
    "message": "上班打卡成功"
  },
  "timestamp": 1779196647353
}
```

---

#### 下班打卡

- **接口地址：** `POST /api/v1/office/attendance/clock-out`
- **接口说明：** 员工下班打卡

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| latitude | Double | 否 | 纬度坐标 |
| longitude | Double | 否 | 经度坐标 |
| location | String | 否 | 打卡位置描述 |
| device | String | 否 | 打卡设备信息 |

**请求示例：**

```json
{
  "latitude": 31.230416,
  "longitude": 121.473701,
  "location": "上海市浦东新区",
  "device": "iPhone 15 Pro"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "clockOutTime": "18:00:00",
    "workHours": 9.0,
    "message": "下班打卡成功"
  },
  "timestamp": 1779196647353
}
```

---

#### 我的考勤记录

- **接口地址：** `GET /api/v1/office/attendance/my-records`
- **接口说明：** 获取当前用户的考勤记录

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| startDate | String | 否 | 本月第一天 | 开始日期，格式：yyyy-MM-dd |
| endDate | String | 否 | 当前日期 | 结束日期，格式：yyyy-MM-dd |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 20,
    "records": [
      {
        "id": 1,
        "userId": 1,
        "userName": "张三",
        "date": "2026-05-19",
        "clockInTime": "09:00:00",
        "clockOutTime": "18:00:00",
        "workHours": 9.0,
        "status": "normal",
        "remark": null
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 2
  },
  "timestamp": 1779196647353
}
```

---

#### 考勤统计

- **接口地址：** `GET /api/v1/office/attendance/stats`
- **接口说明：** 获取当前用户的考勤统计

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| startDate | String | 否 | 本月第一天 | 开始日期，格式：yyyy-MM-dd |
| endDate | String | 否 | 当前日期 | 结束日期，格式：yyyy-MM-dd |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "totalDays": 20,
    "normalDays": 18,
    "lateDays": 1,
    "earlyDays": 0,
    "absentDays": 1,
    "leaveDays": 0,
    "totalWorkHours": 160.0,
    "actualWorkHours": 152.0
  },
  "timestamp": 1779196647353
}
```

---

### 审批管理

#### 获取审批列表

- **接口地址：** `GET /api/v1/office/approvals`
- **接口说明：** 分页获取审批列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| type | String | 否 | - | 审批类型：leave/expense/travel/overtime/purchase/seal |
| status | String | 否 | - | 审批状态：pending/approved/rejected/cancelled |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 15,
    "records": [
      {
        "id": 1,
        "approvalNo": "APR1779199000000",
        "type": "leave",
        "title": "年假申请",
        "status": "pending",
        "applicantId": 2,
        "applicantName": "张三",
        "deptId": 2,
        "deptName": "技术部",
        "createTime": "2026-05-19T10:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 2
  },
  "timestamp": 1779196647353
}
```

---

#### 提交审批

- **接口地址：** `POST /api/v1/office/approvals`
- **接口说明：** 提交新的审批申请

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| type | String | 是 | 审批类型：leave/expense/travel/overtime/purchase/seal |
| title | String | 是 | 审批标题 |
| content | Object | 是 | 审批内容（JSON对象，结构因类型不同而异） |
| deptId | Long | 否 | 所属部门ID |

**请求示例（请假审批）：**

```json
{
  "type": "leave",
  "title": "年假申请",
  "content": {
    "leaveType": "annual",
    "startDate": "2026-05-20",
    "endDate": "2026-05-22",
    "days": 3,
    "reason": "个人事务"
  },
  "deptId": 1
}
```

**请求示例（报销审批）：**

```json
{
  "type": "expense",
  "title": "差旅费报销",
  "content": {
    "amount": 1500.00,
    "category": "travel",
    "expenseDate": "2026-05-15",
    "description": "上海出差费用",
    "receipts": ["receipt1.jpg", "receipt2.jpg"]
  },
  "deptId": 1
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "提交成功",
  "data": {
    "id": 10,
    "approvalNo": "APR1779199000000",
    "status": "pending"
  },
  "timestamp": 1779196647353
}
```

---

#### 审批通过

- **接口地址：** `PUT /api/v1/office/approvals/{id}/approve`
- **接口说明：** 审批通过

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 审批ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| comment | String | 否 | 审批意见 |

**请求示例：**

```json
{
  "comment": "同意申请，请注意按时返回"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "审批通过",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 审批拒绝

- **接口地址：** `PUT /api/v1/office/approvals/{id}/reject`
- **接口说明：** 审批拒绝

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 审批ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| reason | String | 是 | 拒绝原因 |

**请求示例：**

```json
{
  "reason": "申请理由不充分，请补充相关材料"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "审批已拒绝",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 撤销审批

- **接口地址：** `PUT /api/v1/office/approvals/{id}/cancel`
- **接口说明：** 申请人撤销审批

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 审批ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| reason | String | 否 | 撤销原因 |

**请求示例：**

```json
{
  "reason": "情况有变，无需审批"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "撤销成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 待办列表

- **接口地址：** `GET /api/v1/office/approvals/todos`
- **接口说明：** 获取当前用户待审批的列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 3,
    "records": [
      {
        "id": 5,
        "approvalNo": "APR1779199000005",
        "type": "leave",
        "title": "病假申请",
        "status": "pending",
        "applicantId": 3,
        "applicantName": "李四",
        "deptName": "市场部",
        "createTime": "2026-05-19T14:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 1
  },
  "timestamp": 1779196647353
}
```

---

### 任务管理

#### 获取任务列表

- **接口地址：** `GET /api/v1/office/tasks`
- **接口说明：** 分页获取任务列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| status | String | 否 | - | 任务状态：pending/in_progress/completed |
| projectId | Long | 否 | - | 项目ID |
| assigneeId | Long | 否 | - | 负责人ID |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 20,
    "records": [
      {
        "id": 1,
        "title": "完成月度报表",
        "description": "整理本月销售数据并生成报表",
        "projectId": 1,
        "projectName": "Q2销售项目",
        "assigneeId": 2,
        "assigneeName": "张三",
        "creatorId": 1,
        "creatorName": "系统管理员",
        "priority": "high",
        "status": "in_progress",
        "dueDate": "2026-05-25",
        "createTime": "2026-05-19T10:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 2
  },
  "timestamp": 1779196647353
}
```

---

#### 创建任务

- **接口地址：** `POST /api/v1/office/tasks`
- **接口说明：** 创建新任务

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| title | String | 是 | 任务标题 |
| description | String | 否 | 任务描述 |
| projectId | Long | 否 | 项目ID |
| assigneeId | Long | 否 | 负责人ID |
| priority | String | 否 | 优先级：low/medium/high |
| dueDate | String | 否 | 截止日期，格式：yyyy-MM-dd |

**请求示例：**

```json
{
  "title": "完成月度报表",
  "description": "整理本月销售数据并生成报表",
  "projectId": 1,
  "assigneeId": 2,
  "priority": "high",
  "dueDate": "2026-05-25"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 10,
    "title": "完成月度报表"
  },
  "timestamp": 1779196647353
}
```

---

#### 更新任务

- **接口地址：** `PUT /api/v1/office/tasks/{id}`
- **接口说明：** 更新任务信息

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 任务ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| title | String | 否 | 任务标题 |
| description | String | 否 | 任务描述 |
| assigneeId | Long | 否 | 负责人ID |
| priority | String | 否 | 优先级：low/medium/high |
| dueDate | String | 否 | 截止日期，格式：yyyy-MM-dd |
| status | String | 否 | 状态：pending/in_progress/completed |

**请求示例：**

```json
{
  "title": "完成月度报表（修订版）",
  "priority": "medium",
  "status": "in_progress"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 删除任务

- **接口地址：** `DELETE /api/v1/office/tasks/{id}`
- **接口说明：** 删除任务

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 任务ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

### 项目管理

#### 获取项目列表

- **接口地址：** `GET /api/v1/office/projects`
- **接口说明：** 分页获取项目列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| status | String | 否 | - | 项目状态 |
| keyword | String | 否 | - | 搜索关键词 |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 5,
    "records": [
      {
        "id": 1,
        "projectCode": "P2026001",
        "projectName": "Q2销售项目",
        "description": "Q2季度销售目标达成项目",
        "managerId": 1,
        "managerName": "系统管理员",
        "startDate": "2026-04-01",
        "endDate": "2026-06-30",
        "status": "in_progress",
        "createTime": "2026-03-25T10:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 1
  },
  "timestamp": 1779196647353
}
```

---

#### 创建项目

- **接口地址：** `POST /api/v1/office/projects`
- **接口说明：** 创建新项目

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| projectName | String | 是 | 项目名称 |
| projectCode | String | 是 | 项目编码 |
| description | String | 否 | 项目描述 |
| managerId | Long | 是 | 项目经理ID |
| startDate | String | 是 | 开始日期，格式：yyyy-MM-dd |
| endDate | String | 否 | 结束日期，格式：yyyy-MM-dd |

**请求示例：**

```json
{
  "projectName": "新产品研发项目",
  "projectCode": "P2026002",
  "description": "新产品研发及上线计划",
  "managerId": 2,
  "startDate": "2026-06-01",
  "endDate": "2026-12-31"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 6,
    "projectName": "新产品研发项目"
  },
  "timestamp": 1779196647353
}
```

---

#### 更新项目

- **接口地址：** `PUT /api/v1/office/projects/{id}`
- **接口说明：** 更新项目信息

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 项目ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| projectName | String | 否 | 项目名称 |
| description | String | 否 | 项目描述 |
| managerId | Long | 否 | 项目经理ID |
| endDate | String | 否 | 结束日期，格式：yyyy-MM-dd |
| status | String | 否 | 项目状态 |

**请求示例：**

```json
{
  "projectName": "新产品研发项目（修订）",
  "status": "in_progress"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

### 会议管理

#### 获取会议列表

- **接口地址：** `GET /api/v1/collaboration/meetings`
- **接口说明：** 分页获取会议列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| startDate | String | 否 | - | 开始日期，格式：yyyy-MM-dd |
| endDate | String | 否 | - | 结束日期，格式：yyyy-MM-dd |
| keyword | String | 否 | - | 搜索关键词 |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 8,
    "records": [
      {
        "id": 1,
        "title": "周例会",
        "startTime": "2026-05-20 10:00:00",
        "endTime": "2026-05-20 11:00:00",
        "location": "会议室A",
        "description": "本周工作总结与下周计划",
        "organizerId": 1,
        "organizerName": "系统管理员",
        "participantIds": "1,2,3",
        "participantNames": "系统管理员,张三,李四",
        "status": "scheduled",
        "createTime": "2026-05-19T15:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 1
  },
  "timestamp": 1779196647353
}
```

---

#### 创建会议

- **接口地址：** `POST /api/v1/collaboration/meetings`
- **接口说明：** 创建新会议

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| title | String | 是 | 会议标题 |
| startTime | String | 是 | 开始时间，格式：yyyy-MM-dd HH:mm:ss |
| endTime | String | 是 | 结束时间，格式：yyyy-MM-dd HH:mm:ss |
| location | String | 否 | 会议地点 |
| description | String | 否 | 会议描述 |
| participantIds | String | 否 | 参会人员ID，逗号分隔 |

**请求示例：**

```json
{
  "title": "周例会",
  "startTime": "2026-05-20 10:00:00",
  "endTime": "2026-05-20 11:00:00",
  "location": "会议室A",
  "description": "本周工作总结与下周计划",
  "participantIds": "1,2,3"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 5,
    "title": "周例会"
  },
  "timestamp": 1779196647353
}
```

---

#### 更新会议

- **接口地址：** `PUT /api/v1/collaboration/meetings/{id}`
- **接口说明：** 更新会议信息

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 会议ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| title | String | 否 | 会议标题 |
| startTime | String | 否 | 开始时间，格式：yyyy-MM-dd HH:mm:ss |
| endTime | String | 否 | 结束时间，格式：yyyy-MM-dd HH:mm:ss |
| location | String | 否 | 会议地点 |
| description | String | 否 | 会议描述 |
| participantIds | String | 否 | 参会人员ID，逗号分隔 |

**请求示例：**

```json
{
  "title": "部门周例会",
  "location": "会议室B",
  "participantIds": "1,2,3,4"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 删除会议

- **接口地址：** `DELETE /api/v1/collaboration/meetings/{id}`
- **接口说明：** 删除会议

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 会议ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 取消会议

- **接口地址：** `POST /api/v1/collaboration/meetings/{id}/cancel`
- **接口说明：** 取消会议

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 会议ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "会议已取消",
  "data": null,
  "timestamp": 1779196647353
}
```

---

### 日程管理

#### 获取日程列表

- **接口地址：** `GET /api/v1/office/schedules`
- **接口说明：** 分页获取日程列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| startDate | String | 否 | - | 开始日期，格式：yyyy-MM-dd |
| endDate | String | 否 | - | 结束日期，格式：yyyy-MM-dd |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 10,
    "records": [
      {
        "id": 1,
        "title": "客户拜访",
        "content": "拜访重要客户",
        "startTime": "2026-05-21 14:00:00",
        "endTime": "2026-05-21 16:00:00",
        "location": "客户公司",
        "reminder": 15,
        "color": "#1890ff",
        "userId": 1,
        "createTime": "2026-05-19T10:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 1
  },
  "timestamp": 1779196647353
}
```

---

#### 创建日程

- **接口地址：** `POST /api/v1/office/schedules`
- **接口说明：** 创建新日程

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| title | String | 是 | 日程标题 |
| content | String | 否 | 日程内容 |
| startTime | String | 是 | 开始时间，格式：yyyy-MM-dd HH:mm:ss |
| endTime | String | 是 | 结束时间，格式：yyyy-MM-dd HH:mm:ss |
| location | String | 否 | 日程地点 |
| reminder | Integer | 否 | 提前提醒分钟数 |
| color | String | 否 | 日程颜色 |

**请求示例：**

```json
{
  "title": "客户拜访",
  "content": "拜访重要客户",
  "startTime": "2026-05-21 14:00:00",
  "endTime": "2026-05-21 16:00:00",
  "location": "客户公司",
  "reminder": 15,
  "color": "#1890ff"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 5,
    "title": "客户拜访"
  },
  "timestamp": 1779196647353
}
```

---

#### 更新日程

- **接口地址：** `PUT /api/v1/office/schedules/{id}`
- **接口说明：** 更新日程信息

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 日程ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| title | String | 否 | 日程标题 |
| content | String | 否 | 日程内容 |
| startTime | String | 否 | 开始时间，格式：yyyy-MM-dd HH:mm:ss |
| endTime | String | 否 | 结束时间，格式：yyyy-MM-dd HH:mm:ss |
| location | String | 否 | 日程地点 |
| reminder | Integer | 否 | 提前提醒分钟数 |
| color | String | 否 | 日程颜色 |

**请求示例：**

```json
{
  "title": "重要客户拜访",
  "endTime": "2026-05-21 17:00:00",
  "reminder": 30
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 删除日程

- **接口地址：** `DELETE /api/v1/office/schedules/{id}`
- **接口说明：** 删除日程

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 日程ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

## 人事管理模块

### 合同管理

#### 获取合同列表

- **接口地址：** `GET /api/v1/hr/contracts`
- **接口说明：** 分页获取合同列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| userId | Long | 否 | - | 用户ID |
| status | String | 否 | - | 合同状态 |
| contractType | String | 否 | - | 合同类型：labor/intern/outsource |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 15,
    "records": [
      {
        "id": 1,
        "userId": 1,
        "userName": "张三",
        "contractNo": "CON20260519001",
        "contractType": "labor",
        "contractTypeName": "劳动合同",
        "startDate": "2026-05-20",
        "endDate": "2029-05-19",
        "salary": 15000.00,
        "status": "active",
        "remark": "正式员工劳动合同",
        "createTime": "2026-05-19T10:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 2
  },
  "timestamp": 1779196647353
}
```

---

#### 获取我的合同

- **接口地址：** `GET /api/v1/hr/contracts/my`
- **接口说明：** 获取当前用户的合同信息

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "id": 1,
    "contractNo": "CON20260519001",
    "contractType": "labor",
    "contractTypeName": "劳动合同",
    "startDate": "2026-05-20",
    "endDate": "2029-05-19",
    "salary": 15000.00,
    "status": "active"
  },
  "timestamp": 1779196647353
}
```

---

#### 创建合同

- **接口地址：** `POST /api/v1/hr/contracts`
- **接口说明：** 创建新合同

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| userId | Long | 是 | 用户ID |
| contractNo | String | 是 | 合同编号 |
| contractType | String | 是 | 合同类型：labor/intern/outsource |
| startDate | String | 是 | 开始日期，格式：yyyy-MM-dd |
| endDate | String | 是 | 结束日期，格式：yyyy-MM-dd |
| salary | BigDecimal | 是 | 薪资 |
| remark | String | 否 | 备注 |

**请求示例：**

```json
{
  "userId": 5,
  "contractNo": "CON20260520001",
  "contractType": "labor",
  "startDate": "2026-05-20",
  "endDate": "2029-05-19",
  "salary": 15000,
  "remark": "正式员工劳动合同"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 10,
    "contractNo": "CON20260520001"
  },
  "timestamp": 1779196647353
}
```

---

#### 更新合同

- **接口地址：** `PUT /api/v1/hr/contracts/{id}`
- **接口说明：** 更新合同信息

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 合同ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| endDate | String | 否 | 结束日期，格式：yyyy-MM-dd |
| salary | BigDecimal | 否 | 薪资 |
| status | String | 否 | 合同状态 |
| remark | String | 否 | 备注 |

**请求示例：**

```json
{
  "salary": 18000,
  "remark": "薪资调整"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

## 业务管理模块

### 薪资管理

#### 获取薪资列表

- **接口地址：** `GET /api/v1/business/salary`
- **接口说明：** 分页获取薪资列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| userId | Long | 否 | - | 用户ID |
| month | String | 否 | - | 薪资月份，格式：yyyy-MM |
| status | String | 否 | - | 薪资状态：draft/paid |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 20,
    "records": [
      {
        "id": 1,
        "userId": 1,
        "userName": "张三",
        "deptName": "技术部",
        "month": "2026-05",
        "baseSalary": 15000.00,
        "performanceSalary": 3000.00,
        "bonus": 1000.00,
        "deduction": 500.00,
        "tax": 1200.00,
        "actualSalary": 16300.00,
        "status": "paid",
        "payDate": "2026-05-15"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 2
  },
  "timestamp": 1779196647353
}
```

---

#### 获取我的工资条

- **接口地址：** `GET /api/v1/business/salary/my`
- **接口说明：** 获取当前用户的工资条列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 12 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 6,
    "records": [
      {
        "id": 1,
        "month": "2026-05",
        "baseSalary": 15000.00,
        "performanceSalary": 3000.00,
        "bonus": 1000.00,
        "deduction": 500.00,
        "tax": 1200.00,
        "actualSalary": 16300.00,
        "status": "paid",
        "payDate": "2026-05-15"
      }
    ],
    "current": 1,
    "size": 12,
    "pages": 1
  },
  "timestamp": 1779196647353
}
```

---

#### 薪资发放

- **接口地址：** `POST /api/v1/business/salary/pay`
- **接口说明：** 批量发放薪资

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| salaryIds | List | 是 | 薪资记录ID列表 |

**请求示例：**

```json
{
  "salaryIds": [1, 2, 3, 4, 5]
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "薪资发放成功",
  "data": {
    "successCount": 5,
    "failCount": 0
  },
  "timestamp": 1779196647353
}
```

---

### 资产管理

#### 获取资产列表

- **接口地址：** `GET /api/v1/business/assets`
- **接口说明：** 分页获取资产列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| status | String | 否 | - | 资产状态：idle/in_use/maintenance/scrapped |
| assetType | String | 否 | - | 资产类型 |
| keyword | String | 否 | - | 搜索关键词 |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 30,
    "records": [
      {
        "id": 1,
        "assetNo": "AST20260001",
        "name": "MacBook Pro 16寸",
        "assetType": "computer",
        "assetTypeName": "电脑设备",
        "brand": "Apple",
        "model": "M3 Max",
        "serialNo": "C02X1234ABCD",
        "purchasePrice": 25000.00,
        "purchaseDate": "2026-03-15",
        "status": "in_use",
        "statusName": "使用中",
        "holderId": 2,
        "holderName": "张三",
        "remark": "开发用电脑"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 3
  },
  "timestamp": 1779196647353
}
```

---

#### 创建资产

- **接口地址：** `POST /api/v1/business/assets`
- **接口说明：** 创建新资产

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| assetNo | String | 是 | 资产编号 |
| name | String | 是 | 资产名称 |
| assetType | String | 是 | 资产类型 |
| brand | String | 否 | 品牌 |
| model | String | 否 | 型号 |
| serialNo | String | 否 | 序列号 |
| purchasePrice | BigDecimal | 否 | 购买价格 |
| purchaseDate | String | 否 | 购买日期，格式：yyyy-MM-dd |
| remark | String | 否 | 备注 |

**请求示例：**

```json
{
  "assetNo": "AST20260010",
  "name": "Dell显示器27寸",
  "assetType": "monitor",
  "brand": "Dell",
  "model": "U2720Q",
  "purchasePrice": 3500,
  "purchaseDate": "2026-05-15",
  "remark": "设计专用显示器"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 15,
    "assetNo": "AST20260010",
    "name": "Dell显示器27寸"
  },
  "timestamp": 1779196647353
}
```

---

#### 资产领用

- **接口地址：** `POST /api/v1/business/assets/{id}/borrow`
- **接口说明：** 领用资产

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 资产ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| expectedReturnDate | String | 否 | 预计归还日期，格式：yyyy-MM-dd |
| remark | String | 否 | 备注 |

**请求示例：**

```json
{
  "expectedReturnDate": "2026-06-19",
  "remark": "项目使用"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "领用成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 资产归还

- **接口地址：** `POST /api/v1/business/assets/{id}/return`
- **接口说明：** 归还资产

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 资产ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| remark | String | 否 | 备注 |

**请求示例：**

```json
{
  "remark": "项目结束归还"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "归还成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

## 沟通协作模块

### 公告管理

#### 获取公告列表

- **接口地址：** `GET /api/v1/collaboration/announcements`
- **接口说明：** 分页获取公告列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| type | String | 否 | - | 公告类型：announce/notice/policy |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 15,
    "records": [
      {
        "id": 1,
        "title": "五一放假通知",
        "type": "notice",
        "typeName": "通知",
        "scope": "all",
        "scopeName": "全体员工",
        "content": "<p>根据国家规定，五一放假安排如下...</p>",
        "publisherId": 1,
        "publisherName": "系统管理员",
        "publishTime": "2026-04-25T10:00:00",
        "readCount": 50,
        "isRead": false
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 2
  },
  "timestamp": 1779196647353
}
```

---

#### 创建公告

- **接口地址：** `POST /api/v1/collaboration/announcements`
- **接口说明：** 发布新公告

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| title | String | 是 | 公告标题 |
| type | String | 是 | 公告类型：announce/notice/policy |
| scope | String | 否 | 发布范围：all-全体，dept-指定部门 |
| content | String | 是 | 公告内容（支持HTML） |
| deptIds | List | 否 | 指定部门ID列表（scope为dept时必填） |

**请求示例：**

```json
{
  "title": "端午放假通知",
  "type": "notice",
  "scope": "all",
  "content": "<p>根据国家规定，端午节放假安排如下...</p>"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "发布成功",
  "data": {
    "id": 10,
    "title": "端午放假通知"
  },
  "timestamp": 1779196647353
}
```

---

#### 更新公告

- **接口地址：** `PUT /api/v1/collaboration/announcements/{id}`
- **接口说明：** 更新公告信息

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 公告ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| title | String | 否 | 公告标题 |
| content | String | 否 | 公告内容（支持HTML） |

**请求示例：**

```json
{
  "title": "端午放假通知（修订版）",
  "content": "<p>根据国家最新规定，端午节放假安排调整如下...</p>"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 删除公告

- **接口地址：** `DELETE /api/v1/collaboration/announcements/{id}`
- **接口说明：** 删除公告

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 公告ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 标记已读

- **接口地址：** `POST /api/v1/collaboration/announcements/{id}/read`
- **接口说明：** 标记公告已读

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 公告ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 获取未读数量

- **接口地址：** `GET /api/v1/collaboration/announcements/unread-count`
- **接口说明：** 获取当前用户未读公告数量

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": 3,
  "timestamp": 1779196647353
}
```

---

### 消息通知

#### 获取消息列表

- **接口地址：** `GET /api/v1/collaboration/messages`
- **接口说明：** 分页获取消息列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| type | String | 否 | - | 消息类型 |
| isRead | Boolean | 否 | - | 是否已读 |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 20,
    "records": [
      {
        "id": 1,
        "title": "审批提醒",
        "content": "您有一笔报销申请待审批",
        "type": "approval",
        "isRead": false,
        "senderId": 0,
        "senderName": "系统",
        "relatedId": 5,
        "createTime": "2026-05-19T14:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 2
  },
  "timestamp": 1779196647353
}
```

---

#### 标记已读

- **接口地址：** `PUT /api/v1/collaboration/messages/{id}/read`
- **接口说明：** 标记消息已读

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 消息ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 标记全部已读

- **接口地址：** `PUT /api/v1/collaboration/messages/read-all`
- **接口说明：** 标记所有消息已读

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

### 文档管理

#### 获取文档列表

- **接口地址：** `GET /api/v1/collaboration/documents`
- **接口说明：** 分页获取文档列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| folderId | Long | 否 | 0 | 文件夹ID（0为根目录） |
| keyword | String | 否 | - | 搜索关键词 |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 25,
    "records": [
      {
        "id": 1,
        "name": "项目文档.pdf",
        "fileType": "pdf",
        "fileTypeName": "PDF文档",
        "fileSize": 2048576,
        "fileSizeText": "2.0 MB",
        "folderId": 0,
        "uploaderId": 1,
        "uploaderName": "系统管理员",
        "downloadCount": 10,
        "createTime": "2026-05-15T10:00:00"
      },
      {
        "id": 2,
        "name": "工作文件夹",
        "fileType": "folder",
        "folderId": 0,
        "creatorId": 1,
        "creatorName": "系统管理员",
        "createTime": "2026-05-10T10:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 3
  },
  "timestamp": 1779196647353
}
```

---

#### 上传文档

- **接口地址：** `POST /api/v1/collaboration/documents/upload`
- **接口说明：** 上传新文档
- **Content-Type：** `multipart/form-data`

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| file | File | 是 | 上传的文件 |
| folderId | Long | 否 | 文件夹ID，不传则上传到根目录 |
| remark | String | 否 | 备注 |

**响应示例：**

```json
{
  "code": 200,
  "message": "上传成功",
  "data": {
    "id": 10,
    "name": "项目文档.pdf",
    "fileType": "pdf",
    "fileSize": 2048576,
    "filePath": "uploads/2026/05/19/abc123.pdf"
  },
  "timestamp": 1779196647353
}
```

---

#### 删除文档

- **接口地址：** `DELETE /api/v1/collaboration/documents/{id}`
- **接口说明：** 删除文档或文件夹

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 文档或文件夹ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 重命名文档

- **接口地址：** `PUT /api/v1/collaboration/documents/{id}/rename`
- **接口说明：** 重命名文档或文件夹

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 文档或文件夹ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| name | String | 是 | 新名称 |

**请求示例：**

```json
{
  "name": "新文件名.pdf"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "重命名成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 移动文档

- **接口地址：** `PUT /api/v1/collaboration/documents/{id}/move`
- **接口说明：** 移动文档到指定文件夹

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 文档ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| folderId | Long | 是 | 目标文件夹ID（0为根目录） |

**请求示例：**

```json
{
  "folderId": 5
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "移动成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

### 工作交接

#### 获取交接列表

- **接口地址：** `GET /api/v1/collaboration/handovers`
- **接口说明：** 分页获取工作交接列表

**请求参数：**

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| status | String | 否 | - | 交接状态：pending/completed |
| current | Long | 否 | 1 | 当前页码 |
| size | Long | 否 | 10 | 每页记录数 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 5,
    "records": [
      {
        "id": 1,
        "handoverNo": "HO20260519001",
        "title": "项目工作交接",
        "content": "离职工作交接清单...",
        "handoverUserId": 2,
        "handoverUserName": "张三",
        "takeoverUserId": 3,
        "takeoverUserName": "李四",
        "status": "pending",
        "createTime": "2026-05-19T10:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 1
  },
  "timestamp": 1779196647353
}
```

---

#### 创建交接

- **接口地址：** `POST /api/v1/collaboration/handovers`
- **接口说明：** 创建工作交接单

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| title | String | 是 | 交接标题 |
| content | String | 是 | 交接内容 |
| takeoverUserId | Long | 是 | 接收人ID |

**请求示例：**

```json
{
  "title": "项目工作交接",
  "content": "离职工作交接清单：\n1. 项目A进度...\n2. 待办事项...\n3. 重要文档...",
  "takeoverUserId": 3
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 5,
    "handoverNo": "HO20260520001"
  },
  "timestamp": 1779196647353
}
```

---

#### 确认交接

- **接口地址：** `PUT /api/v1/collaboration/handovers/{id}/confirm`
- **接口说明：** 接收人确认交接完成

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 交接ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| comment | String | 否 | 确认备注 |

**请求示例：**

```json
{
  "comment": "已确认收到所有交接内容"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "交接已确认",
  "data": null,
  "timestamp": 1779196647353
}
```

---

## 附录

### 角色权限说明

| 角色编码 | 角色名称 | 权限描述 |
|----------|----------|----------|
| ROLE_ADMIN | 系统管理员 | 拥有系统所有权限 |
| ROLE_MANAGER | 部门经理 | 可管理部门内数据 |
| ROLE_EMPLOYEE | 普通员工 | 仅可操作个人数据 |
| ROLE_GUEST | 访客 | 仅查看权限 |

### 测试账号

| 用户名 | 密码 | 角色 | 说明 |
|--------|------|------|------|
| admin | admin123 | 系统管理员 | 默认管理员账号 |

### 接口版本说明

当前API版本：v1

所有接口路径以 `/api/v1/` 开头。

---

## 技术支持

如有问题，请联系技术支持团队或查看在线文档：http://localhost:8080/doc.html

---

## 新增接口（V2版本）

### 认证模块新增接口

#### 新员工注册

- **接口编号：** F-API-001
- **接口地址：** `POST /api/v2/auth/register`
- **接口说明：** 新员工注册，底层自动根据真实姓名生成拼音全拼作为唯一账号

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| realName | String | 是 | 真实姓名，2-20字符 |
| phone | String | 是 | 手机号，11位 |
| email | String | 否 | 邮箱地址 |
| departmentId | Long | 是 | 部门ID |
| position | String | 否 | 职位 |
| invitationCode | String | 否 | 邀请码 |

**请求示例：**

```json
{
  "realName": "王五",
  "phone": "13800138000",
  "email": "wangwu@example.com",
  "departmentId": 1,
  "position": "开发工程师"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "userId": 100,
    "username": "wangwu",
    "realName": "王五",
    "deptName": "技术部",
    "position": "开发工程师"
  },
  "timestamp": 1779196647353
}
```

**备注：** 自动生成的账号格式为姓名拼音全拼（小写），如重名则尾部追加数字

---

#### 修改密码

- **接口编号：** F-API-002
- **接口地址：** `PUT /api/v2/auth/password`
- **接口说明：** 修改密码，需验证原密码并校验新密码复杂度（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| oldPassword | String | 是 | 原密码 |
| newPassword | String | 是 | 新密码，8-50字符，需包含大小写字母和数字 |

**请求示例：**

```json
{
  "oldPassword": "OldPass@123",
  "newPassword": "NewPass@456"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "密码修改成功",
  "data": null,
  "timestamp": 1779196647353
}
```

**备注：** 新密码复杂度要求：长度8-50位，至少包含1个大写字母、1个小写字母、1个数字、1个特殊字符

---

#### 注销账号

- **接口编号：** F-API-003
- **接口地址：** `DELETE /api/v2/auth/account`
- **接口说明：** 注销当前账号，危险操作，需二次确认（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| password | String | 是 | 当前密码（验证身份） |
| confirmCode | String | 是 | 验证码（需先获取注销验证码） |

**请求示例：**

```json
{
  "password": "YourPass@123",
  "confirmCode": "998877"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "账号已注销",
  "data": null,
  "timestamp": 1779196647353
}
```

**备注：** 注销后账号不可恢复，相关数据将按法规要求处理

---

## 私聊/即时通讯模块

#### 获取聊天联系人列表

- **接口编号：** F-API-004
- **接口地址：** `GET /api/v2/chat/contacts`
- **接口说明：** 获取当前用户的聊天联系人列表（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "contactId": 5,
      "userId": 5,
      "username": "zhangsan",
      "realName": "张三",
      "avatar": "https://example.com/avatar/5.jpg",
      "lastMessage": "明天开会记得带资料",
      "lastMessageTime": "2026-06-01 10:30:00",
      "unreadCount": 2
    }
  ],
  "timestamp": 1779196647353
}
```

---

#### 获取聊天记录

- **接口编号：** F-API-005
- **接口地址：** `GET /api/v2/chat/messages/{contactId}`
- **接口说明：** 获取与指定联系人的聊天记录（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| contactId | Long | 是 | 联系人用户ID |

**查询参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| current | Integer | 否 | 当前页码，默认1 |
| size | Integer | 否 | 每页条数，默认20 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 100,
    "records": [
      {
        "id": 1001,
        "fromUserId": 1,
        "toUserId": 5,
        "content": "明天开会记得带资料",
        "messageType": "text",
        "isRead": true,
        "createTime": "2026-06-01 10:30:00"
      },
      {
        "id": 1002,
        "fromUserId": 5,
        "toUserId": 1,
        "content": "好的，收到",
        "messageType": "text",
        "isRead": false,
        "createTime": "2026-06-01 10:31:00"
      }
    ],
    "current": 1,
    "size": 20,
    "pages": 5
  },
  "timestamp": 1779196647353
}
```

---

#### 发送私信

- **接口编号：** F-API-006
- **接口地址：** `POST /api/v2/chat/send`
- **接口说明：** 发送私信给指定用户（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| toUserId | Long | 是 | 接收人用户ID |
| content | String | 是 | 消息内容，1-2000字符 |
| messageType | String | 否 | 消息类型，默认text（text/image/file） |

**请求示例：**

```json
{
  "toUserId": 5,
  "content": "明天开会记得带资料",
  "messageType": "text"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "发送成功",
  "data": {
    "id": 1003,
    "fromUserId": 1,
    "toUserId": 5,
    "content": "明天开会记得带资料",
    "messageType": "text",
    "isRead": false,
    "createTime": "2026-06-01 10:35:00"
  },
  "timestamp": 1779196647353
}
```

---

#### 标记消息已读

- **接口编号：** F-API-007
- **接口地址：** `PUT /api/v2/chat/messages/{id}/read`
- **接口说明：** 标记指定消息为已读（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 消息ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "标记成功",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 获取未读消息数

- **接口编号：** F-API-008
- **接口地址：** `GET /api/v2/chat/unread`
- **接口说明：** 获取当前用户的未读消息总数（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "totalUnread": 15,
    "contacts": [
      {
        "contactId": 5,
        "unreadCount": 10
      },
      {
        "contactId": 8,
        "unreadCount": 5
      }
    ]
  },
  "timestamp": 1779196647353
}
```

---

## 考勤模块新增接口

#### GPS定位打卡

- **接口编号：** F-API-009
- **接口地址：** `POST /api/v2/attendance/clock-with-location`
- **接口说明：** GPS定位方式打卡（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| latitude | Double | 是 | 纬度，范围-90~90 |
| longitude | Double | 是 | 经度，范围-180~180 |
| address | String | 是 | 地址名称 |
| locationType | String | 否 | 打卡类型（sign_in/sign_out），默认sign_in |

**请求示例：**

```json
{
  "latitude": 31.230416,
  "longitude": 121.473701,
  "address": "上海市黄浦区人民大道100号",
  "locationType": "sign_in"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "打卡成功",
  "data": {
    "recordId": 1001,
    "clockTime": "2026-06-01 09:00:00",
    "locationType": "sign_in",
    "address": "上海市黄浦区人民大道100号",
    "status": "normal",
    "distance": 50
  },
  "timestamp": 1779196647353
}
```

**备注：** distance为距离公司打卡范围的距离（米），超出允许范围将提示

---

#### 获取打卡定位信息

- **接口编号：** F-API-010
- **接口地址：** `GET /api/v2/attendance/location`
- **接口说明：** 获取当前用户今日打卡定位信息（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "signIn": {
      "clockTime": "2026-06-01 09:00:00",
      "latitude": 31.230416,
      "longitude": 121.473701,
      "address": "上海市黄浦区人民大道100号",
      "status": "normal"
    },
    "signOut": {
      "clockTime": "2026-06-01 18:00:00",
      "latitude": 31.230416,
      "longitude": 121.473701,
      "address": "上海市黄浦区人民大道100号",
      "status": "normal"
    }
  },
  "timestamp": 1779196647353
}
```

---

## 审批模块新增接口

#### 获取审批链流转记录

- **接口编号：** F-API-011
- **接口地址：** `GET /api/v2/approval/{id}/chain`
- **接口说明：** 获取指定审批单的流转记录（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 审批单ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "approvalId": 100,
    "approvalNo": "AP20260601001",
    "approvalType": "leave",
    "title": "年假申请",
    "chain": [
      {
        "nodeId": 1,
        "nodeName": "提交申请",
        "nodeType": "start",
        "approverId": 1,
        "approverName": "张三",
        "status": "approved",
        "comment": "申请5天年假",
        "actionTime": "2026-06-01 09:00:00"
      },
      {
        "nodeId": 2,
        "nodeName": "部门经理审批",
        "nodeType": "approval",
        "approverId": 2,
        "approverName": "李四",
        "status": "pending",
        "comment": null,
        "actionTime": null
      },
      {
        "nodeId": 3,
        "nodeName": "HR审批",
        "nodeType": "approval",
        "approverId": 3,
        "approverName": "王五",
        "status": "pending",
        "comment": null,
        "actionTime": null
      }
    ]
  },
  "timestamp": 1779196647353
}
```

---

#### 批量审批

- **接口编号：** F-API-012
- **接口地址：** `POST /api/v2/approval/batch-approve`
- **接口说明：** 批量审批（同意或拒绝）多个审批单（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| approvalIds | Long[] | 是 | 审批单ID数组，最多20个 |
| action | String | 是 | 操作类型（approve/reject） |
| comment | String | 否 | 审批意见 |

**请求示例：**

```json
{
  "approvalIds": [101, 102, 103],
  "action": "approve",
  "comment": "同意，请注意相关流程"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "批量审批完成",
  "data": {
    "total": 3,
    "success": 3,
    "failed": 0,
    "results": [
      {"id": 101, "status": "approved"},
      {"id": 102, "status": "approved"},
      {"id": 103, "status": "approved"}
    ]
  },
  "timestamp": 1779196647353
}
```

---

#### 实时搜索审批人

- **接口编号：** F-API-013
- **接口地址：** `GET /api/v2/approval/approvers/search`
- **接口说明：** 实时搜索审批人，支持拼音和汉字搜索（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**查询参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| keyword | String | 是 | 搜索关键词，支持拼音或汉字，2-20字符 |
| limit | Integer | 否 | 返回数量，默认10，最大50 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "userId": 5,
      "username": "zhangsan",
      "realName": "张三",
      "pinyin": "zhangsan",
      "pinyinInitials": "zs",
      "position": "部门经理",
      "deptName": "销售部"
    },
    {
      "userId": 9,
      "username": "zhangxiaosan",
      "realName": "张小明",
      "pinyin": "zhangxiaoming",
      "pinyinInitials": "zxm",
      "position": "主管",
      "deptName": "销售部"
    }
  ],
  "timestamp": 1779196647353
}
```

---

## 反馈模块

#### 提交问题反馈

- **接口编号：** F-API-014
- **接口地址：** `POST /api/v2/feedback`
- **接口说明：** 提交问题反馈（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| type | String | 是 | 反馈类型（bug/suggestion/complaint/other） |
| tags | String[] | 否 | 标签数组 |
| title | String | 是 | 反馈标题，5-50字符 |
| description | String | 是 | 反馈描述，10-500字符 |
| contact | String | 否 | 联系方式 |

**请求示例：**

```json
{
  "type": "bug",
  "tags": ["APP", "考勤"],
  "title": "打卡定位异常",
  "description": "在公司在范围内打卡，提示不在打卡范围内，希望修复此问题。",
  "contact": "13800138000"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "反馈已提交",
  "data": {
    "feedbackId": 1001,
    "feedbackNo": "FB20260601001"
  },
  "timestamp": 1779196647353
}
```

---

#### 反馈列表（管理端）

- **接口编号：** F-API-015
- **接口地址：** `GET /api/v2/feedback`
- **接口说明：** 获取反馈列表（需要鉴权，管理员）

**请求头：**

```
Authorization: Bearer {token}
```

**查询参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| current | Integer | 否 | 当前页码，默认1 |
| size | Integer | 否 | 每页条数，默认10 |
| type | String | 否 | 反馈类型筛选 |
| status | String | 否 | 处理状态筛选（pending/processing/resolved/closed） |
| keyword | String | 否 | 关键词搜索 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 50,
    "records": [
      {
        "id": 1001,
        "feedbackNo": "FB20260601001",
        "type": "bug",
        "tags": ["APP", "考勤"],
        "title": "打卡定位异常",
        "description": "在公司在范围内打卡，提示不在打卡范围内",
        "userId": 5,
        "username": "zhangsan",
        "realName": "张三",
        "status": "pending",
        "createTime": "2026-06-01 10:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 5
  },
  "timestamp": 1779196647353
}
```

---

#### 更新反馈处理状态

- **接口编号：** F-API-016
- **接口地址：** `PUT /api/v2/feedback/{id}/status`
- **接口说明：** 更新反馈处理状态（需要鉴权，管理员）

**请求头：**

```
Authorization: Bearer {token}
```

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 反馈ID |

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | String | 是 | 处理状态（processing/resolved/closed） |
| reply | String | 否 | 回复内容 |
| adminComment | String | 否 | 管理员备注 |

**请求示例：**

```json
{
  "status": "resolved",
  "reply": "已修复定位偏差问题，更新版本将于明天发布",
  "adminComment": "bug已修复"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "状态已更新",
  "data": null,
  "timestamp": 1779196647353
}
```

---

## 系统配置模块

#### 获取消息推送开关配置

- **接口编号：** F-API-017
- **接口地址：** `GET /api/v2/config/notification`
- **接口说明：** 获取当前用户的消息推送开关配置（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "pushEnabled": true,
    "approvalNotify": true,
    "chatNotify": true,
    "meetingNotify": true,
    "announcementNotify": true,
    "scheduleNotify": true,
    "quietHoursEnabled": false,
    "quietHoursStart": "22:00",
    "quietHoursEnd": "08:00"
  },
  "timestamp": 1779196647353
}
```

---

#### 更新消息推送开关

- **接口编号：** F-API-018
- **接口地址：** `PUT /api/v2/config/notification`
- **接口说明：** 更新当前用户的消息推送开关配置（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| pushEnabled | Boolean | 否 | 全局推送开关 |
| approvalNotify | Boolean | 否 | 审批通知 |
| chatNotify | Boolean | 否 | 私信通知 |
| meetingNotify | Boolean | 否 | 会议通知 |
| announcementNotify | Boolean | 否 | 公告通知 |
| scheduleNotify | Boolean | 否 | 日程通知 |
| quietHoursEnabled | Boolean | 否 | 免打扰模式 |
| quietHoursStart | String | 否 | 免打扰开始时间，格式HH:mm |
| quietHoursEnd | String | 否 | 免打扰结束时间，格式HH:mm |

**请求示例：**

```json
{
  "pushEnabled": true,
  "chatNotify": false,
  "quietHoursEnabled": true,
  "quietHoursStart": "22:00",
  "quietHoursEnd": "08:00"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "配置已更新",
  "data": null,
  "timestamp": 1779196647353
}
```

---

#### 获取系统设置

- **接口编号：** F-API-019
- **接口地址：** `GET /api/v2/config/settings`
- **接口说明：** 获取当前用户的系统设置（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "language": "zh_CN",
    "theme": "light",
    "fontSize": "medium",
    "dateFormat": "YYYY-MM-DD",
    "timeFormat": "HH:mm",
    "timezone": "Asia/Shanghai",
    "weekStartDay": 1,
    "autoLocation": true
  },
  "timestamp": 1779196647353
}
```

---

#### 更新系统设置

- **接口编号：** F-API-020
- **接口地址：** `PUT /api/v2/config/settings`
- **接口说明：** 更新当前用户的系统设置（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| language | String | 否 | 语言（zh_CN/en_US） |
| theme | String | 否 | 主题（light/dark） |
| fontSize | String | 否 | 字体大小（small/medium/large） |
| dateFormat | String | 否 | 日期格式 |
| timeFormat | String | 否 | 时间格式（12h/24h） |
| timezone | String | 否 | 时区 |
| weekStartDay | Integer | 否 | 周起始日（1=周一，0=周日） |
| autoLocation | Boolean | 否 | 自动定位 |

**请求示例：**

```json
{
  "language": "zh_CN",
  "theme": "dark",
  "fontSize": "large",
  "timeFormat": "24h"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "设置已更新",
  "data": null,
  "timestamp": 1779196647353
}
```

---

## 薪资模块新增接口

#### 薪资条详情

- **接口编号：** F-API-021
- **接口地址：** `GET /api/v2/salary/detail`
- **接口说明：** 获取薪资条详情，包含金额拆解（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**查询参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| salaryId | Long | 是 | 薪资记录ID |
| year | Integer | 否 | 年份，如不传则查最新 |
| month | Integer | 否 | 月份，1-12 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "salaryId": 1001,
    "salaryMonth": "2026-06",
    "basicSalary": 15000.00,
    "allowances": 2000.00,
    "bonus": 3000.00,
    "overtimePay": 1500.00,
    "commission": 0.00,
    "grossSalary": 21500.00,
    "socialSecurity": {
      "pension": 1200.00,
      "medical": 600.00,
      "unemployment": 60.00,
      "housingFund": 1200.00,
      "total": 3060.00
    },
    "deductions": {
      "tax": 1850.00,
      "absentDays": 0.00,
      "lateDeduction": 0.00,
      "otherDeductions": 0.00,
      "total": 1850.00
    },
    "netSalary": 16590.00,
    "paidStatus": "paid",
    "paidTime": "2026-06-05 10:00:00"
  },
  "timestamp": 1779196647353
}
```

**备注：** 五险一金个人缴纳部分单独列出，netSalary = grossSalary - socialSecurity.total - deductions.total

---

## 通讯录模块新增接口

#### 新增人员

- **接口编号：** F-API-022
- **接口地址：** `POST /api/v2/contacts`
- **接口说明：** 新增人员，移动端直接添加，添加后实时同步生成登录账号（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| realName | String | 是 | 真实姓名，2-20字符 |
| phone | String | 是 | 手机号，11位 |
| email | String | 否 | 邮箱 |
| departmentId | Long | 是 | 部门ID |
| position | String | 否 | 职位 |
| gender | Integer | 否 | 性别（0-女，1-男） |
| birthday | String | 否 | 生日，格式YYYY-MM-DD |
| remark | String | 否 | 备注 |

**请求示例：**

```json
{
  "realName": "赵六",
  "phone": "13900139000",
  "email": "zhaoliu@example.com",
  "departmentId": 2,
  "position": "产品经理",
  "gender": 1,
  "birthday": "1995-06-01"
}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "人员添加成功",
  "data": {
    "userId": 101,
    "username": "zhaoliu",
    "realName": "赵六",
    "phone": "13900139000",
    "email": "zhaoliu@example.com",
    "departmentId": 2,
    "deptName": "产品部",
    "position": "产品经理",
    "accountStatus": "pending",
    "accountCreated": true
  },
  "timestamp": 1779196647353
}
```

**备注：** 添加成功后自动生成登录账号，初始密码通过短信/邮件发送给新员工

---

## FAQ模块

#### 获取FAQ列表

- **接口编号：** F-API-023
- **接口地址：** `GET /api/v2/faq`
- **接口说明：** 获取FAQ列表（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**查询参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| category | String | 否 | 分类筛选 |
| keyword | String | 否 | 关键词搜索 |
| current | Integer | 否 | 当前页码，默认1 |
| size | Integer | 否 | 每页条数，默认10 |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 20,
    "records": [
      {
        "id": 1,
        "category": "考勤",
        "question": "如何申请补卡？",
        "answerPreview": "当您因公外出或其他原因无法正常打卡时，可通过以下方式申请补卡...",
        "viewCount": 150,
        "createTime": "2026-01-01 10:00:00"
      },
      {
        "id": 2,
        "category": "审批",
        "question": "年假如何计算？",
        "answerPreview": "根据公司规定，员工入职满一年后可享受年假，具体天数根据工龄计算...",
        "viewCount": 280,
        "createTime": "2026-01-01 10:00:00"
      }
    ],
    "current": 1,
    "size": 10,
    "pages": 2
  },
  "timestamp": 1779196647353
}
```

---

#### FAQ详情

- **接口编号：** F-API-024
- **接口地址：** `GET /api/v2/faq/{id}`
- **接口说明：** 获取FAQ详情（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | FAQ ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "id": 1,
    "category": "考勤",
    "question": "如何申请补卡？",
    "answer": "当您因公外出或其他原因无法正常打卡时，可通过以下方式申请补卡：\n\n1. 打开手机APP，点击【考勤】\n2. 进入【补卡申请】页面\n3. 选择需要补卡的日期和时间\n4. 上传相关证明材料（如外出申请单、会议通知等）\n5. 提交申请，等待审批\n\n注意事项：\n- 每月补卡次数上限为3次\n- 补卡申请需在3天内提交\n- 超过期限的补卡需联系HR处理",
    "relatedFaqs": [
      {"id": 5, "question": "如何申请调休？"},
      {"id": 8, "question": "加班如何申请？"}
    ],
    "viewCount": 151,
    "createTime": "2026-01-01 10:00:00",
    "updateTime": "2026-05-01 10:00:00"
  },
  "timestamp": 1779196647353
}
```

---

## 账号安全模块

#### 获取账号安全评分

- **接口编号：** F-API-025
- **接口地址：** `GET /api/v2/security/score`
- **接口说明：** 获取当前账号的安全评分及改进建议（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "score": 75,
    "level": "良好",
    "riskFactors": [
      {
        "type": "password_strength",
        "level": "warning",
        "description": "密码强度较弱，建议修改",
        "suggestion": "密码应包含大小写字母、数字和特殊字符"
      },
      {
        "type": "phone_bound",
        "level": "safe",
        "description": "已绑定手机号"
      },
      {
        "type": "email_bound",
        "level": "warning",
        "description": "未绑定邮箱",
        "suggestion": "绑定邮箱可提升账号安全性"
      },
      {
        "type": "login_history",
        "level": "safe",
        "description": "近30天无异常登录"
      }
    ],
    "improvementTips": [
      "绑定邮箱验证",
      "开启两步验证",
      "定期更换密码"
    ]
  },
  "timestamp": 1779196647353
}
```

---

#### 账号安全状态检测

- **接口编号：** F-API-026
- **接口地址：** `GET /api/v2/security/status`
- **接口说明：** 检测当前账号的安全状态（需要鉴权）

**请求头：**

```
Authorization: Bearer {token}
```

**响应示例：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "accountAge": 365,
    "passwordLastChange": "2026-01-01",
    "passwordExpireDays": 30,
    "passwordExpiringSoon": false,
    "phoneBound": true,
    "emailBound": false,
    "wechatBound": true,
    "twoFactorEnabled": false,
    "lastLoginTime": "2026-06-01 10:00:00",
    "lastLoginIp": "192.168.1.100",
    "lastLoginLocation": "上海市",
    "abnormalLoginToday": false,
    "locked": false,
    "suspiciousActivity": []
  },
  "timestamp": 1779196647353
}
```

**备注：** 当检测到可疑活动时，suspiciousActivity字段将返回相关记录

---

## 接口版本说明（V2）

### V2新增接口汇总

| 接口编号 | 模块 | 接口路径 | 方法 | 说明 |
|----------|------|----------|------|------|
| F-API-001 | 认证模块 | /api/v2/auth/register | POST | 新员工注册 |
| F-API-002 | 认证模块 | /api/v2/auth/password | PUT | 修改密码 |
| F-API-003 | 认证模块 | /api/v2/auth/account | DELETE | 注销账号 |
| F-API-004 | 私聊/即时通讯 | /api/v2/chat/contacts | GET | 获取聊天联系人列表 |
| F-API-005 | 私聊/即时通讯 | /api/v2/chat/messages/{contactId} | GET | 获取聊天记录 |
| F-API-006 | 私聊/即时通讯 | /api/v2/chat/send | POST | 发送私信 |
| F-API-007 | 私聊/即时通讯 | /api/v2/chat/messages/{id}/read | PUT | 标记消息已读 |
| F-API-008 | 私聊/即时通讯 | /api/v2/chat/unread | GET | 获取未读消息数 |
| F-API-009 | 考勤模块 | /api/v2/attendance/clock-with-location | POST | GPS定位打卡 |
| F-API-010 | 考勤模块 | /api/v2/attendance/location | GET | 获取打卡定位信息 |
| F-API-011 | 审批模块 | /api/v2/approval/{id}/chain | GET | 获取审批链流转记录 |
| F-API-012 | 审批模块 | /api/v2/approval/batch-approve | POST | 批量审批 |
| F-API-013 | 审批模块 | /api/v2/approval/approvers/search | GET | 实时搜索审批人 |
| F-API-014 | 反馈模块 | /api/v2/feedback | POST | 提交问题反馈 |
| F-API-015 | 反馈模块 | /api/v2/feedback | GET | 反馈列表（管理端） |
| F-API-016 | 反馈模块 | /api/v2/feedback/{id}/status | PUT | 更新反馈处理状态 |
| F-API-017 | 系统配置 | /api/v2/config/notification | GET | 获取消息推送开关配置 |
| F-API-018 | 系统配置 | /api/v2/config/notification | PUT | 更新消息推送开关 |
| F-API-019 | 系统配置 | /api/v2/config/settings | GET | 获取系统设置 |
| F-API-020 | 系统配置 | /api/v2/config/settings | PUT | 更新系统设置 |
| F-API-021 | 薪资模块 | /api/v2/salary/detail | GET | 薪资条详情 |
| F-API-022 | 通讯录 | /api/v2/contacts | POST | 新增人员 |
| F-API-023 | FAQ模块 | /api/v2/faq | GET | 获取FAQ列表 |
| F-API-024 | FAQ模块 | /api/v2/faq/{id} | GET | FAQ详情 |
| F-API-025 | 账号安全 | /api/v2/security/score | GET | 获取账号安全评分 |
| F-API-026 | 账号安全 | /api/v2/security/status | GET | 账号安全状态检测 |

### 版本差异说明

V2版本相比V1版本的主要变化：

1. **认证模块增强**：新增注册、密码修改、账号注销等接口，完善账号安全体系
2. **即时通讯模块**：全新模块，支持私聊、消息已读等功能
3. **考勤模块增强**：新增GPS定位打卡功能
4. **审批模块增强**：新增审批链查询、批量审批、审批人搜索等功能
5. **反馈模块**：全新模块，支持用户提交问题反馈和管理端处理
6. **系统配置模块**：全新模块，支持消息推送开关和系统设置
7. **薪资模块增强**：新增薪资条详情接口，完整展示薪资拆解
8. **通讯录模块增强**：新增移动端直接添加人员功能
9. **FAQ模块**：全新模块，提供常见问题解答
10. **账号安全模块**：全新模块，提供账号安全评分和状态检测

---
