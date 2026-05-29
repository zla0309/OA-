package com.smart.oa.service;

import com.smart.oa.entity.Handover;
import java.util.List;

public interface HandoverService {
    void createHandover(Handover handover);
    void updateHandover(Handover handover);
    void deleteHandover(Long id);
    Handover getHandover(Long id);
    List<Handover> listHandovers(Long fromUserId, Long toUserId, Integer status);
}
