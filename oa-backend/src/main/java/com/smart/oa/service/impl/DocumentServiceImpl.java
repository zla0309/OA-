package com.smart.oa.service.impl;

import com.smart.oa.entity.Document;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.DocumentMapper;
import com.smart.oa.service.DocumentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class DocumentServiceImpl implements DocumentService {

    @Autowired
    private DocumentMapper documentMapper;

    @Override
    public void createDocument(Document document) {
        documentMapper.insert(document);
    }

    @Override
    public void updateDocument(Document document) {
        Document existing = documentMapper.selectById(document.getId());
        if (existing == null) {
            throw new CustomException("文档不存在！");
        }
        documentMapper.update(document);
    }

    @Override
    public void deleteDocument(Long id) {
        documentMapper.deleteById(id);
    }

    @Override
    public Document getDocument(Long id) {
        Document document = documentMapper.selectById(id);
        if (document == null) {
            throw new CustomException("文档不存在！");
        }
        return document;
    }

    @Override
    public List<Document> listDocuments(String filename, Long uploaderId, Long folderId) {
        return documentMapper.selectList(filename, uploaderId, folderId);
    }
}
