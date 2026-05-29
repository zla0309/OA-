package com.smart.oa.mapper;

import com.smart.oa.entity.Contract;
import org.apache.ibatis.annotations.*;
import java.util.List;

@Mapper
public interface ContractMapper {

    @Select("SELECT c.*, u.name as creator_name FROM contract c " +
            "LEFT JOIN sys_user u ON c.creator_id = u.id " +
            "WHERE c.id = #{id} AND c.is_deleted = 0")
    Contract selectById(@Param("id") Long id);

    @Insert("INSERT INTO contract (contract_no, title, type, party_a, party_b, amount, sign_date, start_date, end_date, status, creator_id, file_url, remark, created_at, updated_at) " +
            "VALUES (#{contractNo}, #{title}, #{type}, #{partyA}, #{partyB}, #{amount}, #{signDate}, #{startDate}, #{endDate}, #{status}, #{creatorId}, #{fileUrl}, #{remark}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(Contract contract);

    int update(Contract contract);

    @Update("UPDATE contract SET is_deleted = 1 WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    List<Contract> selectList(@Param("title") String title, 
                              @Param("type") Integer type,
                              @Param("status") Integer status);
}
