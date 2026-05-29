package com.smart.oa.controller;

import com.smart.oa.entity.Document;
import com.smart.oa.service.DocumentService;
import com.smart.oa.util.Result;
import com.smart.oa.util.UserHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    @Autowired
    private DocumentService documentService;

    @GetMapping
    public Result<List<Document>> list(@RequestParam(required = false) String filename,
                                       @RequestParam(required = false) Long uploaderId,
                                       @RequestParam(required = false) Long folderId) {
        // Documents can be viewed by anyone, but users see list
        List<Document> list = documentService.listDocuments(filename, uploaderId, folderId);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<Document> getById(@PathVariable Long id) {
        return Result.success(documentService.getDocument(id));
    }

    @PostMapping
    public Result<Void> create(@RequestBody Document document) {
        if (document.getUploaderId() == null) {
            document.setUploaderId(UserHolder.getUserId());
        }
        documentService.createDocument(document);
        return Result.success();
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Document document) {
        document.setId(id);
        documentService.updateDocument(document);
        return Result.success();
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        documentService.deleteDocument(id);
        return Result.success();
    }
}
