package com.smart.oa.service.impl;

import com.smart.oa.entity.Message;
import com.smart.oa.exception.CustomException;
import com.smart.oa.mapper.MessageMapper;
import com.smart.oa.service.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MessageServiceImpl implements MessageService {

    @Autowired
    private MessageMapper messageMapper;

    @Override
    public void createMessage(Message message) {
        message.setIsRead(0); // 未读
        messageMapper.insert(message);
    }

    @Override
    public void updateMessage(Message message) {
        Message existing = messageMapper.selectById(message.getId());
        if (existing == null) {
            throw new CustomException("消息不存在！");
        }
        messageMapper.update(message);
    }

    @Override
    public void deleteMessage(Long id) {
        messageMapper.deleteById(id);
    }

    @Override
    public Message getMessage(Long id) {
        Message message = messageMapper.selectById(id);
        if (message == null) {
            throw new CustomException("消息不存在！");
        }
        return message;
    }

    @Override
    public void markAsRead(Long id) {
        messageMapper.markAsRead(id);
    }

    @Override
    public void markAllAsRead(Long receiverId) {
        messageMapper.markAllAsRead(receiverId);
    }

    @Override
    public List<Message> listMessages(Long receiverId, Integer type, Integer isRead) {
        return messageMapper.selectList(receiverId, type, isRead);
    }
}
