package com.smart.oa.controller;

import com.smart.oa.entity.Handover;
import com.smart.oa.service.HandoverService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/handovers")
public class HandoverController {

    @Autowired
    private HandoverService handoverService;

    @GetMapping
    public Result<List<Handover>> list(@RequestParam(required = false) Long fromUserId,
                                       @RequestParam(required = false) Long toUserId,
                                       @RequestParam(required = false) Integer status) {
        // If normal user, filter by fromUserId or toUserId. For simplicity, if not admin and both null:
        Long queryFromUserId = fromUserId;
        Long queryToUserId = toUserId;
        if (!"管理员".equals(UserHolder.getRole()) && queryFromUserId == null && queryToUserId == null) {
            queryFromUserId = UserHolder.getUserId();
        }
        List<Handover> list = handoverService.listHandovers(queryFromUserId, queryToUserId, status);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<Handover> getById(@PathVariable Long id) {
        return Result.success(handoverService.getHandover(id));
    }

    @PostMapping
    public Result<Void> create(@RequestBody Handover handover) {
        if (handover.getFromUserId() == null) {
            handover.setFromUserId(UserHolder.getUserId());
        }
        handoverService.createHandover(handover);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Handover handover) {
        handover.setId(id);
        handoverService.updateHandover(handover);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        handoverService.deleteHandover(id);
        return Result.success();
    }
}
