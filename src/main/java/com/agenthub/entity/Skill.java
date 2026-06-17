package com.agenthub.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@TableName("tb_skill")
public class Skill implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    private String name;

    private String icon;

    private String description;

    private String category;

    private String apiUrl;

    private Integer status;

    private Integer isFree;

    private Integer score;

    private Integer sold;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
