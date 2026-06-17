# SkillsMarket - AI 技能市场平台

基于 Spring Boot + React 的 AI 技能市场，集成 LLM 对话、VIP 会员、RabbitMQ 异步队列和 Redis 秒杀系统。

## 🚀 快速开始

### 前置要求

- JDK 8+
- MySQL 5.7+
- Redis 3.2+
- RabbitMQ 3.x (可选，秒杀功能)
- Node.js 16+
- Maven 3.6+

### 1. 启动基础设施

```bash
# 启动 MySQL
mysql -u root -p

# 启动 Redis
redis-server

# 启动 RabbitMQ（Docker）
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

### 2. 创建数据库

```sql
CREATE DATABASE agenthub DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

### 3. 导入数据

```bash
# 导入项目表结构 + Skills 数据
mysql -u root -p123456 agenthub < src/main/resources/db/skill.sql
```

### 4. 配置 LLM API Key

```bash
# Windows (CMD)
set LLM_API_KEY=你的API密钥

# IDEA 中
Run → Edit Configurations → Environment variables → LLM_API_KEY=你的API密钥
```

### 5. 启动后端

```bash
cd SkillsMarket
mvn spring-boot:run
```

### 6. 启动前端

```bash
cd frontend
npm install
npm run dev
```

访问 `http://localhost:5173`，默认密码：`123456`

---

## 🎯 功能模块

### ⚡ Skills 市场
- 浏览 13 个真实 AI Skill（金山文档、ProcessOn、法律策略等）
- 分类筛选、排序、搜索
- 技能详情与用户评价
- 免费/付费标识

### 🤖 Skill Agent
- 选择 Skill 进行 AI 对话
- SSE 流式输出（OkHttp + SseEmitter）
- 多轮对话，根据 Skill 特性智能回复

### 👑 VIP 会员
- 每日 10:00 秒杀免费 VIP（7 天有效期）
- VIP 用户：所有 Skill 免费、AI 对话不限 Token
- 普通用户：使用 3 个免费 Skill，Token 限制 1024

### 🏆 排行榜
- 评分最高 / 使用最多 排行

---

## 🏗️ 技术架构

```
React (Vite) ──→ Vite Proxy ──→ Spring Boot ──→ MySQL
                                      │
                                ┌──────┴──────┐
                                │             │
                              Redis        RabbitMQ
                           (缓存/秒杀)     (异步队列)
```

| 层级 | 技术 |
|------|------|
| 后端框架 | Spring Boot 2.3.12 |
| 编程语言 | Java 8 |
| ORM | MyBatis-Plus 3.5.3.1 |
| 数据库 | MySQL 5.7+ |
| 缓存 | Redis (Lettuce + Redisson) |
| 消息队列 | RabbitMQ (死信队列 + 重试) |
| LLM 调用 | OkHttp + OpenAI 兼容 API |
| 前端 | React 18 + Vite |
| 构建工具 | Maven |

---

## 📁 项目结构

```
SkillsMarket/
├── pom.xml
├── frontend/                          # React 前端
│   └── src/
│       ├── App.jsx                    # 主页面 + 路由
│       ├── App.css                    # 明亮艺术风格
│       ├── api/chat.js                # API 封装
│       └── components/
│           ├── ChatArea.jsx           # Skill Agent 聊天
│           ├── SkillPage.jsx          # Skills 市场
│           ├── SkillDetail.jsx        # 技能详情 + 评价
│           ├── SkillRankingPage.jsx   # 排行榜
│           ├── VipPage.jsx            # VIP 会员
│           ├── LoginModal.jsx         # 登录弹窗
│           └── UserPage.jsx           # 用户中心
└── src/main/
    ├── java/com/agenthub/
    │   ├── SkillsMarketApplication.java
    │   ├── controller/
    │   │   ├── ChatController.java    # SSE 流式对话
    │   │   ├── SkillController.java   # 技能 CRUD + 排行
    │   │   ├── VipMemberController.java
    │   │   └── ...
    │   ├── service/
    │   │   ├── impl/
    │   │   │   ├── ChatServiceImpl.java
    │   │   │   ├── SkillServiceImpl.java
    │   │   │   ├── VipMemberServiceImpl.java
    │   │   │   └── CreditOrderServiceImpl.java  # RabbitMQ 版
    │   │   └── llm/
    │   │       └── LlmClient.java     # LLM 流式客户端
    │   ├── config/
    │   │   ├── RabbitMQConfig.java    # 死信队列配置
    │   │   ├── RedissonConfig.java
    │   │   └── LlmConfig.java
    │   ├── entity/
    │   ├── mapper/
    │   └── utils/
    └── resources/
        ├── application.yaml
        ├── seckill.lua                # Redis 秒杀脚本
        └── db/skill.sql
```

---

## 🛡️ 核心技术实现

### 🔄 RabbitMQ 异步订单
```
用户秒杀 → Lua 校验库存 → RabbitMQ 订单队列
                                ↓
                     @RabbitListener 消费
                          ↓       ↓
                     成功→ACK   失败→重试3次→死信队列
```
- 手动轮询 Redis List → RabbitMQ 自动消费
- 失败自动重试 3 次，支持死信队列人工介入
- 消息持久化，重启不丢失

### 🎯 AI 流式对话
```
用户消息 → ChatController → LlmClient → LLM API (流式)
                                              ↓
                                    SseEmitter 推送前端
                                              ↓
                                      用户逐字显示回复
```
- OkHttp 异步非阻塞调用
- Spring SseEmitter 实时推送
- 动态 System Prompt 匹配 Skill 特性

### 🔥 秒杀系统（三层防超卖）
1. **Redis Lua 脚本** - 原子扣库存
2. **Redis Set** - 防止用户重复下单
3. **数据库乐观锁** - 最后兜底

### 💾 缓存防护
- 缓存穿透：空值缓存
- 缓存击穿：互斥锁 + 逻辑过期
- 缓存雪崩：随机过期时间

---

## ⚙️ 配置说明

### 数据库
```yaml
spring:
  datasource:
    url: jdbc:mysql://127.0.0.1:3306/agenthub?useSSL=false&serverTimezone=UTC
    username: root
    password: 123456
  redis:
    host: 127.0.0.1
    port: 6379
```

### RabbitMQ
```yaml
rabbitmq:
  host: 127.0.0.1
  port: 5672
  username: guest
  password: guest
  listener:
    simple:
      retry:
        max-attempts: 3     # 失败重试 3 次
```

### LLM
```yaml
llm:
  api-url: https://token-plan-cn.xiaomimimo.com/v1/chat/completions
  api-key: ${LLM_API_KEY}   # 环境变量注入
  model: mimo-v2-pro
  max-tokens: 2048
```

---

## 📊 数据库表

| 表名 | 说明 |
|------|------|
| tb_skill | 技能/插件（13 个真实 Skill） |
| tb_user | 用户账号 |
| tb_chat_session | 对话会话 |
| tb_chat_message | 对话消息 |
| tb_vip_member | VIP 会员 |
| tb_daily_free_vip | 每日免费会员秒杀 |
| tb_review | 技能评价 |
| tb_credit_pack | 算力包 |
| tb_seckill_credit_pack | 秒杀算力包 |
| tb_credit_order | 算力订单（RabbitMQ 处理） |
| tb_follow | 用户关注 |

---

## 🧪 测试账号

| 手机号 | 密码 | 说明 |
|--------|------|------|
| 13800001111 ~ 13800009999 | 123456 | 普通用户 |

---

## 📝 许可

MIT License
