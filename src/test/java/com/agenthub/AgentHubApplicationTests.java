package com.agenthub;

import com.agenthub.entity.Agent;
import com.agenthub.service.impl.AgentServiceImpl;
import com.agenthub.utils.CacheClient;
import com.agenthub.utils.RedisIdWorker;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.geo.Point;
import org.springframework.data.redis.connection.RedisGeoCommands;
import org.springframework.data.redis.core.StringRedisTemplate;

import javax.annotation.Resource;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

import static com.agenthub.utils.RedisConstants.CACHE_AGENT_KEY;
import static com.agenthub.utils.RedisConstants.AGENT_GEO_KEY;

@SpringBootTest
class AgentHubApplicationTests {

    @Resource
    private CacheClient cacheClient;

    @Resource
    private AgentServiceImpl agentService;

    @Resource
    private RedisIdWorker redisIdWorker;

    @Resource
    private StringRedisTemplate stringRedisTemplate;

    private ExecutorService es = Executors.newFixedThreadPool(500);

    @Test
    void testIdWorker() throws InterruptedException {
        CountDownLatch latch = new CountDownLatch(300);

        Runnable task = () -> {
            for (int i = 0; i < 100; i++) {
                long id = redisIdWorker.nextId("order");
                System.out.println("id = " + id);
            }
            latch.countDown();
        };
        long begin = System.currentTimeMillis();
        for (int i = 0; i < 300; i++) {
            es.submit(task);
        }
        latch.await();
        long end = System.currentTimeMillis();
        System.out.println("time = " + (end - begin));
    }

    @Test
    void testSaveAgent() throws InterruptedException {
        Agent agent = agentService.getById(1L);
        cacheClient.setWithLogicalExpire(CACHE_AGENT_KEY + 1L, agent, 10L, TimeUnit.SECONDS);
    }

    @Test
    void loadAgentData() {
        // 1.查询智能体信息
        List<Agent> list = agentService.list();
        // 2.把智能体分组，按照typeId分组，typeId一致的放到一个集合
        Map<Long, List<Agent>> map = list.stream().collect(Collectors.groupingBy(Agent::getTypeId));
        // 3.分批完成写入Redis
        for (Map.Entry<Long, List<Agent>> entry : map.entrySet()) {
            // 3.1.获取类型id
            Long typeId = entry.getKey();
            String key = AGENT_GEO_KEY + typeId;
            // 3.2.获取同类型的智能体的集合
            List<Agent> value = entry.getValue();
            List<RedisGeoCommands.GeoLocation<String>> locations = new ArrayList<>(value.size());
            // 3.3.写入redis GEOADD key 经度 纬度 member
            for (Agent agent : value) {
                locations.add(new RedisGeoCommands.GeoLocation<>(
                        agent.getId().toString(),
                        new Point(agent.getX(), agent.getY())
                ));
            }
            stringRedisTemplate.opsForGeo().add(key, locations);
        }
    }

    @Test
    void testHyperLogLog() {
        String[] values = new String[1000];
        int j = 0;
        for (int i = 0; i < 1000000; i++) {
            j = i % 1000;
            values[j] = "user_" + i;
            if(j == 999){
                // 发送到Redis
                stringRedisTemplate.opsForHyperLogLog().add("hl2", values);
            }
        }
        // 统计数量
        Long count = stringRedisTemplate.opsForHyperLogLog().size("hl2");
        System.out.println("count = " + count);
    }
}
