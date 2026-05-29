package com.smart.oa.service;

import com.smart.oa.entity.Salary;
import java.util.List;

public interface SalaryService {
    void createSalary(Salary salary);
    void updateSalary(Salary salary);
    void deleteSalary(Long id);
    Salary getSalary(Long id);
    List<Salary> listSalaries(Long userId, String month);
}
