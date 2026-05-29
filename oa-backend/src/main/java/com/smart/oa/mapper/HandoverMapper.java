package com.smart.oa.mapper;

import com.smart.oa.entity.Handover;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface HandoverMapper {

    @Select("SELECT h.*, u1.name as from_user_name, u2.name as to_user_name FROM handover h " +
            "LEFT JOIN sys_user u1 ON h.from_user_id = u1.id " +
            "LEFT JOIN sys_user u2 ON h.to_user_id = u2.id " +
            "WHERE h.id = #{id} AND h.is_deleted = 0")
    Handover selectById(@Param("id") Long id);

    @Insert("INSERT INTO handover (from_user_id, to_user_id, content, status, created_at) " +
            "VALUES (#{fromUserId}, #{toUserId}, #{content}, #{status}, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Handover handover);

    int update(Handover handover);

    @Update("UPDATE handover SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Handover> selectList(@Param("fromUserId") Long fromUserId, 
                              @Param("toUserId") Long toUserId,
                              @Param("status") Integer status);
}
