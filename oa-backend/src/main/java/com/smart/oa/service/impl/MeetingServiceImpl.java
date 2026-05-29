package com.smart.oa.service.impl;

import com.smart.oa.entity.Meeting;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.MeetingMapper;
import com.smart.oa.service.MeetingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MeetingServiceImpl implements MeetingService {

    @Autowired
    private MeetingMapper meetingMapper;

    @Override
    public void createMeeting(Meeting meeting) {
        meeting.setStatus(0); // 未开始
        meetingMapper.insert(meeting);
    }

    @Override
    public void updateMeeting(Meeting meeting) {
        Meeting existing = meetingMapper.selectById(meeting.getId());
        if (existing == null) {
            throw new CustomException("会议不存在！");
        }
        meetingMapper.update(meeting);
    }

    @Override
    public void deleteMeeting(Long id) {
        meetingMapper.deleteById(id);
    }

    @Override
    public Meeting getMeeting(Long id) {
        Meeting meeting = meetingMapper.selectById(id);
        if (meeting == null) {
            throw new CustomException("会议不存在！");
        }
        return meeting;
    }

    @Override
    public List<Meeting> listMeetings(String title, Integer status, Long organizerId) {
        return meetingMapper.selectList(title, status, organizerId);
    }
}
