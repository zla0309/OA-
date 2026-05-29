package com.smart.oa.service;

import com.smart.oa.entity.Asset;
import java.util.List;

public interface AssetService {
    void createAsset(Asset asset);
    void updateAsset(Asset asset);
    void deleteAsset(Long id);
    Asset getAsset(Long id);
    List<Asset> listAssets(String name, String type, Integer status, Long userId);
}
