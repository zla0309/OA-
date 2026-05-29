package com.smart.oa.mapper;

import com.smart.oa.entity.Project;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface ProjectMapper {

    @Select("SELECT p.*, u.name as leader_name FROM project p " +
            "LEFT JOIN sys_user u ON p.leader_id = u.id " +
            "WHERE p.id = #{id} AND p.is_deleted = 0")
    Project selectById(@Param("id") Long id);

    @Insert("INSERT INTO project (name, leader_id, dept_ids, start_date, end_date, progress, status, created_at) " +
            "VALUES (#{name}, #{leaderId}, #{deptIds}, #{startDate}, #{endDate}, #{progress}, #{status}, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Project project);

    int update(Project project);

    @Update("UPDATE project SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Project> selectList(@Param("name") String name, 
                             @Param("status") Integer status, 
                             @Param("leaderId") Long leaderId);
}
