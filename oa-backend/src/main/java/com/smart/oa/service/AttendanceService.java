package com.smart.oa.service;

import com.smart.oa.entity.AttendanceRecord;
import java.util.List;
import java.util.Map;

public interface AttendanceService {
    AttendanceRecord clock(Long userId, String type);
    AttendanceRecord getTodayStatus(Long userId);
    List<AttendanceRecord> listRecords(Long userId, String startDate, String endDate, Integer status);
    Map<String, Object> getStats(Long userId);
}
