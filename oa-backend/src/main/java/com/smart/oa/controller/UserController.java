package com.smart.oa.controller;

import com.smart.oa.entity.User;
import com.smart.oa.service.UserService;
import com.smart.oa.util.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping
    public Result<List<User>> list(@RequestParam(required = false) String name,
                                   @RequestParam(required = false) Long deptId,
                                   @RequestParam(required = false) Integer status) {
        List<User> list = userService.listUsers(name, deptId, status);
        return Result.success(list);
    }

    @PostMapping
    public Result<Void> create(@RequestBody User user) {
        userService.createUser(user);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody User user) {
        user.setId(id);
        userService.updateUser(user);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        userService.deleteUser(id);
        return Result.success();
    }

    @PutMapping("/{id}/status")
    public Result<Void> updateStatus(@PathVariable Long id, @RequestBody User statusObj) {
        userService.updateUserStatus(id, statusObj.getStatus());
        return Result.success();
    }
}
