# Go 语言开发规范

> Go 是一种 statically typed, compiled 编程语言，以简洁、高效和并发能力著称

## 项目结构

### 标准 Go 项目布局

```
my-project/
├── go.mod                  # 模块定义
├── go.sum                  # 依赖校验
├── main.go                 # 应用入口
├── README.md
├── Makefile
├── cmd/                    # 可执行命令
│   └── myapp/
│       └── main.go
├── internal/               # 私有包（不可被外部引用）
│   ├── config/
│   ├── handler/
│   └── service/
├── pkg/                    # 公共包（可被外部引用）
│   └── utils/
├── api/                    # API 定义
│   └── openapi.yaml
├── migrations/             # 数据库迁移
├── scripts/                # 构建/安装脚本
└── tests/                  # 集成测试
```

## 代码规范

### 命名规范

```go
// 包名：短小、全小写、无下划线
package httputil    // 好
package HTTPUtil    // 坏

// 变量名：camelCase，简短但有意义
var userName string     // 好
var UserName string     // 导出变量用 PascalCase
var i int               // 循环索引可以用单字母
var dataForUsers []User // 好，描述性强

// 常量：PascalCase 或 camelCase
const MaxConnections = 100
const apiVersion = "v1"

// 函数名：PascalCase（导出）或 camelCase（私有）
func CalculateTotal() {}    // 导出
func calculateTotal() {}    // 私有
```

### 代码格式

```go
// 使用 gofmt 格式化
// goimports 自动管理导入

// 导入分组
import (
    // 标准库
    "context"
    "fmt"
    "net/http"

    // 第三方
    "github.com/gin-gonic/gin"
    "go.uber.org/zap"

    // 本地包
    "myapp/internal/config"
)

// 错误处理
func doSomething() error {
    if err := someFunc(); err != nil {
        return fmt.Errorf("doSomething failed: %w", err)
    }
    return nil
}

// 延迟执行
func readFile(path string) ([]byte, error) {
    f, err := os.Open(path)
    if err != nil {
        return nil, err
    }
    defer f.Close()  // 立即注册，稍后执行

    return io.ReadAll(f)
}
```

## 类型系统

### 基础类型

```go
// 基本类型
var (
    name     string
    age      int
    price    float64
    active   bool
    finished chan bool
)

// 类型推断（短变量声明）
name := "John"      // string
age := 25           // int
price := 9.99       // float64

// 复合类型
var users []string                          // 切片
var userMap map[string]int                  // 映射
var matrix [3][3]int                        // 数组
var point *User                             // 指针
var data interface{}                        // 空接口（任意类型）
var reader io.Reader                        // 接口

// 结构体
type User struct {
    ID    int    `json:"id"`
    Name  string `json:"name"`
    Email string `json:"email"`
    Age   int    `json:"age,omitempty"`  // 空时省略
}

// 方法
func (u *User) UpdateEmail(email string) error {
    u.Email = email
    return nil
}
```

### 接口

```go
// 接口定义（小接口原则）
type Reader interface {
    Read(p []byte) (n int, err error)
}

type Writer interface {
    Write(p []byte) (n int, err error)
}

// 组合接口
type ReadWriter interface {
    Reader
    Writer
}

// 实现（隐式实现）
type FileReader struct {
    file *os.File
}

func (f *FileReader) Read(p []byte) (int, error) {
    return f.file.Read(p)
}

// FileReader 自动实现了 Reader 接口
```

### 泛型（Go 1.18+）

```go
// 类型参数
func Map[T, U any](slice []T, fn func(T) U) []U {
    result := make([]U, len(slice))
    for i, v := range slice {
        result[i] = fn(v)
    }
    return result
}

// 使用
numbers := []int{1, 2, 3}
squared := Map(numbers, func(n int) int { return n * n })

// 类型约束
type Number interface {
    int | int64 | float32 | float64
}

func Sum[T Number](nums []T) T {
    var total T
    for _, n := range nums {
        total += n
    }
    return total
}
```

## 错误处理

### 错误处理模式

```go
// 基础错误处理
result, err := doSomething()
if err != nil {
    return fmt.Errorf("doSomething failed: %w", err)
}

// 多返回值
func divide(a, b float64) (float64, error) {
    if b == 0 {
        return 0, errors.New("division by zero")
    }
    return a / b, nil
}

// 自定义错误类型
type ValidationError struct {
    Field   string
    Message string
}

func (e *ValidationError) Error() string {
    return fmt.Sprintf("validation error on %s: %s", e.Field, e.Message)
}

// 使用
func validate(user User) error {
    if user.Email == "" {
        return &ValidationError{Field: "email", Message: "required"}
    }
    return nil
}

// 错误包装（Go 1.13+）
if err != nil {
    return fmt.Errorf("processing user: %w", err)
}

// 错误解包
var ve *ValidationError
if errors.As(err, &ve) {
    // 处理验证错误
}

// 检查是否特定错误
if errors.Is(err, os.ErrNotExist) {
    // 文件不存在
}
```

### panic 和 recover

```go
// 仅在不可恢复错误时使用 panic
func init() {
    if config.RequiredValue == "" {
        panic("RequiredValue must be set")
    }
}

// recover 用于恢复
func safeExecute() (err error) {
    defer func() {
        if r := recover(); r != nil {
            err = fmt.Errorf("recovered from panic: %v", r)
        }
    }()

    // 可能 panic 的代码
    panic("something went wrong")

    return nil
}
```

## 并发编程

### Goroutine 和 Channel

```go
// Goroutine
go func() {
    fmt.Println("Running in goroutine")
}()

// Channel
ch := make(chan int)

// 发送
go func() {
    ch <- 42
}()

// 接收
value := <-ch

// 带缓冲的 channel
buffered := make(chan int, 10)

// 非阻塞发送/接收
select {
case ch <- value:
    fmt.Println("Sent")
default:
    fmt.Println("Channel full")
}

// 关闭 channel
close(ch)

// range channel
for v := range ch {
    fmt.Println(v)
}

// 多路复用
func fanIn(ch1, ch2 <-chan int) <-chan int {
    out := make(chan int)
    go func() {
        for {
            select {
            case v := <-ch1:
                out <- v
            case v := <-ch2:
                out <- v
            }
        }
    }()
    return out
}
```

### WaitGroup

```go
var wg sync.WaitGroup

for i := 0; i < 5; i++ {
    wg.Add(1)
    go func(id int) {
        defer wg.Done()
        fmt.Printf("Worker %d done\n", id)
    }(i)
}

wg.Wait()  // 等待所有 goroutine 完成
```

### Mutex

```go
type SafeMap struct {
    mu   sync.RWMutex
    data map[string]string
}

func (s *SafeMap) Get(key string) string {
    s.mu.RLock()
    defer s.mu.RUnlock()
    return s.data[key]
}

func (s *SafeMap) Set(key, value string) {
    s.mu.Lock()
    defer s.mu.Unlock()
    s.data[key] = value
}
```

### Context

```go
func doWork(ctx context.Context) error {
    for {
        select {
        case <-ctx.Done():
            return ctx.Err()
        default:
            // 做工作
        }
    }
}

// 使用
ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
defer cancel()

if err := doWork(ctx); err != nil {
    // 处理超时或取消
}
```

## 依赖管理

### go.mod

```go
module myapp

go 1.21

require (
    github.com/gin-gonic/gin v1.9.1
    go.uber.org/zap v1.25.0
)

require (
    github.com/gin-contrib/sse v0.1.0 // indirect
    golang.org/x/sys v0.12.0 // indirect
)
```

### 常用命令

```bash
# 初始化模块
go mod init myapp

# 添加依赖
go get github.com/gin-gonic/gin
go get -u                      # 更新所有依赖

# 整理依赖
go mod tidy

# 验证
go mod verify

# 查看依赖
go list -m all

# 构建
go build -o myapp .

# 运行
go run main.go

# 测试
go test ./...
go test -v ./...
go test -race ./...           # 竞态检测

# 格式化
go fmt ./...
goimports -w .

# 检查
go vet ./...
```

## 测试规范

### 单元测试

```go
// calculator_test.go
package calculator

import "testing"

func TestAdd(t *testing.T) {
    result := Add(2, 3)
    expected := 5
    if result != expected {
        t.Errorf("Add(2, 3) = %d; expected %d", result, expected)
    }
}

// 表驱动测试
func TestDivide(t *testing.T) {
    tests := []struct {
        name     string
        a, b     float64
        expected float64
        wantErr  bool
    }{
        {"normal", 10, 2, 5, false},
        {"zero divisor", 10, 0, 0, true},
        {"negative", -10, 2, -5, false},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            result, err := Divide(tt.a, tt.b)
            if (err != nil) != tt.wantErr {
                t.Errorf("unexpected error state")
            }
            if result != tt.expected {
                t.Errorf("got %v, want %v", result, tt.expected)
            }
        })
    }
}

// 测试辅助函数
func setupTest(t *testing.T) *Database {
    db := NewTestDB()
    t.Cleanup(func() {
        db.Close()
    })
    return db
}
```

### Mock

```go
// 接口 mock
type MockRepository struct {
    FindFunc func(id int) (*User, error)
}

func (m *MockRepository) Find(id int) (*User, error) {
    return m.FindFunc(id)
}

func TestUserService(t *testing.T) {
    mockRepo := &MockRepository{
        FindFunc: func(id int) (*User, error) {
            return &User{ID: id, Name: "Test"}, nil
        },
    }

    service := NewUserService(mockRepo)
    user, err := service.GetUser(1)

    if err != nil {
        t.Fatal(err)
    }
    if user.Name != "Test" {
        t.Errorf("unexpected name: %s", user.Name)
    }
}

// 使用 testify/mock
import "github.com/stretchr/testify/mock"

type MockClient struct {
    mock.Mock
}

func (m *MockClient) Get(url string) (*http.Response, error) {
    args := m.Called(url)
    return args.Get(0).(*http.Response), args.Error(1)
}
```

### Benchmark

```go
func BenchmarkAdd(b *testing.B) {
    for i := 0; i < b.N; i++ {
        Add(2, 3)
    }
}

// 运行基准测试
// go test -bench=. -benchmem
```

## Web 框架

### Gin

```go
package main

import (
    "net/http"
    "github.com/gin-gonic/gin"
)

type User struct {
    ID   int    `json:"id"`
    Name string `json:"name"`
}

func main() {
    r := gin.Default()

    // GET
    r.GET("/users/:id", func(c *gin.Context) {
        id := c.Param("id")
        c.JSON(http.StatusOK, gin.H{
            "id": id,
        })
    })

    // POST with binding
    r.POST("/users", func(c *gin.Context) {
        var user User
        if err := c.ShouldBindJSON(&user); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
            return
        }
        c.JSON(http.StatusCreated, user)
    })

    // 中间件
    r.Use(func(c *gin.Context) {
        c.Header("X-Custom", "value")
        c.Next()
    })

    // 路由组
    api := r.Group("/api")
    {
        api.GET("/health", healthHandler)
    }

    r.Run(":8080")
}
```

## 最佳实践

### 1. 错误处理

```go
// 好的错误处理
if err := doSomething(); err != nil {
    return fmt.Errorf("context: %w", err)
}

// 避免
if err != nil {
    log.Println(err)  // 不要只记录不返回
    return err
}
```

### 2. 资源管理

```go
// 总是使用 defer 清理资源
func process() error {
    f, err := os.Open("file.txt")
    if err != nil {
        return err
    }
    defer f.Close()

    // 处理文件
    return nil
}
```

### 3. 性能优化

```go
// 预分配切片容量
items := make([]Item, 0, 100)  // 好
items := []Item{}               // 可能多次扩容

// 字符串拼接
var sb strings.Builder
sb.Grow(100)  // 预分配
for _, s := range parts {
    sb.WriteString(s)
}
result := sb.String()
```

### 4. 代码审查清单

- [ ] 错误是否被正确处理
- [ ] 资源是否正确关闭（defer）
- [ ] 是否有潜在的竞态条件
- [ ] 是否有内存泄漏
- [ ] 代码是否已格式化（gofmt）
- [ ] 是否有适当的测试覆盖
