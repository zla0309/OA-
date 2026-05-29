package com.smart.oa.service.impl;

import com.smart.oa.entity.Notice;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.NoticeMapper;
import com.smart.oa.service.NoticeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class NoticeServiceImpl implements NoticeService {

    @Autowired
    private NoticeMapper noticeMapper;

    @Override
    public void createNotice(Notice notice) {
        noticeMapper.insert(notice);
    }

    @Override
    public void updateNotice(Notice notice) {
        Notice existing = noticeMapper.selectById(notice.getId());
        if (existing == null) {
            throw new CustomException("公告不存在！");
        }
        noticeMapper.update(notice);
    }

    @Override
    public void deleteNotice(Long id) {
        noticeMapper.deleteById(id);
    }

    @Override
    public Notice getNotice(Long id) {
        Notice notice = noticeMapper.selectById(id);
        if (notice == null) {
            throw new CustomException("公告不存在！");
        }
        return notice;
    }

    @Override
    public List<Notice> listNotices(String title, Integer type, Integer status) {
        return noticeMapper.selectList(title, type, status);
    }
}
