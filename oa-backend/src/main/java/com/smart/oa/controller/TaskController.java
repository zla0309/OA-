package com.smart.oa.controller;

import com.smart.oa.entity.Task;
import com.smart.oa.service.TaskService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    @Autowired
    private TaskService taskService;

    @GetMapping
    public Result<List<Task>> list(@RequestParam(required = false) Long projectId,
                                   @RequestParam(required = false) Integer status,
                                   @RequestParam(required = false) Integer priority,
                                   @RequestParam(required = false) Long assigneeId) {
        // Normal users can only see tasks assigned to them if they query without filters,
        // but let's allow administrators to see everything.
        Long queryAssigneeId = assigneeId;
        if (!"管理员".equals(UserHolder.getRole()) && queryAssigneeId == null) {
            queryAssigneeId = UserHolder.getUserId();
        }
        List<Task> list = taskService.listTasks(queryAssigneeId, projectId, status, priority);
        return Result.success(list);
    }

    @PostMapping
    public Result<Void> create(@RequestBody Task task) {
        taskService.createTask(task);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Task task) {
        task.setId(id);
        taskService.updateTask(task);
        return Result.success();
    }

    @PutMapping("/{id}/progress")
    public Result<Void> updateProgress(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Integer progress = body.get("progress");
        if (progress == null || progress < 0 || progress > 100) {
            return Result.error("进度值必须在0-100之间！");
        }
        taskService.updateProgress(id, progress);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        taskService.deleteTask(id);
        return Result.success();
    }
}
