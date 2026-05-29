package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Department {
    private Long id;
    private String name;
    private Long parentId;
    private Long leaderId;
    private Date createdAt;
    private Integer isDeleted;

    // Extra fields
    private String leaderName;
}
