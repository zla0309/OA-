package com.smart.oa.controller;

import com.smart.oa.entity.Message;
import com.smart.oa.service.MessageService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    @Autowired
    private MessageService messageService;

    @GetMapping
    public Result<List<Message>> list(@RequestParam(required = false) Long receiverId,
                                      @RequestParam(required = false) Integer type,
                                      @RequestParam(required = false) Integer isRead) {
        Long queryReceiverId = receiverId;
        if (!"管理员".equals(UserHolder.getRole()) && queryReceiverId == null) {
            queryReceiverId = UserHolder.getUserId();
        }
        List<Message> list = messageService.listMessages(queryReceiverId, type, isRead);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<Message> getById(@PathVariable Long id) {
        return Result.success(messageService.getMessage(id));
    }

    @PostMapping
    public Result<Void> create(@RequestBody Message message) {
        messageService.createMessage(message);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Message message) {
        message.setId(id);
        messageService.updateMessage(message);
        return Result.success();
    }

    @PutMapping("/{id}/read")
    public Result<Void> markAsRead(@PathVariable Long id) {
        messageService.markAsRead(id);
        return Result.success();
    }

    @PostMapping("/read-all")
    public Result<Void> markAllAsRead() {
        messageService.markAllAsRead(UserHolder.getUserId());
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        messageService.deleteMessage(id);
        return Result.success();
    }
}
