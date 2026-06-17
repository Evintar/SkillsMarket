package com.agenthub.service;

import com.agenthub.dto.Result;
import com.agenthub.entity.Review;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * <p>
 * 评测 服务类
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
public interface IReviewService extends IService<Review> {

    Result queryHotReview(Integer current);

    Result queryReviewById(Long id);

    Result likeReview(Long id);

    Result queryReviewLikes(Long id);

    Result saveReview(Review review);

    Result queryReviewOfFollow(Long max, Integer offset);

    Result queryReviewBySkillId(Long skillId, Integer current);

}
