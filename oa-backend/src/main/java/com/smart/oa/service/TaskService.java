package com.smart.oa.service;

import com.smart.oa.entity.Task;
import java.util.List;

public interface TaskService {
    void createTask(Task task);
    void updateTask(Task task);
    void updateProgress(Long id, Integer progress);
    void deleteTask(Long id);
    List<Task> listTasks(Long assigneeId, Long projectId, Integer status, Integer priority);
}
