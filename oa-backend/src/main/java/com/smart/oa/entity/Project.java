package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Project {
    private Long id;
    private String name;
    private Long leaderId;
    private String deptIds; // comma separated list
    private Date startDate;
    private Date endDate;
    private Integer progress;
    private Integer status; // 0规划中/1进行中/2已完成
    private Date createdAt;
    private Integer isDeleted;

    // Join representation
    private String leaderName;
}
