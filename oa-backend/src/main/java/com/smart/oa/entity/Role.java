package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Role {
    private Long id;
    private String roleName;
    private String permissions;
    private Date createdAt;
    private Integer isDeleted;
}
