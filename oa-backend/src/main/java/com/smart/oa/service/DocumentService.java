package com.smart.oa.service;

import com.smart.oa.entity.Document;
import java.util.List;

public interface DocumentService {
    void createDocument(Document document);
    void updateDocument(Document document);
    void deleteDocument(Long id);
    Document getDocument(Long id);
    List<Document> listDocuments(String filename, Long uploaderId, Long folderId);
}
