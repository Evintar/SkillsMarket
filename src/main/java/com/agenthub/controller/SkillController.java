package com.agenthub.controller;

import com.agenthub.dto.Result;
import com.agenthub.dto.UserDTO;
import com.agenthub.entity.Skill;
import com.agenthub.service.ISkillService;
import com.agenthub.utils.UserHolder;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;

@RestController
@RequestMapping("/skill")
public class SkillController {

    @Resource
    private ISkillService skillService;

    /**
     * 根据id查询技能
     */
    @GetMapping("/{id}")
    public Result queryById(@PathVariable("id") Long id) {
        Skill skill = skillService.getById(id);
        if (skill == null) {
            return Result.fail("技能不存在");
        }
        return Result.ok(skill);
    }

    /**
     * 新增技能
     */
    @PostMapping
    public Result save(@RequestBody Skill skill) {
        skillService.save(skill);
        return Result.ok(skill.getId());
    }

    /**
     * 更新技能
     */
    @PutMapping
    public Result update(@RequestBody Skill skill) {
        skillService.updateById(skill);
        return Result.ok();
    }

    /**
     * 删除技能
     */
    @DeleteMapping("/{id}")
    public Result delete(@PathVariable("id") Long id) {
        skillService.removeById(id);
        return Result.ok();
    }

    /**
     * 按分类查询技能列表
     */
    @GetMapping("/of/category")
    public Result queryByCategory(
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "current", defaultValue = "1") Integer current) {
        return skillService.queryByCategory(category, current);
    }

    /**
     * 按名称搜索技能
     */
    @GetMapping("/of/name")
    public Result queryByName(
            @RequestParam(value = "name", required = false) String name,
            @RequestParam(value = "current", defaultValue = "1") Integer current) {
        return skillService.queryByName(name, current);
    }

    /**
     * 收藏技能
     */
    @PostMapping("/favorite/{skillId}")
    public Result favoriteSkill(@PathVariable("skillId") Long skillId) {
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            return Result.fail("请先登录");
        }
        return skillService.favoriteSkill(user.getId(), skillId);
    }

    /**
     * 取消收藏
     */
    @DeleteMapping("/unfavorite/{skillId}")
    public Result unfavoriteSkill(@PathVariable("skillId") Long skillId) {
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            return Result.fail("请先登录");
        }
        return skillService.unfavoriteSkill(user.getId(), skillId);
    }

    /**
     * 查询是否已收藏
     */
    @GetMapping("/is-favorited/{skillId}")
    public Result isFavorited(@PathVariable("skillId") Long skillId) {
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            return Result.ok(false);
        }
        return skillService.isFavorited(user.getId(), skillId);
    }

    /**
     * 获取排行榜（按评分或使用量）
     */
    @GetMapping("/ranking")
    public Result getRanking(
            @RequestParam(value = "sortBy", defaultValue = "score") String sortBy,
            @RequestParam(value = "limit", defaultValue = "20") Integer limit) {
        return skillService.getRanking(sortBy, limit);
    }
}
