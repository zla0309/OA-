package com.smart.oa.service.impl;

import com.smart.oa.entity.Schedule;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.ScheduleMapper;
import com.smart.oa.service.ScheduleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ScheduleServiceImpl implements ScheduleService {

    @Autowired
    private ScheduleMapper scheduleMapper;

    @Override
    public void createSchedule(Schedule schedule) {
        scheduleMapper.insert(schedule);
    }

    @Override
    public void updateSchedule(Schedule schedule) {
        Schedule existing = scheduleMapper.selectById(schedule.getId());
        if (existing == null) {
            throw new CustomException("日程不存在！");
        }
        scheduleMapper.update(schedule);
    }

    @Override
    public void deleteSchedule(Long id) {
        scheduleMapper.deleteById(id);
    }

    @Override
    public Schedule getSchedule(Long id) {
        Schedule schedule = scheduleMapper.selectById(id);
        if (schedule == null) {
            throw new CustomException("日程不存在！");
        }
        return schedule;
    }

    @Override
    public List<Schedule> listSchedules(Long userId, String date) {
        return scheduleMapper.selectList(userId, date);
    }
}
