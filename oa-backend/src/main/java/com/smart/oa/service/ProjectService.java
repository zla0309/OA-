package com.smart.oa.service;

import com.smart.oa.entity.Project;
import java.util.List;

public interface ProjectService {
    void createProject(Project project);
    void updateProject(Project project);
    void deleteProject(Long id);
    Project getProject(Long id);
    List<Project> listProjects(String name, Integer status, Long leaderId);
}
