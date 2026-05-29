package com.smart.oa.mapper;

import com.smart.oa.entity.Message;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface MessageMapper {

    @Select("SELECT m.*, u.name as receiver_name FROM message m " +
            "LEFT JOIN sys_user u ON m.receiver_id = u.id " +
            "WHERE m.id = #{id} AND m.is_deleted = 0")
    Message selectById(@Param("id") Long id);

    @Insert("INSERT INTO message (receiver_id, type, title, content, is_read, biz_id, created_at) " +
            "VALUES (#{receiverId}, #{type}, #{title}, #{content}, #{isRead}, #{bizId}, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Message message);

    int update(Message message);

    @Update("UPDATE message SET is_read = 1 WHERE id = #{id}")
    int markAsRead(@Param("id") Long id);

    @Update("UPDATE message SET is_read = 1 WHERE receiver_id = #{receiverId}")
    int markAllAsRead(@Param("receiverId") Long receiverId);

    @Update("UPDATE message SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Message> selectList(@Param("receiverId") Long receiverId, 
                             @Param("type") Integer type,
                             @Param("isRead") Integer isRead);
}
