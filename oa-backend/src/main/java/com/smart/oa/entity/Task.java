package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Task {
    private Long id;
    private String title;
    private Long projectId;
    private Long assigneeId;
    private Integer priority; // 0高/1中/2低
    private Date deadline;
    private Integer progress; // 0-100
    private Integer status; // 0待开始/1进行中/2已完成/3已逾期
    private Date createdAt;
    private Integer isDeleted;

    // Join representation
    private String assigneeName;
    private String projectName;
}
