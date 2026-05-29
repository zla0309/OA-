package com.smart.oa.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Meeting {
    private Long id;
    private String title;
    private String room;
    private Long organizerId;
    private Date startTime;
    private Date endTime;
    private String attendeeIds; // comma separated list
    private Integer status; // 0未开始/1进行中/2已结束/3已取消
    private Date createdAt;
    private Integer isDeleted;

    // Join representation
    private String organizerName;
}
