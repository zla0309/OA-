package com.smart.oa.service.impl;

import com.smart.oa.entity.User;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.UserMapper;
import com.smart.oa.service.UserService;
import com.smart.oa.util.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    // Login security mechanism: failed attempts and locking
    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final long LOCK_TIME_DURATION = 10 * 60 * 1000; // 10 minutes in ms

    private final Map<String, Integer> failedAttempts = new ConcurrentHashMap<>();
    private final Map<String, Long> lockExpiration = new ConcurrentHashMap<>();

    @Override
    public Map<String, Object> login(String username, String password) {
        // 1. Check if user is locked
        if (isLocked(username)) {
            long remaining = (lockExpiration.get(username) - System.currentTimeMillis()) / 1000;
            throw new CustomException(403, "账户已被锁定，请在 " + remaining + " 秒后重试！");
        }

        // 2. Query user
        User user = userMapper.selectByUsername(username);
        if (user == null) {
            recordFailedAttempt(username);
            throw new CustomException(401, "用户名或密码错误！");
        }

        if (user.getStatus() != null && user.getStatus() == 0) {
            throw new CustomException(403, "该账号已离职，无法登录！");
        }

        // 3. Verify password
        if (!passwordEncoder.matches(password, user.getPassword())) {
            recordFailedAttempt(username);
            throw new CustomException(401, "用户名或密码错误！");
        }

        // 4. Reset failed attempts on successful login
        resetFailedAttempts(username);

        // 5. Generate token and return info
        String token = jwtUtils.generateToken(user.getId(), user.getUsername(), user.getRoleName(), user.getRoleId());
        
        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("user", user);
        return result;
    }

    private boolean isLocked(String username) {
        if (!lockExpiration.containsKey(username)) {
            return false;
        }
        long expire = lockExpiration.get(username);
        if (System.currentTimeMillis() > expire) {
            lockExpiration.remove(username);
            failedAttempts.remove(username);
            return false;
        }
        return true;
    }

    private void recordFailedAttempt(String username) {
        int attempts = failedAttempts.getOrDefault(username, 0) + 1;
        failedAttempts.put(username, attempts);
        if (attempts >= MAX_FAILED_ATTEMPTS) {
            lockExpiration.put(username, System.currentTimeMillis() + LOCK_TIME_DURATION);
        }
    }

    private void resetFailedAttempts(String username) {
        failedAttempts.remove(username);
        lockExpiration.remove(username);
    }

    @Override
    public User getInfo(Long userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new CustomException("用户不存在！");
        }
        user.setPassword(null); // Clear password hash for security
        return user;
    }

    @Override
    public List<User> listUsers(String name, Long deptId, Integer status) {
        return userMapper.selectList(name, deptId, status);
    }

    @Override
    public void createUser(User user) {
        // Check duplicate username
        User existing = userMapper.selectByUsername(user.getUsername());
        if (existing != null) {
            throw new CustomException("用户名已被占用！");
        }
        if (user.getStatus() == null) {
            user.setStatus(1); // 默认正常状态
        }
        if (user.getRoleId() == null) {
            user.setRoleId(2L); // 默认设置为普通员工角色
        }
        // Encrypt password
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        userMapper.insert(user);
    }

    @Override
    public void updateUser(User user) {
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        } else {
            user.setPassword(null); // Keep old password
        }
        userMapper.update(user);
    }

    @Override
    public void deleteUser(Long id) {
        userMapper.deleteById(id);
    }

    @Override
    public void updateUserStatus(Long id, Integer status) {
        userMapper.updateStatus(id, status);
    }
}
