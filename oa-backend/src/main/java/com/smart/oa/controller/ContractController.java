package com.smart.oa.controller;

import com.smart.oa.entity.Contract;
import com.smart.oa.service.ContractService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/contracts")
public class ContractController {

    @Autowired
    private ContractService contractService;

    @GetMapping
    public Result<List<Contract>> list(@RequestParam(required = false) String title,
                                       @RequestParam(required = false) Integer type,
                                       @RequestParam(required = false) Integer status) {
        // Normally users see their own or all contracts if they have access. 
        // For simplicity, let's list all matching contracts.
        List<Contract> list = contractService.listContracts(title, type, status);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<Contract> getById(@PathVariable Long id) {
        return Result.success(contractService.getContract(id));
    }

    @PostMapping
    public Result<Void> create(@RequestBody Contract contract) {
        if (contract.getCreatorId() == null) {
            contract.setCreatorId(UserHolder.getUserId());
        }
        contractService.createContract(contract);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Contract contract) {
        contract.setId(id);
        contractService.updateContract(contract);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        contractService.deleteContract(id);
        return Result.success();
    }
}
