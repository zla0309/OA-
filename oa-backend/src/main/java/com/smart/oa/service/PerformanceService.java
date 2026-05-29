package com.smart.oa.service;

import com.smart.oa.entity.Performance;
import java.util.List;

public interface PerformanceService {
    void createPerformance(Performance performance);
    void updatePerformance(Performance performance);
    void deletePerformance(Long id);
    Performance getPerformance(Long id);
    List<Performance> listPerformances(Long userId, String month);
}
