package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class User {
    private Long id;
    private String username;
    private String empNo;
    private String name;
    private Integer gender; // 0女/1男
    private Long deptId;
    private String position;
    private String phone;
    private String password;
    private Long roleId;
    private Integer status; // 0离职/1在职/2试用
    private Date hireDate;
    private Date contractEnd;
    private String avatar;
    private Date createdAt;
    private Date updatedAt;
    private Integer isDeleted;

    // Join fields (optional, for response representation)
    private String deptName;
    private String roleName;
}
