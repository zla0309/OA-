package com.smart.oa.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.util.Date;

@Data
public class AttendanceRecord {
    private Long id;
    private Long userId;
    private Date date;
    private String clockIn; // Store clockIn/clockOut as String/Time representation
    private String clockOut;
    private BigDecimal workHours;
    private Integer status; // 0正常/1迟到/2早退/3缺勤
    private Date createdAt;
    private Integer isDeleted;

    // Join representation
    private String userName;
    private String deptName;
}
