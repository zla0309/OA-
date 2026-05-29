package com.smart.oa.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.util.Date;

@Data
public class Contract {
    private Long id;
    private String contractNo;
    private String title;
    private Integer type; // 0采购合同/1销售合同/2服务合同/3劳动合同
    private String partyA;
    private String partyB;
    private BigDecimal amount;
    private Date signDate;
    private Date startDate;
    private Date endDate;
    private Integer status; // 0草稿/1执行中/2已到期/3已终止
    private Long creatorId;
    private String fileUrl;
    private String remark;
    private Date createdAt;
    private Date updatedAt;
    private Integer isDeleted;

    // Join representation
    private String creatorName;
}
