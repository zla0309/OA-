package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Document {
    private Long id;
    private String filename;
    private String type;
    private Long size;
    private Long uploaderId;
    private Long folderId;
    private Integer permission; // 0私有/1部门可见/2全员可见
    private String fileUrl;
    private Date updatedAt;
    private Integer isDeleted;

    // Join representation
    private String uploaderName;
}
