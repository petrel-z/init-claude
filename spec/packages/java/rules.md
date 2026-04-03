# Java 开发规范

> Java 是一种广泛使用的面向对象编程语言，以跨平台、稳定性和企业级应用著称

## 项目结构

### Maven 标准布局

```
my-project/
├── pom.xml                     # Maven 配置
├── README.md
├── .gitignore
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/
│   │   │       └── example/
│   │   │           ├── Application.java
│   │   │           ├── controller/
│   │   │           ├── service/
│   │   │           ├── repository/
│   │   │           ├── model/
│   │   │           └── config/
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       └── application-prod.yml
│   └── test/
│       ├── java/
│       │   └── com/
│       │       └── example/
│       │           └── ...
│       └── resources/
└── target/                     # 构建输出
```

### Gradle 布局

```
my-project/
├── build.gradle                # Gradle 配置
├── settings.gradle
├── gradle/
│   └── wrapper/
│       ├── gradle-wrapper.jar
│       └── gradle-wrapper.properties
├── gradlew                     # Unix 启动脚本
├── gradlew.bat                 # Windows 启动脚本
└── src/                        # 同 Maven 布局
```

## 代码规范

### 命名规范

```java
// 类名：PascalCase
public class UserProfile { }

// 接口名：PascalCase（形容词或名词）
public interface Runnable { }
public interface UserService { }

// 方法名：camelCase（动词 + 名词）
public void createUser() { }
public User getUserById(Long id) { }

// 变量名：camelCase
private String userName;
private int maxRetryCount;

// 常量：UPPER_CASE（全大写，下划线分隔）
public static final int MAX_SIZE = 100;
public static final String DEFAULT_NAME = "Anonymous";

// 包名：全小写，反向域名
package com.example.myservice;

// 泛型：单个大写字母
// T - Type, E - Element, K - Key, V - Value, N - Number
public class Box<T> { }
public interface Map<K, V> { }
```

### 代码格式

```java
// 大括号位置（K&R 风格）
public class MyClass {
    public void method() {
        if (condition) {
            // ...
        }
    }
}

// 空行
// 类成员之间：1 个空行
// 方法之间：1 个空行
// 逻辑块之间：1 个空行

// 行长度：建议不超过 100 字符
String longSql = "SELECT * FROM users "
               + "WHERE status = 'active' "
               + "ORDER BY created_at DESC";

// 导入顺序
import java.util.List;          // java.*
import java.util.ArrayList;

import javax.persistence.Entity; // javax.*

import com.example.model.User;   // 第三方和项目包

import static java.lang.Math.PI; // 静态导入
```

## 核心语法

### 类和接口

```java
// 抽象类
public abstract class Animal {
    protected String name;

    public abstract void makeSound();

    public void sleep() {
        System.out.println("Zzz...");
    }
}

// 接口（Java 8+）
public interface Flyable {
    // 公共静态常量
    int MAX_ALTITUDE = 10000;

    // 抽象方法
    void fly();

    // 默认方法
    default void land() {
        System.out.println("Landing...");
    }

    // 静态方法
    static boolean canFly(String type) {
        return "bird".equals(type);
    }

    // 私有方法（Java 9+）
    private void prepareWings() {
        // ...
    }
}

// 实现多个接口
public class Bird implements Flyable, Singable {
    @Override
    public void fly() {
        // ...
    }
}
```

### 泛型

```java
// 泛型类
public class Box<T> {
    private T content;

    public void set(T content) {
        this.content = content;
    }

    public T get() {
        return content;
    }
}

// 泛型方法
public <T> T getFirst(List<T> list) {
    return list.get(0);
}

// 类型边界（上界）
public <T extends Number> double sum(List<T> numbers) {
    return numbers.stream().mapToDouble(Number::doubleValue).sum();
}

// 类型边界（下界）
public void addNumbers(List<? super Integer> list) {
    list.add(1);
}

// PECS 原则：Producer Extends, Consumer Super
public void copy(List<? extends T> src, List<? super T> dest) {
    for (T item : src) {
        dest.add(item);
    }
}
```

### Stream API

```java
List<String> names = users.stream()
    .filter(u -> u.getAge() >= 18)
    .map(User::getName)
    .sorted()
    .collect(Collectors.toList());

// 分组
Map<Integer, List<User>> byAge = users.stream()
    .collect(Collectors.groupingBy(User::getAge));

// 分区
Map<Boolean, List<User>> byAdult = users.stream()
    .collect(Collectors.partitioningBy(u -> u.getAge() >= 18));

// 归约
int totalAge = users.stream()
    .mapToInt(User::getAge)
    .sum();

// 并行流
List<String> result = items.parallelStream()
    .map(this::process)
    .collect(Collectors.toList());
```

### Optional

```java
// 创建
Optional<String> empty = Optional.empty();
Optional<String> present = Optional.of("value");
Optional<String> nullable = Optional.ofNullable(possiblyNull);

// 使用
optional.ifPresent(v -> System.out.println(v));

String result = optional
    .map(String::toUpperCase)
    .orElse("default");

String value = optional.orElseThrow(() -> new IllegalArgumentException());

// 链式调用
User user = repository.findById(id)
    .filter(User::isActive)
    .map(User::getProfile)
    .orElse(null);
```

## 异常处理

```java
// 自定义异常
public class BusinessException extends RuntimeException {
    private final String code;

    public BusinessException(String code, String message) {
        super(message);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}

// 检查型异常 vs 非检查型
public void readFile(String path) throws IOException {
    // 检查型异常：必须处理
}

public void validateUser(User user) {
    if (user.getEmail() == null) {
        throw new IllegalArgumentException("Email is required");
    }
    // 非检查型异常：可选处理
}

// try-with-resources
try (FileInputStream fis = new FileInputStream(file);
     BufferedReader br = new BufferedReader(new InputStreamReader(fis))) {
    return br.readLine();
}
// 自动关闭资源

// 多重捕获
try {
    // ...
} catch (IOException | SQLException e) {
    logger.error("Error", e);
}
```

## 集合框架

```java
// List
List<String> list = new ArrayList<>();
list.add("item");
list.get(0);
list.remove("item");

// Set
Set<String> set = new HashSet<>();
set.add("item");
set.contains("item");

// Map
Map<String, Integer> map = new HashMap<>();
map.put("key", 1);
map.get("key");
map.containsKey("key");

// 不可变集合（Java 9+）
List<String> immutable = List.of("a", "b", "c");
Map<String, Integer> immutableMap = Map.of("k1", 1, "k2", 2);

// Concurrent 集合
ConcurrentHashMap<String, Integer> concurrentMap = new ConcurrentHashMap<>();
CopyOnWriteArrayList<String> copyList = new CopyOnWriteArrayList<>();
BlockingQueue<String> queue = new LinkedBlockingQueue<>();
```

## 注解

### 内置注解

```java
@Override           // 重写检查
@Deprecated         // 标记过时
@SuppressWarnings  // 抑制警告
@FunctionalInterface // 函数式接口
```

### 元注解

```java
@Target(ElementType.METHOD)  // 适用目标
@Retention(RetentionPolicy.RUNTIME) // 保留策略
@Documented                   // 生成文档
@Inherited                    // 可继承
```

### Spring 常用注解

```java
// 组件注解
@Component      // 通用组件
@Service        // 服务层
@Repository     // 数据访问层
@Controller     // MVC 控制器
@RestController // REST 控制器

// 依赖注入
@Autowired
@Qualifier("beanName")
@Primary

// 配置
@Configuration
@Bean
@PropertySource
@Value("${property.key}")

// 请求映射
@RequestMapping
@GetMapping
@PostMapping
@PutMapping
@DeleteMapping
@PathVariable
@RequestParam
@RequestBody
@ResponseBody

// Spring Boot
@SpringBootApplication
@EnableAutoConfiguration
@ConfigurationProperties(prefix = "my")
```

## 测试规范

### JUnit 5

```java
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

class UserServiceTest {

    private UserService userService;

    @BeforeEach
    void setUp() {
        userService = new UserService();
    }

    @Test
    @DisplayName("应该成功创建用户")
    void shouldCreateUser() {
        // Given
        User user = new User("test", "test@example.com");

        // When
        User saved = userService.save(user);

        // Then
        assertNotNull(saved.getId());
        assertEquals("test", saved.getName());
    }

    @Test
    @DisplayName("邮箱为空时抛出异常")
    void shouldThrowWhenEmailEmpty() {
        User user = new User("test", "");

        assertThrows(IllegalArgumentException.class, () -> {
            userService.save(user);
        });
    }

    @ParameterizedTest
    @ValueSource(ints = {1, 2, 3})
    void testWithParams(int input) {
        assertTrue(input > 0);
    }

    @Test
    @Timeout(5)
    void shouldCompleteInTime() {
        // 5 秒内完成
    }
}
```

### Mockito

```java
import static org.mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private OrderService orderService;

    @Test
    void shouldProcessOrder() {
        // Given
        Order order = new Order(1L);
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        // When
        orderService.process(1L);

        // Then
        verify(orderRepository).findById(1L);
        verify(emailService).sendConfirmation(order);
    }

    @Test
    void shouldThrowNotFound() {
        when(orderRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> {
            orderService.process(99L);
        });
    }

    // ArgumentCaptor
    @Test
    void shouldSaveCorrectData() {
        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);

        userService.register("test", "test@example.com");

        verify(userRepository).save(captor.capture());
        User saved = captor.getValue();
        assertEquals("test@example.com", saved.getEmail());
    }
}
```

## 构建配置

### Maven (pom.xml)

```xml
<project>
    <modelVersion>4.0.0</modelVersion>
    <groupId>com.example</groupId>
    <artifactId>my-app</artifactId>
    <version>1.0.0</version>

    <properties>
        <java.version>17</java.version>
        <maven.compiler.source>${java.version}</maven.compiler.source>
        <maven.compiler.target>${java.version}</maven.compiler.target>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
            <version>3.1.0</version>
        </dependency>

        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>5.9.0</version>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
```

### Gradle (build.gradle)

```groovy
plugins {
    id 'java'
    id 'org.springframework.boot' version '3.1.0'
}

java {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
}

repositories {
    mavenCentral()
}

dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-web'

    testImplementation 'org.junit.jupiter:junit-jupiter:5.9.0'
    testImplementation 'org.mockito:mockito-junit-jupiter:5.3.0'
}

test {
    useJUnitPlatform()
}
```

## 最佳实践

### 1. 代码规范

```java
// 使用 StringBuilder 拼接字符串
StringBuilder sb = new StringBuilder();
for (String s : strings) {
    sb.append(s);
}

// 优先使用接口
List<String> list = new ArrayList<>();  // 好
ArrayList<String> list = new ArrayList<>();  // 避免

// 正确使用 equals()
if ("expected".equals(actual)) { }  // 好，避免 NPE
if (actual.equals("expected")) { }  // 可能 NPE

// 使用 try-with-resources
try (Connection conn = dataSource.getConnection()) {
    // ...
}
```

### 2. 并发最佳实践

```java
// 使用线程池
ExecutorService executor = Executors.newFixedThreadPool(10);
executor.submit(() -> doWork());

// 使用 CompletableFuture
CompletableFuture.supplyAsync(() -> fetchData())
    .thenApply(data -> process(data))
    .thenAccept(result -> System.out.println(result))
    .exceptionally(ex -> {
        logger.error("Error", ex);
        return null;
    });

// 同步方法
public synchronized void increment() {
    count++;
}

// 使用 Lock
private final Lock lock = new ReentrantLock();
public void safeMethod() {
    lock.lock();
    try {
        // 临界区
    } finally {
        lock.unlock();
    }
}
```

### 3. 日志规范

```java
// 使用 SLF4J
private static final Logger logger = LoggerFactory.getLogger(MyClass.class);

// 正确用法
logger.debug("Processing user: {}", userId);
logger.info("Request completed in {}ms", duration);
logger.warn("Deprecated API called");
logger.error("Failed to process request", exception);

// 避免
logger.debug("Processing user: " + userId);  // 字符串拼接
```

### 4. 设计模式

```java
// 单例模式（枚举方式）
public enum Singleton {
    INSTANCE;
    public void doSomething() { }
}

// 建造者模式
User user = User.builder()
    .name("John")
    .email("john@example.com")
    .build();

// 策略模式
public interface PaymentStrategy {
    void pay(BigDecimal amount);
}
```

### 5. 性能优化

```java
// 使用基本类型而非包装类
int sum = 0;  // 好
Integer sum = 0;  // 自动装箱开销

// 集合预分配容量
List<String> list = new ArrayList<>(1000);

// 使用 Stream 并行处理大数据
largeList.parallelStream()
    .map(this::process)
    .collect(Collectors.toList());
```
