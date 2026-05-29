package com.smart.oa.mapper;

import com.smart.oa.entity.Meeting;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface MeetingMapper {

    @Select("SELECT m.*, u.name as organizer_name FROM meeting m " +
            "LEFT JOIN sys_user u ON m.organizer_id = u.id " +
            "WHERE m.id = #{id} AND m.is_deleted = 0")
    Meeting selectById(@Param("id") Long id);

    @Insert("INSERT INTO meeting (title, room, organizer_id, start_time, end_time, attendee_ids, status, created_at) " +
            "VALUES (#{title}, #{room}, #{organizerId}, #{startTime}, #{endTime}, #{attendeeIds}, #{status}, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Meeting meeting);

    int update(Meeting meeting);

    @Update("UPDATE meeting SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Meeting> selectList(@Param("title") String title, 
                             @Param("status") Integer status, 
                             @Param("organizerId") Long organizerId);
}
