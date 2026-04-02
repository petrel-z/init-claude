# Docker 开发规范

> 本规范适用于使用 Docker 容器化的项目

## 基础规则

### Dockerfile 编写规范

```dockerfile
# 推荐：使用多阶段构建
FROM node:20-alpine AS builder

WORKDIR /app

# 先安装依赖（利用缓存）
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# 再复制源代码
COPY . .
RUN pnpm build

# 生产镜像
FROM node:20-alpine AS production

# 创建非 root 用户
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# 只复制构建结果
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

USER nodejs

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

### .dockerignore

```dockerignore
# 依赖
node_modules
npm-debug.log
yarn-error.log

# 构建结果
dist
build
.next

# 环境文件
.env
.env.local
.env.*.local

# IDE
.vscode
.idea
*.swp

# Git
.git
.gitignore

# 文档
README.md
docs/
*.md

# 测试
coverage/
.nyc_output/
```

## Docker Compose 规范

### 开发环境配置

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile.dev
    ports:
      - "3000:3000"
    volumes:
      - .:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/myapp
    depends_on:
      db:
        condition: service_healthy
    networks:
      - app-network

  db:
    image: postgres:15-alpine
    volumes:
      - postgres-data:/var/lib/postgresql/data
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=myapp
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - app-network

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - app-network

volumes:
  postgres-data:
  redis-data:

networks:
  app-network:
    driver: bridge
```

### 生产环境配置

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  app:
    image: myapp:latest
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - app
```

## 常用命令

### 镜像管理

```bash
# 构建镜像
docker build -t myapp:latest .
docker build --no-cache -t myapp:latest .  # 不使用缓存

# 查看镜像
docker images
docker image ls

# 删除镜像
docker rmi myapp:latest
docker image prune -a  # 清理所有未使用的镜像
```

### 容器管理

```bash
# 运行容器
docker run -d -p 3000:3000 --name myapp myapp:latest
docker run --rm -it myapp:latest sh  # 临时容器

# 查看容器
docker ps
docker ps -a  # 包括已停止的

# 停止/启动
docker stop myapp
docker start myapp
docker restart myapp

# 查看日志
docker logs myapp
docker logs -f myapp  # 跟踪日志
docker logs --tail 100 myapp  # 最后 100 行

# 进入容器
docker exec -it myapp sh
docker exec -it myapp bash  # 如果有 bash

# 删除容器
docker stop myapp && docker rm myapp
docker rm -f myapp  # 强制删除运行中的容器
```

### Docker Compose

```bash
# 启动服务
docker compose up
docker compose up -d  # 后台运行
docker compose up --build  # 重新构建

# 停止服务
docker compose down
docker compose down -v  # 同时删除卷

# 查看状态
docker compose ps
docker compose logs
docker compose logs -f app  # 跟踪特定服务

# 重启服务
docker compose restart
docker compose restart app

# 执行命令
docker compose exec app sh
docker compose exec db psql -U postgres
```

## 最佳实践

### 1. 镜像优化

```dockerfile
# 推荐：使用 Alpine 基础镜像
FROM node:20-alpine

# 推荐：合并 RUN 指令减少层数
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    && rm -rf /var/cache/apk/*

# 推荐：使用多阶段构建
FROM node:20-alpine AS builder
# ... 构建步骤

FROM node:20-alpine AS production
COPY --from=builder /app/dist ./dist
```

### 2. 安全规范

```dockerfile
# 推荐：使用非 root 用户
RUN adduser -D -u 1001 appuser
USER appuser

# 推荐：只读文件系统
READONLY: true

# 推荐：限制资源
deploy:
  resources:
    limits:
      cpus: '0.5'
      memory: 512M
```

### 3. 健康检查

```dockerfile
# 在 Dockerfile 中
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1
```

### 4. 环境变量

```bash
# .env 文件（不要提交到 Git）
DATABASE_URL=postgresql://user:pass@db:5432/myapp
REDIS_URL=redis://redis:6379
JWT_SECRET=your-secret-key

# docker-compose.yml 中引用
services:
  app:
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
```

## 常见问题的排查

```bash
# 查看容器资源使用
docker stats

# 查看容器详情
docker inspect myapp

# 查看镜像历史
docker history myapp:latest

# 清理资源
docker system prune -a  # 清理所有未使用的资源
docker volume prune     # 清理未使用的卷
```

## CI/CD 集成

### GitHub Actions

```yaml
name: Docker Build

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Build Docker image
        run: docker build -t myapp:${{ github.sha }} .

      - name: Run tests
        run: docker run myapp:${{ github.sha }} npm test

      - name: Push to registry
        run: |
          docker tag myapp:${{ github.sha }} registry.com/myapp:latest
          docker push registry.com/myapp:latest
```
