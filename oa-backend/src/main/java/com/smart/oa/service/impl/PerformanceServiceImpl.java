package com.smart.oa.service.impl;

import com.smart.oa.entity.Performance;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.PerformanceMapper;
import com.smart.oa.service.PerformanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PerformanceServiceImpl implements PerformanceService {

    @Autowired
    private PerformanceMapper performanceMapper;

    @Override
    public void createPerformance(Performance performance) {
        // Automatically compute totalScore and grade
        computeScoreAndGrade(performance);
        performanceMapper.insert(performance);
    }

    @Override
    public void updatePerformance(Performance performance) {
        Performance existing = performanceMapper.selectById(performance.getId());
        if (existing == null) {
            throw new CustomException("绩效不存在！");
        }
        computeScoreAndGrade(performance);
        performanceMapper.update(performance);
    }

    private void computeScoreAndGrade(Performance p) {
        int work = p.getWorkScore() != null ? p.getWorkScore() : 0;
        int attitude = p.getAttitudeScore() != null ? p.getAttitudeScore() : 0;
        int teamwork = p.getTeamworkScore() != null ? p.getTeamworkScore() : 0;
        int innovation = p.getInnovationScore() != null ? p.getInnovationScore() : 0;
        
        int total = (work + attitude + teamwork + innovation) / 4;
        p.setTotalScore(total);
        
        if (total >= 90) {
            p.setGrade("A");
        } else if (total >= 80) {
            p.setGrade("B");
        } else if (total >= 60) {
            p.setGrade("C");
        } else {
            p.setGrade("D");
        }
    }

    @Override
    public void deletePerformance(Long id) {
        performanceMapper.deleteById(id);
    }

    @Override
    public Performance getPerformance(Long id) {
        Performance performance = performanceMapper.selectById(id);
        if (performance == null) {
            throw new CustomException("绩效不存在！");
        }
        return performance;
    }

    @Override
    public List<Performance> listPerformances(Long userId, String month) {
        return performanceMapper.selectList(userId, month);
    }
}
