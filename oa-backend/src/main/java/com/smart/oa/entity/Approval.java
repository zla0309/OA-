package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Approval {
    private Long id;
    private String approvalNo;
    private String type; // LEAVE/EXPENSE/TRAVEL/OVERTIME/PURCHASE/SEAL
    private String title;
    private Long applicantId;
    private Integer status; // 0待审批/1已通过/2已拒绝
    private String content; // JSON string
    private Date createdAt;
    private Date updatedAt;
    private Integer isDeleted;

    // Join representation
    private String applicantName;
    private String deptName;
}
