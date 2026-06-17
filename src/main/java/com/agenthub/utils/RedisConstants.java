package com.agenthub.utils;

public class RedisConstants {
    public static final String LOGIN_CODE_KEY = "login:code:";
    public static final Long LOGIN_CODE_TTL = 2L;
    public static final String LOGIN_USER_KEY = "login:token:";
    public static final Long LOGIN_USER_TTL = 36000L;

    public static final Long CACHE_NULL_TTL = 2L;

    public static final Long CACHE_AGENT_TTL = 30L;
    public static final String CACHE_AGENT_KEY = "cache:agent:";

    public static final String LOCK_AGENT_KEY = "lock:agent:";
    public static final Long LOCK_AGENT_TTL = 10L;

    public static final String SECKILL_CREDIT_KEY = "seckill:credit:";
    public static final String REVIEW_LIKED_KEY = "review:liked:";
    public static final String FEED_KEY = "feed:";
    public static final String AGENT_GEO_KEY = "agent:geo:";
    public static final String USER_SIGN_KEY = "sign:";
}
