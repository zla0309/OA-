package com.smart.oa.service;

import com.smart.oa.entity.Message;
import java.util.List;

public interface MessageService {
    void createMessage(Message message);
    void updateMessage(Message message);
    void deleteMessage(Long id);
    Message getMessage(Long id);
    void markAsRead(Long id);
    void markAllAsRead(Long receiverId);
    List<Message> listMessages(Long receiverId, Integer type, Integer isRead);
}
