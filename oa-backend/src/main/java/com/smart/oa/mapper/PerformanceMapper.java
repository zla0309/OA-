package com.smart.oa.mapper;

import com.smart.oa.entity.Performance;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface PerformanceMapper {

    @Select("SELECT p.*, u.name as user_name, d.name as dept_name FROM performance p " +
            "LEFT JOIN sys_user u ON p.user_id = u.id " +
            "LEFT JOIN sys_department d ON u.dept_id = d.id " +
            "WHERE p.id = #{id} AND p.is_deleted = 0")
    Performance selectById(@Param("id") Long id);

    @Insert("INSERT INTO performance (user_id, month, work_score, attitude_score, teamwork_score, innovation_score, total_score, grade, created_at) " +
            "VALUES (#{userId}, #{month}, #{workScore}, #{attitudeScore}, #{teamworkScore}, #{innovationScore}, #{totalScore}, #{grade}, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Performance performance);

    int update(Performance performance);

    @Update("UPDATE performance SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Performance> selectList(@Param("userId") Long userId, 
                                 @Param("month") String month);
}
