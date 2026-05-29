package com.smart.oa.mapper;

import com.smart.oa.entity.Salary;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface SalaryMapper {

    @Select("SELECT s.*, u.name as user_name, d.name as dept_name FROM salary s " +
            "LEFT JOIN sys_user u ON s.user_id = u.id " +
            "LEFT JOIN sys_department d ON u.dept_id = d.id " +
            "WHERE s.id = #{id} AND s.is_deleted = 0")
    Salary selectById(@Param("id") Long id);

    int insert(Salary salary);

    int update(Salary salary);

    @Update("UPDATE salary SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Salary> selectList(@Param("userId") Long userId, 
                            @Param("month") String month);
}
