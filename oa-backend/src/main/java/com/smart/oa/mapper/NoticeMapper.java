package com.smart.oa.mapper;

import com.smart.oa.entity.Notice;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface NoticeMapper {

    @Select("SELECT n.*, u.name as publisher_name FROM notice n " +
            "LEFT JOIN sys_user u ON n.publisher_id = u.id " +
            "WHERE n.id = #{id} AND n.is_deleted = 0")
    Notice selectById(@Param("id") Long id);

    @Insert("INSERT INTO notice (type, title, content, publisher_id, status, created_at) " +
            "VALUES (#{type}, #{title}, #{content}, #{publisherId}, #{status}, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Notice notice);

    int update(Notice notice);

    @Update("UPDATE notice SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Notice> selectList(@Param("title") String title, 
                            @Param("type") Integer type,
                            @Param("status") Integer status);
}
