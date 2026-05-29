package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Asset {
    private Long id;
    private String name;
    private String type;
    private String assetNo;
    private Long userId;
    private Integer status; // 0闲置/1使用中/2维修中
    private Date acquiredDate;
    private Date createdAt;
    private Integer isDeleted;

    // Join representation
    private String userName;
}
