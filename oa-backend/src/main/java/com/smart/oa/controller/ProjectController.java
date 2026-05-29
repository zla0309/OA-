package com.smart.oa.controller;

import com.smart.oa.entity.Project;
import com.smart.oa.service.ProjectService;
import com.smart.oa.util.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    @Autowired
    private ProjectService projectService;

    @GetMapping
    public Result<List<Project>> list(@RequestParam(required = false) String name,
                                      @RequestParam(required = false) Integer status,
                                      @RequestParam(required = false) Long leaderId) {
        List<Project> list = projectService.listProjects(name, status, leaderId);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<Project> get(@PathVariable Long id) {
        Project project = projectService.getProject(id);
        return Result.success(project);
    }

    @PostMapping
    public Result<Void> create(@RequestBody Project project) {
        projectService.createProject(project);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Project project) {
        project.setId(id);
        projectService.updateProject(project);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        projectService.deleteProject(id);
        return Result.success();
    }
}
