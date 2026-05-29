package com.smart.oa.mapper;

import com.smart.oa.entity.Task;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface TaskMapper {

    @Select("SELECT t.*, u.name as assignee_name, p.name as project_name FROM task t " +
            "LEFT JOIN sys_user u ON t.assignee_id = u.id " +
            "LEFT JOIN project p ON t.project_id = p.id " +
            "WHERE t.id = #{id} AND t.is_deleted = 0")
    Task selectById(@Param("id") Long id);

    @Insert("INSERT INTO task (title, project_id, assignee_id, priority, deadline, progress, status, created_at) " +
            "VALUES (#{title}, #{projectId}, #{assigneeId}, #{priority}, #{deadline}, #{progress}, #{status}, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Task task);

    int update(Task task);

    @Update("UPDATE task SET progress = #{progress}, status = #{status} WHERE id = #{id}")
    int updateProgress(@Param("id") Long id, @Param("progress") Integer progress, @Param("status") Integer status);

    @Update("UPDATE task SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Task> selectList(@Param("assigneeId") Long assigneeId, 
                          @Param("projectId") Long projectId, 
                          @Param("status") Integer status, 
                          @Param("priority") Integer priority);
}
