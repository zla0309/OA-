package com.smart.oa.service;

import com.smart.oa.entity.User;
import java.util.List;
import java.util.Map;

public interface UserService {
    Map<String, Object> login(String username, String password);
    User getInfo(Long userId);
    List<User> listUsers(String name, Long deptId, Integer status);
    void createUser(User user);
    void updateUser(User user);
    void deleteUser(Long id);
    void updateUserStatus(Long id, Integer status);
}
