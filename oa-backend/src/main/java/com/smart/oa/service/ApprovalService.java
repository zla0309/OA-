package com.smart.oa.service;

import com.smart.oa.entity.Approval;
import java.util.List;
import java.util.Map;

public interface ApprovalService {
    void submit(Approval approval, List<Long> approverIds);
    List<Approval> list(Long userId, Integer status, String type, Boolean isTodo);
    void approve(Long approvalId, Long approverId, Integer result, String comment);
    Map<String, Object> getDetails(Long id);
}
