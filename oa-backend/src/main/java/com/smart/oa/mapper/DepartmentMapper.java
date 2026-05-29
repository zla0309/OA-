package com.smart.oa.mapper;

import com.smart.oa.entity.Department;
import org.apache.ibatis.annotations.Mapper;
import java.util.List;

@Mapper
public interface DepartmentMapper {
    List<Department> selectAll();
    void insert(Department department);
    void update(Department department);
    void deleteById(Long id);
}
