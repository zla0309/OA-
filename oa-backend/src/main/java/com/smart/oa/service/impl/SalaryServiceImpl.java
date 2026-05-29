package com.smart.oa.service.impl;

import com.smart.oa.entity.Salary;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.SalaryMapper;
import com.smart.oa.service.SalaryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;

@Service
public class SalaryServiceImpl implements SalaryService {

    @Autowired
    private SalaryMapper salaryMapper;

    @Override
    public void createSalary(Salary salary) {
        computeNetPay(salary);
        salaryMapper.insert(salary);
    }

    @Override
    public void updateSalary(Salary salary) {
        Salary existing = salaryMapper.selectById(salary.getId());
        if (existing == null) {
            throw new CustomException("薪资单不存在！");
        }
        computeNetPay(salary);
        salaryMapper.update(salary);
    }

    private void computeNetPay(Salary s) {
        BigDecimal base = s.getBaseSalary() != null ? s.getBaseSalary() : BigDecimal.ZERO;
        BigDecimal pos = s.getPositionSalary() != null ? s.getPositionSalary() : BigDecimal.ZERO;
        BigDecimal perf = s.getPerformanceSalary() != null ? s.getPerformanceSalary() : BigDecimal.ZERO;
        BigDecimal overtime = s.getOvertimePay() != null ? s.getOvertimePay() : BigDecimal.ZERO;
        BigDecimal allowances = s.getAllowances() != null ? s.getAllowances() : BigDecimal.ZERO;
        BigDecimal bonus = s.getBonus() != null ? s.getBonus() : BigDecimal.ZERO;
        
        BigDecimal payable = base.add(pos).add(perf).add(overtime).add(allowances).add(bonus);
        s.setTotalPayable(payable);

        BigDecimal pension = s.getPensionPersonal() != null ? s.getPensionPersonal() : BigDecimal.ZERO;
        BigDecimal medical = s.getMedicalPersonal() != null ? s.getMedicalPersonal() : BigDecimal.ZERO;
        BigDecimal unemployment = s.getUnemploymentPersonal() != null ? s.getUnemploymentPersonal() : BigDecimal.ZERO;
        BigDecimal housing = s.getHousingFundPersonal() != null ? s.getHousingFundPersonal() : BigDecimal.ZERO;
        BigDecimal tax = s.getPersonalTax() != null ? s.getPersonalTax() : BigDecimal.ZERO;
        BigDecimal otherDeducts = s.getOtherDeductions() != null ? s.getOtherDeductions() : BigDecimal.ZERO;

        BigDecimal deductions = pension.add(medical).add(unemployment).add(housing).add(tax).add(otherDeducts);
        s.setTotalDeductions(deductions);

        s.setNetSalary(payable.subtract(deductions));
        
        if (s.getStatus() == null) {
            s.setStatus(0);
        }
    }

    @Override
    public void deleteSalary(Long id) {
        salaryMapper.deleteById(id);
    }

    @Override
    public Salary getSalary(Long id) {
        Salary salary = salaryMapper.selectById(id);
        if (salary == null) {
            throw new CustomException("薪资单不存在！");
        }
        return salary;
    }

    @Override
    public List<Salary> listSalaries(Long userId, String month) {
        return salaryMapper.selectList(userId, month);
    }
}
