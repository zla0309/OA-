package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Notice {
    private Long id;
    private Integer type; // 0公告/1制度
    private String title;
    private String content;
    private Long publisherId;
    private Integer status; // 0草稿/1已发布
    private Date createdAt;
    private Integer isDeleted;

    // Join representation
    private String publisherName;
}
