package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Message {
    private Long id;
    private Long receiverId;
    private Integer type; // 0审批/1通知/2系统/3会议/4薪资
    private String title;
    private String content;
    private Integer isRead; // 0未读/1已读
    private Long bizId;
    private Date createdAt;
    private Integer isDeleted;

    // Join representation
    private String receiverName;
}
