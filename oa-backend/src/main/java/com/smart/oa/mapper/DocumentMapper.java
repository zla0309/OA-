package com.smart.oa.mapper;

import com.smart.oa.entity.Document;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface DocumentMapper {

    @Select("SELECT d.*, u.name as uploader_name FROM document d " +
            "LEFT JOIN sys_user u ON d.uploader_id = u.id " +
            "WHERE d.id = #{id} AND d.is_deleted = 0")
    Document selectById(@Param("id") Long id);

    @Insert("INSERT INTO document (filename, type, size, uploader_id, folder_id, permission, file_url, updated_at) " +
            "VALUES (#{filename}, #{type}, #{size}, #{uploaderId}, #{folderId}, #{permission}, #{fileUrl}, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Document document);

    int update(Document document);

    @Update("UPDATE document SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Document> selectList(@Param("filename") String filename, 
                              @Param("uploaderId") Long uploaderId,
                              @Param("folderId") Long folderId);
}
