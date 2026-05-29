package com.smart.oa.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.util.Date;

@Data
public class Salary {
    private Long id;
    private Long userId;
    private String month;
    private BigDecimal baseSalary;
    private BigDecimal positionSalary;
    private BigDecimal performanceSalary;
    private BigDecimal overtimePay;
    private BigDecimal allowances;
    private BigDecimal bonus;
    private BigDecimal totalPayable;

    private BigDecimal pensionPersonal;
    private BigDecimal medicalPersonal;
    private BigDecimal unemploymentPersonal;
    private BigDecimal housingFundPersonal;
    private BigDecimal personalTax;
    private BigDecimal otherDeductions;
    private BigDecimal totalDeductions;

    private BigDecimal netSalary;

    private Integer status;
    private String remarks;
    private Date issueDate;
    private Date signDate;

    private Date createdAt;
    private Date updatedAt;
    private Integer isDeleted;

    // Join representation
    private String userName;
    private String deptName;
}
