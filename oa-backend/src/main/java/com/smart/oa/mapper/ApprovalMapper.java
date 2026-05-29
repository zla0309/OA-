package com.smart.oa.mapper;

import com.smart.oa.entity.Approval;
import com.smart.oa.entity.ApprovalNode;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface ApprovalMapper {

    @Insert("INSERT INTO approval (approval_no, type, title, applicant_id, status, content, created_at, updated_at) " +
            "VALUES (#{approvalNo}, #{type}, #{title}, #{applicantId}, #{status}, #{content}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insertApproval(Approval approval);

    @Select("SELECT a.*, u.name as applicant_name, d.name as dept_name FROM approval a " +
            "LEFT JOIN sys_user u ON a.applicant_id = u.id " +
            "LEFT JOIN sys_department d ON u.dept_id = d.id " +
            "WHERE a.id = #{id} AND a.is_deleted = 0")
    Approval selectApprovalById(@Param("id") Long id);

    @Update("UPDATE approval SET status = #{status}, updated_at = CURRENT_TIMESTAMP WHERE id = #{id}")
    int updateApprovalStatus(@Param("id") Long id, @Param("status") Integer status);

    List<Approval> selectApprovalList(@Param("applicantId") Long applicantId, 
                                      @Param("status") Integer status, 
                                      @Param("type") String type,
                                      @Param("approverId") Long approverId); // if approverId is passed, find approvals waiting for this approver

    @Insert("INSERT INTO approval_node (approval_id, approver_id, node_order, result, comment, created_at) " +
            "VALUES (#{approvalId}, #{approverId}, #{nodeOrder}, #{result}, #{comment}, #{createdAt})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insertNode(ApprovalNode node);

    @Update("UPDATE approval_node SET result = #{result}, comment = #{comment}, created_at = CURRENT_TIMESTAMP " +
            "WHERE id = #{id}")
    int updateNodeResult(@Param("id") Long id, @Param("result") Integer result, @Param("comment") String comment);

    @Select("SELECT n.*, u.name as approver_name FROM approval_node n " +
            "LEFT JOIN sys_user u ON n.approver_id = u.id " +
            "WHERE n.approval_id = #{approvalId} AND n.is_deleted = 0 ORDER BY n.node_order ASC")
    List<ApprovalNode> selectNodesByApprovalId(@Param("approvalId") Long approvalId);

    @Select("SELECT * FROM approval_node WHERE approval_id = #{approvalId} AND approver_id = #{approverId} " +
            "AND result = 0 AND is_deleted = 0 LIMIT 1")
    ApprovalNode selectActiveNodeForApprover(@Param("approvalId") Long approvalId, @Param("approverId") Long approverId);
}
