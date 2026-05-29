package com.smart.oa.service;

import com.smart.oa.entity.Schedule;
import java.util.List;

public interface ScheduleService {
    void createSchedule(Schedule schedule);
    void updateSchedule(Schedule schedule);
    void deleteSchedule(Long id);
    Schedule getSchedule(Long id);
    List<Schedule> listSchedules(Long userId, String date);
}
