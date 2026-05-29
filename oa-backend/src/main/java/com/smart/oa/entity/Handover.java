package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Handover {
    private Long id;
    private Long fromUserId;
    private Long toUserId;
    private String content;
    private Integer status; // 0待交接/1进行中/2已完成
    private Date createdAt;
    private Integer isDeleted;

    // Join representation
    private String fromUserName;
    private String toUserName;
}
