package com.smart.oa.service.impl;

import com.smart.oa.entity.Handover;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.HandoverMapper;
import com.smart.oa.service.HandoverService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class HandoverServiceImpl implements HandoverService {

    @Autowired
    private HandoverMapper handoverMapper;

    @Override
    public void createHandover(Handover handover) {
        handover.setStatus(0); // 待交接
        handoverMapper.insert(handover);
    }

    @Override
    public void updateHandover(Handover handover) {
        Handover existing = handoverMapper.selectById(handover.getId());
        if (existing == null) {
            throw new CustomException("工作交接不存在！");
        }
        handoverMapper.update(handover);
    }

    @Override
    public void deleteHandover(Long id) {
        handoverMapper.deleteById(id);
    }

    @Override
    public Handover getHandover(Long id) {
        Handover handover = handoverMapper.selectById(id);
        if (handover == null) {
            throw new CustomException("工作交接不存在！");
        }
        return handover;
    }

    @Override
    public List<Handover> listHandovers(Long fromUserId, Long toUserId, Integer status) {
        return handoverMapper.selectList(fromUserId, toUserId, status);
    }
}
