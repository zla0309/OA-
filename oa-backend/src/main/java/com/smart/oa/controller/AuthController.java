package com.smart.oa.controller;

import com.smart.oa.entity.User;
import com.smart.oa.service.UserService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");
        Map<String, Object> data = userService.login(username, password);
        return Result.success(data);
    }

    @PostMapping("/register")
    public Result<Void> register(@RequestBody User user) {
        userService.createUser(user);
        return Result.success();
    }

    @PostMapping("/logout")
    public Result<Void> logout() {
        // Since JWT is stateless on server, we just return success
        return Result.success();
    }

    @GetMapping("/info")
    public Result<User> info() {
        Long userId = UserHolder.getUserId();
        User user = userService.getInfo(userId);
        return Result.success(user);
    }
}
