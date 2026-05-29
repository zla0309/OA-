package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Performance {
    private Long id;
    private Long userId;
    private String month;
    private Integer workScore;
    private Integer attitudeScore;
    private Integer teamworkScore;
    private Integer innovationScore;
    private Integer totalScore;
    private String grade;
    private Date createdAt;
    private Integer isDeleted;

    // Join representation
    private String userName;
    private String deptName;
}
