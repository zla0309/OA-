package com.smart.oa.controller;

import com.smart.oa.entity.Meeting;
import com.smart.oa.service.MeetingService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/meetings")
public class MeetingController {

    @Autowired
    private MeetingService meetingService;

    @GetMapping
    public Result<List<Meeting>> list(@RequestParam(required = false) String title,
                                     @RequestParam(required = false) Integer status,
                                     @RequestParam(required = false) Long organizerId) {
        Long queryOrganizerId = organizerId;
        if (!"管理员".equals(UserHolder.getRole()) && queryOrganizerId == null) {
            queryOrganizerId = UserHolder.getUserId();
        }
        List<Meeting> list = meetingService.listMeetings(title, status, queryOrganizerId);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<Meeting> getById(@PathVariable Long id) {
        return Result.success(meetingService.getMeeting(id));
    }

    @PostMapping
    public Result<Void> create(@RequestBody Meeting meeting) {
        if (meeting.getOrganizerId() == null) {
            meeting.setOrganizerId(UserHolder.getUserId());
        }
        meetingService.createMeeting(meeting);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Meeting meeting) {
        meeting.setId(id);
        meetingService.updateMeeting(meeting);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        meetingService.deleteMeeting(id);
        return Result.success();
    }
}
