package com.smart.oa.service;

import com.smart.oa.entity.Notice;
import java.util.List;

public interface NoticeService {
    void createNotice(Notice notice);
    void updateNotice(Notice notice);
    void deleteNotice(Long id);
    Notice getNotice(Long id);
    List<Notice> listNotices(String title, Integer type, Integer status);
}
