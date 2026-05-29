package com.smart.oa.service.impl;

import com.smart.oa.entity.Task;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.TaskMapper;
import com.smart.oa.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;

@Service
public class TaskServiceImpl implements TaskService {

    @Autowired
    private TaskMapper taskMapper;

    @Override
    public void createTask(Task task) {
        task.setStatus(0); // 待开始
        task.setProgress(0);
        taskMapper.insert(task);
    }

    @Override
    public void updateTask(Task task) {
        Task existing = taskMapper.selectById(task.getId());
        if (existing == null) {
            throw new CustomException("任务不存在！");
        }
        if (task.getProgress() != null) {
            adjustStatusByProgress(task);
        }
        taskMapper.update(task);
    }

    @Override
    public void updateProgress(Long id, Integer progress) {
        Task existing = taskMapper.selectById(id);
        if (existing == null) {
            throw new CustomException("任务不存在！");
        }
        Task updateFields = new Task();
        updateFields.setId(id);
        updateFields.setProgress(progress);
        adjustStatusByProgress(updateFields);

        taskMapper.updateProgress(id, progress, updateFields.getStatus());
    }

    private void adjustStatusByProgress(Task task) {
        if (task.getProgress() == 100) {
            task.setStatus(2); // 已完成
        } else if (task.getProgress() > 0) {
            task.setStatus(1); // 进行中
        } else {
            task.setStatus(0); // 待开始
        }
    }

    @Override
    public void deleteTask(Long id) {
        taskMapper.deleteById(id);
    }

    @Override
    public List<Task> listTasks(Long assigneeId, Long projectId, Integer status, Integer priority) {
        return taskMapper.selectList(assigneeId, projectId, status, priority);
    }
}
