package com.smart.oa.controller;

import com.smart.oa.entity.Performance;
import com.smart.oa.service.PerformanceService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/performance")
public class PerformanceController {

    @Autowired
    private PerformanceService performanceService;

    @GetMapping
    public Result<List<Performance>> list(@RequestParam(required = false) Long userId,
                                          @RequestParam(required = false) String month) {
        Long queryUserId = userId;
        if (!"管理员".equals(UserHolder.getRole()) && queryUserId == null) {
            queryUserId = UserHolder.getUserId();
        }
        List<Performance> list = performanceService.listPerformances(queryUserId, month);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<Performance> getById(@PathVariable Long id) {
        Performance p = performanceService.getPerformance(id);
        if (!"管理员".equals(UserHolder.getRole()) && !p.getUserId().equals(UserHolder.getUserId())) {
            return Result.error("您无权查看此绩效记录！");
        }
        return Result.success(p);
    }

    @PostMapping
    public Result<Void> create(@RequestBody Performance performance) {
        if (!"管理员".equals(UserHolder.getRole())) {
            return Result.error("只有管理员可以创建绩效记录！");
        }
        performanceService.createPerformance(performance);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Performance performance) {
        if (!"管理员".equals(UserHolder.getRole())) {
            return Result.error("只有管理员可以修改绩效记录！");
        }
        performance.setId(id);
        performanceService.updatePerformance(performance);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        if (!"管理员".equals(UserHolder.getRole())) {
            return Result.error("只有管理员可以删除绩效记录！");
        }
        performanceService.deletePerformance(id);
        return Result.success();
    }
}
