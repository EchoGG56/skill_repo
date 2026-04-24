# 校内社交平台 - 技术架构文档

## 技术栈

### 前端
- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **样式**: Tailwind CSS
- **状态管理**: Zustand
- **路由**: React Router v6
- **HTTP客户端**: Axios
- **UI组件**: 自定义组件 + Lucide Icons

### 后端
- **框架**: Express.js + TypeScript
- **数据库**: Supabase (PostgreSQL)
- **认证**: Supabase Auth
- **文件存储**: Supabase Storage
- **API风格**: RESTful API

## 数据库设计

### 用户表 (users)
```sql
- id: uuid (主键)
- email: string (唯一)
- phone: string (唯一)
- password_hash: string
- nickname: string
- avatar_url: string
- gender: enum ('male', 'female', 'other')
- birthday: date
- bio: text
- school: string
- major: string
- grade: string
- enrollment_year: int
- interests: string[]
- location: string
- coordinates: point
- is_verified: boolean
- verification_status: enum ('pending', 'approved', 'rejected')
- verification_doc_url: string
- created_at: timestamp
- updated_at: timestamp
```

### 认证记录表 (verifications)
```sql
- id: uuid (主键)
- user_id: uuid (外键)
- doc_type: enum ('student_card', 'chsi_screenshot')
- doc_url: string
- status: enum ('pending', 'approved', 'rejected')
- submitted_at: timestamp
- reviewed_at: timestamp
- reviewer_note: text
```

### 好友关系表 (friendships)
```sql
- id: uuid (主键)
- requester_id: uuid (外键)
- addressee_id: uuid (外键)
- status: enum ('pending', 'accepted', 'rejected')
- created_at: timestamp
- updated_at: timestamp
```

### 圈子表 (circles)
```sql
- id: uuid (主键)
- name: string
- description: text
- category: string
- cover_image: string
- creator_id: uuid (外键)
- member_count: int
- is_active: boolean
- created_at: timestamp
```

### 圈子成员表 (circle_members)
```sql
- id: uuid (主键)
- circle_id: uuid (外键)
- user_id: uuid (外键)
- role: enum ('member', 'admin', 'owner')
- status: enum ('pending', 'approved', 'rejected')
- joined_at: timestamp
```

### 帖子表 (posts)
```sql
- id: uuid (主键)
- circle_id: uuid (外键, 可选)
- author_id: uuid (外键)
- content: text
- images: string[]
- likes_count: int
- comments_count: int
- created_at: timestamp
```

## API设计

### 认证相关
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `POST /api/auth/logout` - 登出
- `POST /api/auth/refresh` - 刷新token

### 用户相关
- `GET /api/users/profile` - 获取个人信息
- `PUT /api/users/profile` - 更新个人信息
- `POST /api/users/verify` - 提交认证
- `GET /api/users/recommendations` - 获取推荐用户
- `GET /api/users/nearby` - 获取同城用户

### 好友相关
- `POST /api/friends/request` - 发送好友申请
- `PUT /api/friends/respond` - 响应好友申请
- `GET /api/friends/list` - 获取好友列表
- `GET /api/friends/requests` - 获取待处理申请

### 圈子相关
- `GET /api/circles` - 获取圈子列表
- `GET /api/circles/:id` - 获取圈子详情
- `POST /api/circles/:id/join` - 申请加入圈子
- `PUT /api/circles/:id/members/:userId` - 审批成员
- `POST /api/circles/:id/posts` - 发布帖子

## 项目结构

```
socialNet/
├── src/                    # 前端代码
│   ├── components/         # 组件
│   ├── pages/             # 页面
│   ├── hooks/             # 自定义hooks
│   ├── stores/            # Zustand状态管理
│   ├── utils/             # 工具函数
│   ├── api/               # API请求
│   └── types/             # TypeScript类型
├── api/                   # 后端代码
│   ├── routes/            # 路由
│   ├── controllers/       # 控制器
│   ├── middleware/        # 中间件
│   └── utils/             # 工具函数
├── supabase/              # Supabase配置
├── .trae/documents/       # 文档
└── package.json
```

## 安全考虑
- 使用Supabase Auth进行身份验证
- 所有API请求需要JWT token
- 文件上传限制类型和大小
- 敏感操作需要二次确认
- 用户隐私数据加密存储

## 性能优化
- 图片懒加载
- 虚拟列表展示大量数据
- API响应缓存
- 前端路由懒加载
