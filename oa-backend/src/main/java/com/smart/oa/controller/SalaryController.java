package com.smart.oa.controller;

import com.smart.oa.entity.Salary;
import com.smart.oa.service.SalaryService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.smart.oa.entity.Approval;
import com.smart.oa.service.ApprovalService;
import java.util.List;
import java.util.Arrays;

@RestController
@RequestMapping("/api/salary")
public class SalaryController {

    @Autowired
    private SalaryService salaryService;
    
    @Autowired
    private ApprovalService approvalService;

    @GetMapping
    public Result<List<Salary>> list(@RequestParam(required = false) Long userId,
                                     @RequestParam(required = false) String month) {
        Long queryUserId = userId;
        if (!"管理员".equals(UserHolder.getRole()) && queryUserId == null) {
            queryUserId = UserHolder.getUserId();
        }
        List<Salary> list = salaryService.listSalaries(queryUserId, month);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<Salary> getById(@PathVariable Long id) {
        Salary s = salaryService.getSalary(id);
        if (!"管理员".equals(UserHolder.getRole()) && !s.getUserId().equals(UserHolder.getUserId())) {
            return Result.error("您无权查看此薪资记录！");
        }
        return Result.success(s);
    }

    @PostMapping
    public Result<Void> create(@RequestBody Salary salary) {
        if (!"管理员".equals(UserHolder.getRole())) {
            return Result.error("只有管理员可以发放薪资！");
        }
        salaryService.createSalary(salary);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Salary salary) {
        if (!"管理员".equals(UserHolder.getRole())) {
            return Result.error("只有管理员可以修改薪资记录！");
        }
        Salary oldSalary = salaryService.getSalary(id);
        salary.setId(id);
        salaryService.updateSalary(salary);
        
        if ((oldSalary.getStatus() == null || oldSalary.getStatus() != 1) && salary.getStatus() != null && salary.getStatus() == 1) {
            Approval approval = new Approval();
            approval.setType("薪资发放");
            approval.setTitle(salary.getMonth() + "月给" + oldSalary.getUserName() + "的薪资发放审批");
            approval.setContent("{\"salaryId\":" + id + ", \"reason\":\"请审批本月薪资单\"}");
            approval.setApplicantId(UserHolder.getUserId());
            approvalService.submit(approval, Arrays.asList(UserHolder.getUserId())); // Assigned to current admin
        }
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        if (!"管理员".equals(UserHolder.getRole())) {
            return Result.error("只有管理员可以删除薪资记录！");
        }
        salaryService.deleteSalary(id);
        return Result.success();
    }
}
