package com.smart.oa.service;

import com.smart.oa.entity.Contract;
import java.util.List;

public interface ContractService {
    void createContract(Contract contract);
    void updateContract(Contract contract);
    void deleteContract(Long id);
    Contract getContract(Long id);
    List<Contract> listContracts(String title, Integer type, Integer status);
}
