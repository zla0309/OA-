package com.smart.oa.service.impl;

import com.smart.oa.entity.AttendanceRecord;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.AttendanceMapper;
import com.smart.oa.service.AttendanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Date;
import java.text.SimpleDateFormat;
import java.time.LocalTime;
import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AttendanceServiceImpl implements AttendanceService {

    @Autowired
    private AttendanceMapper attendanceMapper;

    private static final LocalTime WORK_START_TIME = LocalTime.of(9, 0, 0);
    private static final LocalTime WORK_END_TIME = LocalTime.of(18, 0, 0);
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm:ss");

    @Override
    public AttendanceRecord clock(Long userId, String type) {
        Date today = new Date(System.currentTimeMillis());
        AttendanceRecord record = attendanceMapper.selectTodayRecord(userId, today);
        LocalTime now = LocalTime.now();
        String nowStr = now.format(TIME_FORMATTER);

        if ("CLOCK_IN".equalsIgnoreCase(type)) {
            if (record != null && record.getClockIn() != null) {
                throw new CustomException("今天已经打过上班卡了！");
            }
            if (record == null) {
                record = new AttendanceRecord();
                record.setUserId(userId);
                record.setDate(today);
            }
            record.setClockIn(nowStr);
            
            // Determine status
            if (now.isAfter(WORK_START_TIME)) {
                record.setStatus(1); // 迟到
            } else {
                record.setStatus(0); // 正常
            }
            attendanceMapper.insertRecord(record);
        } else if ("CLOCK_OUT".equalsIgnoreCase(type)) {
            if (record == null || record.getClockIn() == null) {
                throw new CustomException("请先打上班卡！");
            }
            if (record.getClockOut() != null) {
                throw new CustomException("今天已经打过下班卡了！");
            }
            record.setClockOut(nowStr);

            // Calculate work hours
            LocalTime inTime = LocalTime.parse(record.getClockIn(), TIME_FORMATTER);
            Duration duration = Duration.between(inTime, now);
            double hours = (double) duration.toMinutes() / 60.0;
            BigDecimal workHours = BigDecimal.valueOf(hours).setScale(2, RoundingMode.HALF_UP);
            record.setWorkHours(workHours);

            // Determine status (if not already late, check if early leave)
            if (record.getStatus() == 0 && now.isBefore(WORK_END_TIME)) {
                record.setStatus(2); // 早退
            }
            attendanceMapper.updateRecord(record);
        } else {
            throw new CustomException("无效的打卡类型！");
        }

        return attendanceMapper.selectTodayRecord(userId, today);
    }

    @Override
    public AttendanceRecord getTodayStatus(Long userId) {
        Date today = new Date(System.currentTimeMillis());
        return attendanceMapper.selectTodayRecord(userId, today);
    }

    @Override
    public List<AttendanceRecord> listRecords(Long userId, String startDate, String endDate, Integer status) {
        Date start = startDate != null ? Date.valueOf(startDate) : null;
        Date end = endDate != null ? Date.valueOf(endDate) : null;
        return attendanceMapper.selectList(userId, start, end, status);
    }

    @Override
    public Map<String, Object> getStats(Long userId) {
        // Simple stats logic
        List<AttendanceRecord> records = attendanceMapper.selectList(userId, null, null, null);
        
        int normalCount = 0;
        int lateCount = 0;
        int earlyCount = 0;
        int absentCount = 0;
        double totalHours = 0;

        for (AttendanceRecord r : records) {
            if (r.getStatus() == 0) normalCount++;
            else if (r.getStatus() == 1) lateCount++;
            else if (r.getStatus() == 2) earlyCount++;
            else if (r.getStatus() == 3) absentCount++;
            
            if (r.getWorkHours() != null) {
                totalHours += r.getWorkHours().doubleValue();
            }
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("normal", normalCount);
        stats.put("late", lateCount);
        stats.put("earlyLeave", earlyCount);
        stats.put("absent", absentCount);
        stats.put("totalHours", Math.round(totalHours * 100.0) / 100.0);
        return stats;
    }
}
