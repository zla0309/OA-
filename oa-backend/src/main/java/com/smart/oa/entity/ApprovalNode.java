package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class ApprovalNode {
    private Long id;
    private Long approvalId;
    private Long approverId;
    private Integer nodeOrder;
    private Integer result; // 0待审/1通过/2拒绝
    private String comment;
    private Date createdAt;
    private Integer isDeleted;

    // Join representation
    private String approverName;
}
