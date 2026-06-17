package com.agenthub.service.impl;

import com.agenthub.entity.ReviewComments;
import com.agenthub.mapper.ReviewCommentsMapper;
import com.agenthub.service.IReviewCommentsService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

/**
 * <p>
 * 评测评论 服务实现类
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
@Service
public class ReviewCommentsServiceImpl extends ServiceImpl<ReviewCommentsMapper, ReviewComments> implements IReviewCommentsService {

}
