package com.smart.oa.controller;

import com.smart.oa.entity.Asset;
import com.smart.oa.service.AssetService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/assets")
public class AssetController {

    @Autowired
    private AssetService assetService;

    @GetMapping
    public Result<List<Asset>> list(@RequestParam(required = false) String name,
                                    @RequestParam(required = false) String type,
                                    @RequestParam(required = false) Integer status,
                                    @RequestParam(required = false) Long userId) {
        Long queryUserId = userId;
        if (!"管理员".equals(UserHolder.getRole()) && queryUserId == null) {
            // If normal user queries assets, usually they only want to see their own assets
            queryUserId = UserHolder.getUserId();
        }
        List<Asset> list = assetService.listAssets(name, type, status, queryUserId);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<Asset> getById(@PathVariable Long id) {
        return Result.success(assetService.getAsset(id));
    }

    @PostMapping
    public Result<Void> create(@RequestBody Asset asset) {
        // Can be created by admin, or request by user
        assetService.createAsset(asset);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Asset asset) {
        asset.setId(id);
        assetService.updateAsset(asset);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        assetService.deleteAsset(id);
        return Result.success();
    }
}
