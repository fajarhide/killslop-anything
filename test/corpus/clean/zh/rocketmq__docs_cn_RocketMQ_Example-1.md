# 样例
-----
 * [目录](#样例)
      * [1 基本样例](#1-基本样例)
         * [1.1 加入依赖：](#11-加入依赖)
         * [1.2 消息发送](#12-消息发送)
            * [1、Producer端发送同步消息](#1producer端发送同步消息)
            * [2、发送异步消息](#2发送异步消息)
            * [3、单向发送消息](#3单向发送消息)
         * [1.3 消费消息](#13-消费消息)
      * [2 顺序消息样例](#2-顺序消息样例)
         * [2.1 顺序消息生产](#21-顺序消息生产)
         * [2.2 顺序消费消息](#22-顺序消费消息)
      * [3 延时消息样例](#3-延时消息样例)
         * [3.1 启动消费者等待传入订阅消息](#31-启动消费者等待传入订阅消息)
         * [3.2 发送延时消息](#32-发送延时消息)
         * [3.3 验证](#33-验证)
         * [3.4 延时消息的使用场景](#34-延时消息的使用场景)
         * [3.5 延时消息的使用限制](#35-延时消息的使用限制)
      * [4 批量消息样例](#4-批量消息样例)
         * [4.1 发送批量消息](#41-发送批量消息)
         * [4.2 消息列表分割](#42-消息列表分割)
      * [5 过滤消息样例](#5-过滤消息样例)
         * [5.1 基本语法](#51-基本语法)
         * [5.2 使用样例](#52-使用样例)
            * [1、生产者样例](#1生产者样例)
            * [2、消费者样例](#2消费者样例)
      * [6 消息事务样例](#6-消息事务样例)
         * [6.1 发送事务消息样例](#61-发送事务消息样例)
            * [1、创建事务性生产者](#1创建事务性生产者)
            * [2、实现事务的监听接口](#2实现事务的监听接口)
         * [6.2 事务消息使用上的限制](#62-事务消息使用上的限制)
      * [7 Logappender样例](#7-logappender样例)
         * [7.1 log4j样例](#71-log4j样例)
         * [7.2 log4j2样例](#72-log4j2样例)
         * [7.3 logback样例](#73-logback样例)
      * [8 OpenMessaging样例](#8-openmessaging样例)
         * [8.1 OMSProducer样例](#81-omsproducer样例)
         * [8.2 OMSPullConsumer](#82-omspullconsumer)
         * [8.3 OMSPushConsumer](#83-omspushconsumer)
-----
## 1 基本样例

在基本样例中我们提供如下的功能场景：

* 使用RocketMQ发送三种类型的消息：同步消息、异步消息和单向消息。其中前两种消息是可靠的，因为会有发送是否成功的应答。
* 使用RocketMQ来消费接收到的消息。

### 1.1 加入依赖：

`maven:`
```
<dependency>
    <groupId>org.apache.rocketmq</groupId>
    <artifactId>rocketmq-client</artifactId>
    <version>4.9.1</version>
</dependency>
```
`gradle`
```
compile 'org.apache.rocketmq:rocketmq-client:4.3.0'
```
### 1.2 消息发送

#### 1、Producer端发送同步消息

这种可靠性同步地发送方式使用的比较广泛，比如：重要的消息通知，短信通知。
```java
public class SyncProducer {
	public static void main(String[] args) throws Exception {
    	// 实例化消息生产者Producer
        DefaultMQProducer producer = new DefaultMQProducer("please_rename_unique_group_name");
    	// 设置NameServer的地址
    	producer.setNamesrvAddr("localhost:9876");
    	// 启动Producer实例
        producer.start();
    	for (int i = 0; i < 100; i++) {
    	    // 创建消息，并指定Topic，Tag和消息体
    	    Message msg = new Message("TopicTest" /* Topic */,
        	"TagA" /* Tag */,
        	("Hello RocketMQ " + i).getBytes(RemotingHelper.DEFAULT_CHARSET) /* Message body */
        	);
        	// 发送消息到一个Broker
            SendResult sendResult = producer.send(msg);
            // 通过sendResult返回消息是否成功送达
            System.out.printf("%s%n", sendResult);
    	}
    	// 如果不再发送消息，关闭Producer实例。
    	producer.shutdown();
    }
}
```
#### 2、发送异步消息

异步消息通常用在对响应时间敏感的业务场景，即发送端不能容忍长时间地等待Broker的响应。

```java
public class AsyncProducer {
	public static void main(String[] args) throws Exception {
    	// 实例化消息生产者Producer
        DefaultMQProducer producer = new DefaultMQProducer("please_rename_unique_group_name");
    	// 设置NameServer的地址
        producer.setNamesrvAddr("localhost:9876");
    	// 启动Producer实例
        producer.start();
        producer.setRetryTimesWhenSendAsyncFailed(0);
	
	int messageCount = 100;
        // 根据消息数量实例化倒计时计算器
	final CountDownLatch2 countDownLatch = new CountDownLatch2(messageCount);
    	for (int i = 0; i < messageCount; i++) {
                final int index = i;
            	// 创建消息，并指定Topic，Tag和消息体
                Message msg = new Message("TopicTest",
                    "TagA",
                    "OrderID188",
                    "Hello world".getBytes(RemotingHelper.DEFAULT_CHARSET));
                // SendCallback接收异步返回结果的回调
                producer.send(msg, new SendCallback() {
                    @Override
                    public void onSuccess(SendResult sendResult) {
                        countDownLatch.countDown();
                        System.out.printf("%-10d OK %s %n", index,
                            sendResult.getMsgId());
                    }
                    @Override
                    public void onException(Throwable e) {
                        countDownLatch.countDown();
      	                System.out.printf("%-10d Exception %s %n", index, e);
      	                e.printStackTrace();
                    }
            	});
    	}
	// 等待5s
	countDownLatch.await(5, TimeUnit.SECONDS);
    	// 如果不再发送消息，关闭Producer实例。
    	producer.shutdown();
    }
}
```

#### 3、单向发送消息

这种方式主要用在不特别关心发送结果的场景，例如日志发送。

```java
public class OnewayProducer {
	public static void main(String[] args) throws Exception{
    	// 实例化消息生产者Producer
        DefaultMQProducer producer = new DefaultMQProducer("please_rename_unique_group_name");
    	// 设置NameServer的地址
        producer.setNamesrvAddr("localhost:9876");
    	// 启动Producer实例
        producer.start();
    	for (int i = 0; i < 100; i++) {
        	// 创建消息，并指定Topic，Tag和消息体
        	Message msg = new Message("TopicTest" /* Topic */,
                "TagA" /* Tag */,
                ("Hello RocketMQ " + i).getBytes(RemotingHelper.DEFAULT_CHARSET) /* Message body */
        	);
        	// 发送单向消息，没有任何返回结果
        	producer.sendOneway(msg);

    	}
    	// 如果不再发送消息，关闭Producer实例。
    	producer.shutdown();
    }
}
```

### 1.3 消费消息
