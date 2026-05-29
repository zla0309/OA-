package com.smart.oa.service.impl;

import com.smart.oa.entity.Contract;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.ContractMapper;
import com.smart.oa.service.ContractService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ContractServiceImpl implements ContractService {

    @Autowired
    private ContractMapper contractMapper;

    @Override
    public void createContract(Contract contract) {
        contractMapper.insert(contract);
    }

    @Override
    public void updateContract(Contract contract) {
        Contract existing = contractMapper.selectById(contract.getId());
        if (existing == null) {
            throw new CustomException("合同不存在！");
        }
        contractMapper.update(contract);
    }

    @Override
    public void deleteContract(Long id) {
        contractMapper.deleteById(id);
    }

    @Override
    public Contract getContract(Long id) {
        Contract contract = contractMapper.selectById(id);
        if (contract == null) {
            throw new CustomException("合同不存在！");
        }
        return contract;
    }

    @Override
    public List<Contract> listContracts(String title, Integer type, Integer status) {
        return contractMapper.selectList(title, type, status);
    }
}
