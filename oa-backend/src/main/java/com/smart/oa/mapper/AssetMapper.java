package com.smart.oa.mapper;

import com.smart.oa.entity.Asset;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface AssetMapper {

    @Select("SELECT a.*, u.name as user_name FROM asset a " +
            "LEFT JOIN sys_user u ON a.user_id = u.id " +
            "WHERE a.id = #{id} AND a.is_deleted = 0")
    Asset selectById(@Param("id") Long id);

    @Insert("INSERT INTO asset (name, type, asset_no, user_id, status, acquired_date, created_at) " +
            "VALUES (#{name}, #{type}, #{assetNo}, #{userId}, #{status}, #{acquiredDate}, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Asset asset);

    int update(Asset asset);

    @Update("UPDATE asset SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Asset> selectList(@Param("name") String name, 
                           @Param("type") String type,
                           @Param("status") Integer status,
                           @Param("userId") Long userId);
}
