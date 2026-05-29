package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Schedule {
    private Long id;
    private Long userId;
    private String title;
    private Date date;
    private String startTime;
    private String endTime;
    private String description;
    private String color;
    private Date createdAt;
    private Integer isDeleted;

    // Join representation
    private String userName;
}
