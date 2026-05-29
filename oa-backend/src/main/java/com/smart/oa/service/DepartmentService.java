package com.smart.oa.service;

import com.smart.oa.entity.Department;
import java.util.List;

public interface DepartmentService {
    List<Department> listAll();
    void addDepartment(Department department);
    void updateDepartment(Department department);
    void deleteDepartment(Long id);
}
