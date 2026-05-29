package com.smart.oa.controller;

import com.smart.oa.entity.Notice;
import com.smart.oa.service.NoticeService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notices")
public class NoticeController {

    @Autowired
    private NoticeService noticeService;

    @GetMapping
    public Result<List<Notice>> list(@RequestParam(required = false) String title,
                                     @RequestParam(required = false) Integer type,
                                     @RequestParam(required = false) Integer status) {
        List<Notice> list = noticeService.listNotices(title, type, status);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<Notice> getById(@PathVariable Long id) {
        return Result.success(noticeService.getNotice(id));
    }

    @PostMapping
    public Result<Void> create(@RequestBody Notice notice) {
        noticeService.createNotice(notice);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Notice notice) {
        notice.setId(id);
        noticeService.updateNotice(notice);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        noticeService.deleteNotice(id);
        return Result.success();
    }
}
