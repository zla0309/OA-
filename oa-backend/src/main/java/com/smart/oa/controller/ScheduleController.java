package com.smart.oa.controller;

import com.smart.oa.entity.Schedule;
import com.smart.oa.service.ScheduleService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {

    @Autowired
    private ScheduleService scheduleService;

    @GetMapping
    public Result<List<Schedule>> list(@RequestParam(required = false) Long userId,
                                      @RequestParam(required = false) String date) {
        Long queryUserId = userId;
        if (!"管理员".equals(UserHolder.getRole()) && queryUserId == null) {
            queryUserId = UserHolder.getUserId();
        }
        List<Schedule> list = scheduleService.listSchedules(queryUserId, date);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<Schedule> getById(@PathVariable Long id) {
        return Result.success(scheduleService.getSchedule(id));
    }

    @PostMapping
    public Result<Void> create(@RequestBody Schedule schedule) {
        if (schedule.getUserId() == null) {
            schedule.setUserId(UserHolder.getUserId());
        }
        scheduleService.createSchedule(schedule);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Schedule schedule) {
        schedule.setId(id);
        scheduleService.updateSchedule(schedule);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        scheduleService.deleteSchedule(id);
        return Result.success();
    }
}
