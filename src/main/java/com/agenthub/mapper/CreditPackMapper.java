package com.agenthub.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.agenthub.entity.CreditPack;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * <p>
 * 算力额度包 Mapper 接口
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
public interface CreditPackMapper extends BaseMapper<CreditPack> {

    List<CreditPack> queryCreditPackOfAgent(@Param("agentId") Long agentId);
}
