package com.smart.oa.mapper;

import com.smart.oa.entity.Schedule;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface ScheduleMapper {

    @Select("SELECT s.*, u.name as user_name FROM schedule s " +
            "LEFT JOIN sys_user u ON s.user_id = u.id " +
            "WHERE s.id = #{id} AND s.is_deleted = 0")
    Schedule selectById(@Param("id") Long id);

    @Insert("INSERT INTO schedule (user_id, title, date, start_time, end_time, description, color, created_at) " +
            "VALUES (#{userId}, #{title}, #{date}, #{startTime}, #{endTime}, #{description}, #{color}, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Schedule schedule);

    int update(Schedule schedule);

    @Update("UPDATE schedule SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Schedule> selectList(@Param("userId") Long userId, 
                              @Param("date") String date);
}
