package com.smart.oa.controller;

import com.smart.oa.entity.Approval;
import com.smart.oa.service.ApprovalService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.smart.oa.entity.Salary;
import com.smart.oa.service.SalaryService;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.Map;
import java.util.Arrays;

@RestController
@RequestMapping("/api/approval")
public class ApprovalController {

    @Autowired
    private ApprovalService approvalService;
    
    @Autowired
    private SalaryService salaryService;

    @PostMapping("/submit")
    public Result<Void> submit(@RequestBody Map<String, Object> body) {
        // Extract approval details
        Approval approval = new Approval();
        approval.setType((String) body.get("type"));
        approval.setTitle((String) body.get("title"));
        approval.setContent((String) body.get("content")); // JSON string representation
        approval.setApplicantId(UserHolder.getUserId());

        // Extract approvers chain
        @SuppressWarnings("unchecked")
        List<Integer> approversIntList = (List<Integer>) body.get("approverIds");
        if (approversIntList == null || approversIntList.isEmpty()) {
            return Result.error("审批人列表不能为空！");
        }
        List<Long> approverIds = approversIntList.stream().map(Integer::longValue).toList();

        approvalService.submit(approval, approverIds);
        return Result.success();
    }

    @GetMapping("/list")
    public Result<List<Approval>> list(@RequestParam(required = false) Integer status,
                                       @RequestParam(required = false) String type,
                                       @RequestParam(defaultValue = "false") Boolean isTodo) {
        Long userId = UserHolder.getUserId();
        List<Approval> list = approvalService.list(userId, status, type, isTodo);
        return Result.success(list);
    }

    @PostMapping("/{id}/approve")
    public Result<Void> approve(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Integer result = (Integer) body.get("result"); // 1 = Agree, 2 = Reject
        String comment = (String) body.get("comment");
        Long userId = UserHolder.getUserId();

        approvalService.approve(id, userId, result, comment);
        
        // Custom Hooks for Salary Module
        try {
            Map<String, Object> details = approvalService.getDetails(id);
            Approval approval = (Approval) details.get("approval");
            if (result == 1 && approval != null) {
                if ("薪资发放".equals(approval.getType())) {
                    ObjectMapper mapper = new ObjectMapper();
                    Map<String, Object> contentMap = mapper.readValue(approval.getContent(), Map.class);
                    if (contentMap.containsKey("salaryId")) {
                        Long salaryId = Long.valueOf(contentMap.get("salaryId").toString());
                        Salary salary = salaryService.getSalary(salaryId);
                        if (salary != null) {
                            salary.setStatus(3); // 3: 已发放
                            salaryService.updateSalary(salary);
                            
                            // 立即为员工生成一条"签收薪资"的审批
                            Approval signApproval = new Approval();
                            signApproval.setType("签收薪资");
                            signApproval.setTitle("请签收本月工资");
                            signApproval.setContent("{\"salaryId\":" + salaryId + ", \"reason\":\"本月工资已发放，请核对并签收。\"}");
                            signApproval.setApplicantId(salary.getUserId()); // Fix: Set applicant to the employee to hide it from admin
                            approvalService.submit(signApproval, Arrays.asList(salary.getUserId()));
                        }
                    }
                } else if ("签收薪资".equals(approval.getType())) {
                    ObjectMapper mapper = new ObjectMapper();
                    Map<String, Object> contentMap = mapper.readValue(approval.getContent(), Map.class);
                    if (contentMap.containsKey("salaryId")) {
                        Long salaryId = Long.valueOf(contentMap.get("salaryId").toString());
                        Salary salary = salaryService.getSalary(salaryId);
                        if (salary != null) {
                            salary.setStatus(4); // 4: 已签收
                            salary.setSignDate(new java.util.Date());
                            salaryService.updateSalary(salary);
                        }
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return Result.success();
    }

    @GetMapping("/{id}")
    public Result<Map<String, Object>> get(@PathVariable Long id) {
        Map<String, Object> details = approvalService.getDetails(id);
        return Result.success(details);
    }
}
