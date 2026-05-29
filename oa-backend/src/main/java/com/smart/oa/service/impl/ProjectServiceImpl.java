package com.smart.oa.service.impl;

import com.smart.oa.entity.Project;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.ProjectMapper;
import com.smart.oa.service.ProjectService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjectServiceImpl implements ProjectService {

    @Autowired
    private ProjectMapper projectMapper;

    @Override
    public void createProject(Project project) {
        if (project.getStatus() == null) {
            project.setStatus(0);
        }
        project.setProgress(0);
        projectMapper.insert(project);
    }

    @Override
    public void updateProject(Project project) {
        Project existing = projectMapper.selectById(project.getId());
        if (existing == null) {
            throw new CustomException("项目不存在！");
        }
        if (project.getProgress() != null && project.getProgress() == 100) {
            project.setStatus(2); // 已完成
        }
        projectMapper.update(project);
    }

    @Override
    public void deleteProject(Long id) {
        projectMapper.deleteById(id);
    }

    @Override
    public Project getProject(Long id) {
        return projectMapper.selectById(id);
    }

    @Override
    public List<Project> listProjects(String name, Integer status, Long leaderId) {
        return projectMapper.selectList(name, status, leaderId);
    }
}
