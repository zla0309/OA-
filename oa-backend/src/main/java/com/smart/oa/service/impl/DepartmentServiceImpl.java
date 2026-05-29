package com.smart.oa.service.impl;

import com.smart.oa.entity.Department;
import com.smart.oa.mapper.DepartmentMapper;
import com.smart.oa.service.DepartmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class DepartmentServiceImpl implements DepartmentService {

    @Autowired
    private DepartmentMapper departmentMapper;

    @Override
    public List<Department> listAll() {
        return departmentMapper.selectAll();
    }

    @Override
    public void addDepartment(Department department) {
        departmentMapper.insert(department);
    }

    @Override
    public void updateDepartment(Department department) {
        departmentMapper.update(department);
    }

    @Override
    public void deleteDepartment(Long id) {
        departmentMapper.deleteById(id);
    }
}
