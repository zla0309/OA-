package com.smart.oa.mapper;

import com.smart.oa.entity.AttendanceRecord;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.Date;
import java.util.List;

@Mapper
public interface AttendanceMapper {

    @Select("SELECT * FROM att_record WHERE user_id = #{userId} AND date = #{date} AND is_deleted = 0 LIMIT 1")
    AttendanceRecord selectTodayRecord(@Param("userId") Long userId, @Param("date") java.sql.Date date);

    @Insert("INSERT INTO att_record (user_id, date, clock_in, clock_out, work_hours, status, created_at) " +
            "VALUES (#{userId}, #{date}, #{clockIn}, #{clockOut}, #{workHours}, #{status}, CURRENT_TIMESTAMP)")
    int insertRecord(AttendanceRecord record);

    @Update("UPDATE att_record SET clock_out = #{clockOut}, work_hours = #{workHours}, status = #{status} " +
            "WHERE id = #{id}")
    int updateRecord(AttendanceRecord record);

    List<AttendanceRecord> selectList(@Param("userId") Long userId, 
                                      @Param("startDate") java.sql.Date startDate, 
                                      @Param("endDate") java.sql.Date endDate, 
                                      @Param("status") Integer status);
}
