# Python 开发规范

> Python 是一种高级、解释型的通用编程语言，强调代码的可读性

## 项目结构

### 标准 Python 项目

```
my-project/
├── pyproject.toml          # 项目配置（推荐）
├── setup.py                # 安装脚本（传统方式）
├── requirements.txt        # 依赖列表
├── README.md
├── LICENSE
├── .gitignore
├── src/
│   └── mypackage/
│       ├── __init__.py
│       ├── module1.py
│       └── module2.py
├── tests/
│   ├── __init__.py
│   ├── test_module1.py
│   └── test_module2.py
└── docs/
```

### Python 包结构

```
package/
├── pyproject.toml
├── README.md
├── package/
│   ├── __init__.py         # 包初始化，导出公共 API
│   ├── core.py
│   ├── utils.py
│   └── exceptions.py
└── tests/
```

## 代码规范

### PEP 8 编码规范

```python
# 缩进：4 个空格
def my_function():
    if True:
        print("正确缩进")

# 行长度：最多 79 字符（代码），99 字符（注释/文档）
long_variable = (
    "这是一个很长的字符串，"
    "可以通过括号换行"
)

# 空行
# 顶级函数/类定义：2 个空行
# 类内方法：1 个空行

# 导入
import os
import sys
from typing import List, Optional

# 分组导入（按顺序）
# 1. 标准库
# 2. 第三方库
# 3. 本地导入
```

### 命名规范

```python
# 变量和函数：snake_case
user_name = "test"
def calculate_total():
    pass

# 类：PascalCase
class UserProfile:
    pass

# 常量：UPPER_CASE
MAX_CONNECTIONS = 100
API_VERSION = "v1"

# 私有成员：_prefix
_internal_var = "private"
def _helper_function():
    pass

# 名称修饰（类私有）：__prefix
class MyClass:
    __private_attr = "very private"
```

## 类型注解

### 基础类型

```python
from typing import List, Dict, Tuple, Set, Optional, Union

def process_data(
    name: str,
    age: int,
    score: float,
    active: bool,
    tags: List[str],
    metadata: Dict[str, str],
    coordinates: Tuple[float, float],
) -> str:
    return f"{name}: {age}"

# Optional（可以为 None）
def find_user(user_id: int) -> Optional[str]:
    return "user" if user_id > 0 else None

# Union（多种类型）
def parse_value(value: Union[str, int, float]) -> str:
    return str(value)

# Python 3.10+ 简化语法
def process(value: str | int | float) -> str:
    return str(value)
```

### 高级类型

```python
from typing import Callable, TypeVar, Generic, Protocol, Any

# Callable（函数类型）
def apply(func: Callable[[int, int], int], a: int, b: int) -> int:
    return func(a, b)

# TypeVar（泛型）
T = TypeVar('T')

def first_element(items: List[T]) -> T:
    return items[0]

# Generic（泛型类）
class Stack(Generic[T]):
    def __init__(self) -> None:
        self.items: List[T] = []

    def push(self, item: T) -> None:
        self.items.append(item)

# Protocol（结构子类型）
from typing import Protocol

class Drawable(Protocol):
    def draw(self) -> None:
        ...

def render(obj: Drawable) -> None:
    obj.draw()

# Any（任意类型，慎用）
def handle_any(data: Any) -> None:
    pass
```

### Python 3.10+ 新特性

```python
# match-case 模式匹配
def http_handler(status: int) -> str:
    match status:
        case 200:
            return "OK"
        case 404:
            return "Not Found"
        case 500 | 501 | 502:
            return "Server Error"
        case _:
            return "Unknown"

# 联合类型
def process(value: str | int) -> str | int:
    return value

# 类型守卫
def is_string(value: str | int) -> bool:
    return isinstance(value, str)
```

## 文档字符串

```python
def calculate_interest(
    principal: float,
    rate: float,
    time: float
) -> float:
    """
    计算单利利息

    Args:
        principal: 本金金额
        rate: 年利率（小数形式，如 0.05 表示 5%）
        time: 时间（年）

    Returns:
        计算得到的利息金额

    Raises:
        ValueError: 当本金或利率为负数时
        TypeError: 当参数类型不正确时

    Examples:
        >>> calculate_interest(1000, 0.05, 2)
        100.0
    """
    if principal < 0 or rate < 0:
        raise ValueError("本金和利率必须为非负数")
    return principal * rate * time
```

## 错误处理

```python
# 自定义异常
class AppError(Exception):
    """应用基础异常"""
    pass

class ValidationError(AppError):
    """验证错误"""
    pass

class NotFoundError(AppError):
    """资源未找到"""
    def __init__(self, resource: str, id: int):
        self.resource = resource
        self.id = id
        super().__init__(f"{resource} (id={id}) not found")

# 异常处理
def process_file(filepath: str) -> None:
    try:
        with open(filepath, 'r') as f:
            data = f.read()
    except FileNotFoundError:
        logger.error(f"File not found: {filepath}")
        raise
    except PermissionError as e:
        logger.error(f"Permission denied: {filepath}")
        raise AppError("无法访问文件") from e
    except Exception as e:
        logger.exception("Unexpected error")
        raise AppError("处理失败") from e
    finally:
        logger.info(f"Processing complete: {filepath}")

# 上下文管理器
from contextlib import contextmanager

@contextmanager
def database_transaction():
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
```

## 依赖管理

### requirements.txt

```
# 基础依赖
requests>=2.28.0
fastapi>=0.100.0
pydantic>=2.0.0

# 开发依赖（单独文件或使用 #）
pytest>=7.0.0
black>=23.0.0
mypy>=1.0.0

# 固定版本（生产环境）
gunicorn==21.2.0
uvicorn==0.23.0
```

### pyproject.toml（推荐）

```toml
[build-system]
requires = ["setuptools>=61.0", "wheel"]
build-backend = "setuptools.build_meta"

[project]
name = "my-package"
version = "1.0.0"
description = "My Python Package"
requires-python = ">=3.10"
dependencies = [
    "requests>=2.28.0",
    "fastapi>=0.100.0",
]

[project.optional-dependencies]
dev = [
    "pytest>=7.0.0",
    "black>=23.0.0",
    "mypy>=1.0.0",
]

[tool.black]
line-length = 88
target-version = ['py310']

[tool.mypy]
python_version = "3.10"
strict = true
```

## 测试规范

### pytest

```python
# tests/test_user.py
import pytest
from myapp.user import User, ValidationError

# 基础测试
def test_user_creation():
    user = User(name="张三", email="test@example.com")
    assert user.name == "张三"
    assert user.email == "test@example.com"

# 参数化测试
@pytest.mark.parametrize("email,valid", [
    ("valid@example.com", True),
    ("invalid", False),
    ("@example.com", False),
])
def test_email_validation(email: str, valid: bool):
    if valid:
        user = User(name="test", email=email)
        assert user.email == email
    else:
        with pytest.raises(ValidationError):
            User(name="test", email=email)

# 夹具（fixtures）
@pytest.fixture
def sample_user():
    return User(name="测试用户", email="test@example.com")

def test_user_method(sample_user):
    result = sample_user.get_display_name()
    assert result == "测试用户"

# 模拟（mock）
from unittest.mock import Mock, patch

def test_with_mock():
    mock_api = Mock()
    mock_api.get_user.return_value = {"id": 1, "name": "Mocked"}

    result = mock_api.get_user(1)
    assert result["name"] == "Mocked"
    mock_api.get_user.assert_called_once_with(1)
```

## 常用框架

### FastAPI

```python
from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from typing import Optional

app = FastAPI(title="My API")

# 数据模型
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    age: int

class User(UserCreate):
    id: int

    class Config:
        from_attributes = True

# 路由
@app.get("/")
async def root():
    return {"message": "Hello World"}

@app.post("/users", response_model=User, status_code=201)
async def create_user(user: UserCreate):
    # 业务逻辑
    return User(id=1, **user.model_dump())

@app.get("/users/{user_id}")
async def get_user(user_id: int):
    if user_id <= 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"id": user_id}

# 依赖注入
def get_db():
    db = Database()
    try:
        yield db
    finally:
        db.close()

@app.get("/items")
async def list_items(db: Database = Depends(get_db)):
    return db.get_items()
```

### Django

```python
# models.py
from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    phone = models.CharField(max_length=20, blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True)
    created_at = models.DateTimeField(auto_now_add=True)

# views.py
from rest_framework import viewsets, permissions
from .models import User
from .serializers import UserSerializer

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

# urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter

router = DefaultRouter()
router.register(r'users', UserViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
]
```

## 最佳实践

### 1. 虚拟环境

```bash
# 创建虚拟环境
python -m venv .venv

# 激活（macOS/Linux）
source .venv/bin/activate

# 激活（Windows）
.venv\Scripts\activate
```

### 2. 代码格式化

```bash
# 安装工具
pip install black ruff isort mypy

# 格式化代码
black src/
isort src/

# 检查代码质量
ruff check src/
mypy src/
```

### 3. 日志记录

```python
import logging

logger = logging.getLogger(__name__)

# 配置
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

# 使用
logger.debug("调试信息")
logger.info("正常信息")
logger.warning("警告")
logger.error("错误")
logger.exception("异常", exc_info=True)
```

### 4. 配置管理

```python
# config.py
from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    app_name: str = "My App"
    database_url: str
    debug: bool = False

    class Config:
        env_file = ".env"

@lru_cache()
def get_settings() -> Settings:
    return Settings()
```

### 5. 异步编程

```python
import asyncio
import aiohttp

async def fetch(session: aiohttp.ClientSession, url: str) -> dict:
    async with session.get(url) as response:
        return await response.json()

async def main():
    async with aiohttp.ClientSession() as session:
        urls = ['url1', 'url2', 'url3']
        tasks = [fetch(session, url) for url in urls]
        results = await asyncio.gather(*tasks)
        return results

# 运行
asyncio.run(main())
```
