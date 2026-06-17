package com.agenthub.service;

import com.agenthub.dto.Result;
import com.agenthub.entity.Skill;
import com.baomidou.mybatisplus.extension.service.IService;

public interface ISkillService extends IService<Skill> {

    Result queryByCategory(String category, Integer current);

    Result queryByName(String name, Integer current);

    Result favoriteSkill(Long userId, Long skillId);

    Result unfavoriteSkill(Long userId, Long skillId);

    Result isFavorited(Long userId, Long skillId);

    Result getRanking(String sortBy, Integer limit);
}
