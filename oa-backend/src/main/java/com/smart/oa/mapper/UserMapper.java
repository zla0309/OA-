package com.smart.oa.mapper;

import com.smart.oa.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface UserMapper {

    @Select("SELECT u.*, d.name as dept_name, r.role_name as role_name FROM sys_user u " +
            "LEFT JOIN sys_department d ON u.dept_id = d.id " +
            "LEFT JOIN sys_role r ON u.role_id = r.id " +
            "WHERE u.username = #{username} AND u.is_deleted = 0")
    User selectByUsername(@Param("username") String username);

    @Select("SELECT u.*, d.name as dept_name, r.role_name as role_name FROM sys_user u " +
            "LEFT JOIN sys_department d ON u.dept_id = d.id " +
            "LEFT JOIN sys_role r ON u.role_id = r.id " +
            "WHERE u.id = #{id} AND u.is_deleted = 0")
    User selectById(@Param("id") Long id);

    List<User> selectList(@Param("name") String name, @Param("deptId") Long deptId, @Param("status") Integer status);

    int insert(User user);

    int update(User user);

    @Update("UPDATE sys_user SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    @Update("UPDATE sys_user SET status = #{status} WHERE id = #{id}")
    int updateStatus(@Param("id") Long id, @Param("status") Integer status);
}
