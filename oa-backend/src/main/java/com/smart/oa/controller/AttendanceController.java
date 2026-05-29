package com.smart.oa.controller;

import com.smart.oa.entity.AttendanceRecord;
import com.smart.oa.service.AttendanceService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    // In-memory geofence range value, defaults to 300 meters
    private static int geofenceRange = 300;

    @GetMapping("/config")
    public Result<Map<String, Object>> getConfig() {
        Map<String, Object> config = new HashMap<>();
        config.put("geofenceRange", geofenceRange);
        return Result.success(config);
    }

    @PostMapping("/config")
    public Result<Map<String, Object>> updateConfig(@RequestBody Map<String, Object> body) {
        if (body != null && body.containsKey("geofenceRange")) {
            geofenceRange = Double.valueOf(body.get("geofenceRange").toString()).intValue();
        }
        Map<String, Object> config = new HashMap<>();
        config.put("geofenceRange", geofenceRange);
        return Result.success(config);
    }

    @PostMapping("/clock")
    public Result<AttendanceRecord> clock(@RequestBody Map<String, String> body) {
        String type = body.get("type"); // CLOCK_IN or CLOCK_OUT
        Long userId = UserHolder.getUserId();
        AttendanceRecord record = attendanceService.clock(userId, type);
        return Result.success(record);
    }

    @GetMapping("/records")
    public Result<List<AttendanceRecord>> records(@RequestParam(required = false) String startDate,
                                                 @RequestParam(required = false) String endDate,
                                                 @RequestParam(required = false) Integer status,
                                                 @RequestParam(required = false) Long userId) {
        // If not admin, normal users can only query their own records
        Long queryUserId = userId;
        if (!"管理员".equals(UserHolder.getRole())) {
            queryUserId = UserHolder.getUserId();
        }
        List<AttendanceRecord> list = attendanceService.listRecords(queryUserId, startDate, endDate, status);
        return Result.success(list);
    }

    @GetMapping("/today")
    public Result<AttendanceRecord> today() {
        Long userId = UserHolder.getUserId();
        AttendanceRecord record = attendanceService.getTodayStatus(userId);
        return Result.success(record);
    }

    @GetMapping("/stats")
    public Result<Map<String, Object>> stats(@RequestParam(required = false) Long userId) {
        Long queryUserId = userId;
        if (!"管理员".equals(UserHolder.getRole())) {
            queryUserId = UserHolder.getUserId();
        }
        Map<String, Object> stats = attendanceService.getStats(queryUserId);
        return Result.success(stats);
    }

    @GetMapping("/export")
    public Result<List<AttendanceRecord>> export(@RequestParam(required = false) String startDate,
                                                 @RequestParam(required = false) String endDate,
                                                 @RequestParam(required = false) Integer status) {
        // Simulates report export by returning records
        Long queryUserId = "管理员".equals(UserHolder.getRole()) ? null : UserHolder.getUserId();
        List<AttendanceRecord> list = attendanceService.listRecords(queryUserId, startDate, endDate, status);
        return Result.success(list);
    }
}
