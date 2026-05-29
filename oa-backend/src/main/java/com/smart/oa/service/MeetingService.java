package com.smart.oa.service;

import com.smart.oa.entity.Meeting;
import java.util.List;

public interface MeetingService {
    void createMeeting(Meeting meeting);
    void updateMeeting(Meeting meeting);
    void deleteMeeting(Long id);
    Meeting getMeeting(Long id);
    List<Meeting> listMeetings(String title, Integer status, Long organizerId);
}
