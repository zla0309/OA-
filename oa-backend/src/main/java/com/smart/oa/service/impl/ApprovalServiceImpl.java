package com.smart.oa.service.impl;

import com.smart.oa.entity.Approval;
import com.smart.oa.entity.ApprovalNode;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.ApprovalMapper;
import com.smart.oa.service.ApprovalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ApprovalServiceImpl implements ApprovalService {

    @Autowired
    private ApprovalMapper approvalMapper;

    @Override
    @Transactional
    public void submit(Approval approval, List<Long> approverIds) {
        if (approverIds == null || approverIds.isEmpty()) {
            throw new CustomException("请指定审批链处理人！");
        }

        // Generate approval number
        String dateStr = new SimpleDateFormat("yyyyMMdd").format(new Date());
        String approvalNo = "AP" + dateStr + (System.currentTimeMillis() % 1000000);
        approval.setApprovalNo(approvalNo);
        approval.setStatus(0); // 待审批

        approvalMapper.insertApproval(approval);

        // Insert approval nodes
        for (int i = 0; i < approverIds.size(); i++) {
            ApprovalNode node = new ApprovalNode();
            node.setApprovalId(approval.getId());
            node.setApproverId(approverIds.get(i));
            node.setNodeOrder(i + 1);
            node.setResult(0); // 待审
            approvalMapper.insertNode(node);
        }
    }

    @Override
    public List<Approval> list(Long userId, Integer status, String type, Boolean isTodo) {
        if (Boolean.TRUE.equals(isTodo)) {
            // Find approvals that are pending this user's action
            return approvalMapper.selectApprovalList(null, 0, type, userId);
        } else {
            // Find approvals submitted by this user
            return approvalMapper.selectApprovalList(userId, status, type, null);
        }
    }

    @Override
    @Transactional
    public void approve(Long approvalId, Long approverId, Integer result, String comment) {
        Approval approval = approvalMapper.selectApprovalById(approvalId);
        if (approval == null) {
            throw new CustomException("审批单不存在！");
        }
        if (approval.getStatus() != 0) {
            throw new CustomException("审批单已结束，无法进行处理！");
        }

        // 管理员(roleId=1)可绕过审批链，直接处理任意待审批单
        Long roleId = com.smart.oa.util.UserHolder.getRoleId();
        boolean isAdmin = roleId != null && roleId == 1L;

        if (isAdmin) {
            // 管理员直接更新审批状态，无需在节点链中
            approvalMapper.updateApprovalStatus(approvalId, result == 2 ? 2 : 1);
            return;
        }

        // Find active node for this approver
        ApprovalNode activeNode = approvalMapper.selectActiveNodeForApprover(approvalId, approverId);
        if (activeNode == null) {
            throw new CustomException("无权审批或还未轮到您审批！");
        }

        // Check if there are preceding nodes that are still pending (result = 0)
        List<ApprovalNode> allNodes = approvalMapper.selectNodesByApprovalId(approvalId);
        for (ApprovalNode node : allNodes) {
            if (node.getNodeOrder() < activeNode.getNodeOrder() && node.getResult() == 0) {
                throw new CustomException("前置节点尚未审批通过，请等待！");
            }
        }

        // Update current node result
        approvalMapper.updateNodeResult(activeNode.getId(), result, comment);

        if (result == 2) {
            // Rejected
            approvalMapper.updateApprovalStatus(approvalId, 2); // 已拒绝
        } else if (result == 1) {
            // Approved, check if this was the last node
            boolean allApproved = true;
            for (ApprovalNode node : allNodes) {
                if (node.getId().equals(activeNode.getId())) {
                    continue; // Skip current
                }
                if (node.getResult() == 0) {
                    allApproved = false;
                    break;
                }
            }
            if (allApproved) {
                approvalMapper.updateApprovalStatus(approvalId, 1); // 已通过
            }
        }
    }

    @Override
    public Map<String, Object> getDetails(Long id) {
        Approval approval = approvalMapper.selectApprovalById(id);
        if (approval == null) {
            throw new CustomException("审批单不存在！");
        }
        List<ApprovalNode> nodes = approvalMapper.selectNodesByApprovalId(id);

        Map<String, Object> details = new HashMap<>();
        details.put("approval", approval);
        details.put("nodes", nodes);
        return details;
    }
}
