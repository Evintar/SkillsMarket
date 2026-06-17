-- Skill 技能/插件表
DROP TABLE IF EXISTS `tb_skill`;
CREATE TABLE `tb_skill` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '技能名称',
  `icon` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '技能图标',
  `description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '技能描述',
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '分类：搜索/计算/画图/代码/翻译等',
  `api_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '技能API地址',
  `status` tinyint(1) NULL DEFAULT 1 COMMENT '状态：1上架 2下架',
  `score` int(8) NULL DEFAULT 0 COMMENT '评分（乘10保存）',
  `sold` int(8) NULL DEFAULT 0 COMMENT '调用量',
  `create_time` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Compact;

-- 插入示例数据
INSERT INTO `tb_skill` (`name`, `icon`, `description`, `category`, `api_url`, `status`, `score`, `sold`) VALUES
('网页搜索', '🔍', '实时搜索互联网获取最新信息', '搜索', 'https://api.example.com/search', 1, 48, 25000),
('代码执行', '💻', '安全沙箱中运行 Python/JS 代码', '代码', 'https://api.example.com/code', 1, 47, 18000),
('图片生成', '🎨', '根据文字描述生成图片', '画图', 'https://api.example.com/image', 1, 45, 32000),
('计算器', '🧮', '精确数学计算和公式求解', '计算', 'https://api.example.com/calc', 1, 49, 45000),
('文档解析', '📄', '解析 PDF/Word/Excel 文件内容', '文档', 'https://api.example.com/doc', 1, 46, 12000),
('多语言翻译', '🌐', '支持50+语言实时互译', '翻译', 'https://api.example.com/translate', 1, 48, 56000),
('天气查询', '🌤️', '查询全球任意城市天气和预报', '生活', 'https://api.example.com/weather', 1, 48, 89000),
('股票行情', '📈', '实时股票数据和K线分析', '金融', 'https://api.example.com/stock', 1, 46, 34000),
('语音识别', '🎤', '语音转文字，支持多方言', '语音', 'https://api.example.com/asr', 1, 47, 21000),
('文字转语音', '🔊', '多种音色的文字转语音服务', '语音', 'https://api.example.com/tts', 1, 47, 19500),
('OCR识别', '📷', '图片文字识别与提取', '图像', 'https://api.example.com/ocr', 1, 48, 28000),
('人脸检测', '👤', '图片中人脸检测与属性分析', '图像', 'https://api.example.com/face', 1, 45, 15000),
('文本摘要', '📝', '长文本自动生成摘要', '文本', 'https://api.example.com/summary', 1, 47, 42000),
('情感分析', '💭', '分析文本情感倾向（正面/负面/中性）', '文本', 'https://api.example.com/sentiment', 1, 46, 31000),
('知识图谱', '🧠', '实体关系抽取与知识图谱查询', '知识', 'https://api.example.com/kg', 1, 44, 8500),
('地图导航', '🗺️', '路线规划与地理信息查询', '生活', 'https://api.example.com/map', 1, 47, 67000),
('快递查询', '📦', '实时快递物流信息追踪', '生活', 'https://api.example.com/express', 1, 48, 73000),
('汇率换算', '💱', '实时货币汇率查询与换算', '金融', 'https://api.example.com/exchange', 1, 49, 52000),
('SQL生成', '🗃️', '自然语言转SQL查询语句', '代码', 'https://api.example.com/sql', 1, 46, 16000),
('正则生成', '🔤', '自然语言描述生成正则表达式', '代码', 'https://api.example.com/regex', 1, 45, 11000),
('视频摘要', '🎬', '视频内容自动提取关键帧与摘要', '视频', 'https://api.example.com/video-summary', 1, 43, 7200),
('音频分离', '🎵', '音频人声与伴奏分离', '音频', 'https://api.example.com/audio-sep', 1, 44, 9800),
('简历解析', '📋', '智能解析简历信息并结构化输出', '文档', 'https://api.example.com/resume', 1, 47, 14500),
('合同审查', '⚖️', '智能识别合同关键条款与风险点', '文档', 'https://api.example.com/contract', 1, 46, 6300),
('幻灯片生成', '📊', '根据大纲或文档自动生成PPT', '创作', 'https://api.example.com/ppt', 1, 45, 22000),
('文案写作', '✍️', '多场景营销/公文/创意文案生成', '创作', 'https://api.example.com/copywriting', 1, 48, 38000),
('思维导图', '🧩', '根据文本自动生成思维导图', '创作', 'https://api.example.com/mindmap', 1, 46, 17500),
('联网爬虫', '🕷️', '指定网页内容智能提取', '搜索', 'https://api.example.com/crawl', 1, 44, 13000),
('数学解题', '📐', '数学题目分步骤求解与讲解', '教育', 'https://api.example.com/math', 1, 49, 41000),
('作文批改', '✏️', '中英文作文智能批改与润色', '教育', 'https://api.example.com/essay', 1, 47, 26000);

-- Review 表新增 skill_id 字段
ALTER TABLE `tb_review` ADD COLUMN `skill_id` bigint(20) NULL DEFAULT NULL COMMENT '技能id' AFTER `agent_id`;
ALTER TABLE `tb_review` ADD INDEX `idx_skill_id`(`skill_id`) USING BTREE;
