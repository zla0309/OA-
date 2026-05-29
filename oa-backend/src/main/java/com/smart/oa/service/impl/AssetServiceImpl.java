package com.smart.oa.service.impl;

import com.smart.oa.entity.Asset;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.AssetMapper;
import com.smart.oa.service.AssetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AssetServiceImpl implements AssetService {

    @Autowired
    private AssetMapper assetMapper;

    @Override
    public void createAsset(Asset asset) {
        assetMapper.insert(asset);
    }

    @Override
    public void updateAsset(Asset asset) {
        Asset existing = assetMapper.selectById(asset.getId());
        if (existing == null) {
            throw new CustomException("资产不存在！");
        }
        assetMapper.update(asset);
    }

    @Override
    public void deleteAsset(Long id) {
        assetMapper.deleteById(id);
    }

    @Override
    public Asset getAsset(Long id) {
        Asset asset = assetMapper.selectById(id);
        if (asset == null) {
            throw new CustomException("资产不存在！");
        }
        return asset;
    }

    @Override
    public List<Asset> listAssets(String name, String type, Integer status, Long userId) {
        return assetMapper.selectList(name, type, status, userId);
    }
}
