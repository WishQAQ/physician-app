# 框架

基于 uni-app + Vue3 + Pinia + uView Plus

### 安装依赖

> 本项目使用 pnpm 作为包管理器

```bash
# 安装 pnpm
npm install -g pnpm

# 安装项目依赖
pnpm install
```

### 运行项目
```bash
# H5
pnpm dev:h5

# 微信小程序
pnpm dev:mp-weixin
```

## 项目结构

```
physician-app/
├── src/
│   ├── components/                 # 组件目录
│   │   └── common/                 # 通用组件
│   │       ├── ImageUploader.vue   # 图片上传组件
│   │       ├── NavBar.vue          # 自定义导航栏
│   │       └── EmptyState.vue      # 空状态组件
│   ├── pages/                      # 页面目录
│   │   ├── home/                   # 首页模块
│   │   │   └── index.vue           # 首页
│   │   ├── login/                  # 登录模块
│   │   │   └── index.vue           # 登录页
│   │   └── chat/                   # 聊天模块
│   │       ├── list.vue            # 会话列表
│   │       └── detail.vue          # 聊天详情
│   ├── services/                   # 服务层
│   │   ├── api/                    # API 接口
│   │   │   ├── auth.js             # 认证接口
│   │   │   └── interceptors.js     # 请求拦截器
│   │   └── im/                     # IM 服务
│   │       └── index.js            # 环信 IM 封装
│   ├── stores/                     # 状态管理（Pinia）
│   │   ├── index.js                # Store 入口
│   │   ├── auth.js                 # 认证状态
│   │   └── chat.js                 # 聊天状态
│   ├── utils/                      # 工具函数
│   │   ├── request.js              # 网络请求封装
│   │   ├── upload.js               # 图片上传工具
│   │   ├── storage.js              # 本地存储工具
│   │   ├── validator.js            # 数据验证工具
│   │   ├── formatter.js            # 格式化工具
│   │   ├── constants.js            # 常量配置
│   │   ├── toast.js                # 提示工具
│   │   ├── errorHandler.js         # 错误处理
│   │   └── platform.js             # 平台适配工具
│   ├── static/                     # 静态资源
│   │   ├── icons/                  # 图标资源
│   │   └── images/                 # 图片资源
│   ├── App.vue                     # 应用入口
│   ├── main.js                     # 主入口文件
│   ├── pages.json                  # 页面配置
│   ├── manifest.json               # 应用配置
│   └── uni.scss                    # 全局样式变量
├── .gitignore                      # Git 忽略配置
├── .npmrc                          # pnpm 配置
├── .env                            # 环境变量（开发）
├── .env.production                 # 环境变量（生产）
├── package.json                    # 项目依赖
├── README.md                       # 项目文档
└── vite.config.js                  # 配置文件
```

## 核心功能封装

### 1. 网络请求（utils/request.js）

```javascript
import Request from '@/utils/request'

// 创建请求实例
const request = new Request({
  baseURL: 'https://api.example.com',
  timeout: 10000
})

// GET 请求
const data = await request.get('/user/info')

// POST 请求
const result = await request.post('/user/login', {
  username: 'admin',
  password: '123456'
})
```

**特性：**
- 自动添加 Token 到请求头
- 401 自动刷新 Token 并重试
- 统一错误处理
- 支持请求/响应拦截器

### 2. 图片上传（utils/upload.js）

```javascript
import { uploadImage, uploadImages } from '@/utils/upload'

// 单图上传（带压缩）
const url = await uploadImage({
  compress: true,
  quality: 0.8,
  maxSize: 2 * 1024 * 1024 // 2MB
})

// 多图上传
const urls = await uploadImages({
  count: 9,
  compress: true
})
```

**特性：**
- 图片压缩
- 文件大小限制
- 上传进度回调
- 支持单图/多图

### 3. 本地存储（utils/storage.js）

```javascript
import { setStorage, getStorage, removeStorage } from '@/utils/storage'

// 保存数据（支持加密）
setStorage('userInfo', { name: '张三' }, true)

// 读取数据
const user = getStorage('userInfo', true)

// 删除数据
removeStorage('userInfo')
```

**特性：**
- 自动 JSON 序列化
- 可选加密存储
- 统一错误处理

### 4. 数据验证（utils/validator.js）

```javascript
import { 
  validatePhone, 
  validatePassword, 
  validateRequired 
} from '@/utils/validator'

// 手机号验证
if (!validatePhone('13800138000')) {
  console.log('手机号格式错误')
}

// 密码强度验证
if (!validatePassword('abc123')) {
  console.log('密码至少6位')
}
```

### 5. 格式化工具（utils/formatter.js）

```javascript
import { 
  formatDate, 
  formatPhone, 
  formatMoney 
} from '@/utils/formatter'

// 日期格式化
formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss')
// => "2025-01-14 10:30:00"

// 手机号脱敏
formatPhone('13800138000')
// => "138****8000"

// 金额格式化
formatMoney(12345.67)
// => "¥12,345.67"
```

## 环信 IM 使用示例

### 初始化和登录

```javascript
import { useChatStore } from '@/stores/chat'

const chatStore = useChatStore()

// 登录 IM
await chatStore.initIM('username', 'password')
```

### 发送消息

```javascript
// 发送文本消息
await chatStore.sendMessage('conversationId', '你好', 'text')

// 发送图片消息
await chatStore.sendMessage('conversationId', 'https://xxx.jpg', 'image')
```

### 获取消息列表

```javascript
// 获取指定会话的消息
const messages = chatStore.getConversationMessages('conversationId')

// 加载历史消息
await chatStore.loadHistoryMessages('conversationId', 20)
```

### 监听新消息

消息会自动添加到 store 中，在页面中使用 computed 即可：

```vue
<script setup>
import { computed } from 'vue'
import { useChatStore } from '@/stores/chat'

const chatStore = useChatStore()

const messages = computed(() => {
  return chatStore.getConversationMessages('conversationId')
})
</script>
```

## 状态管理示例

### 在页面中使用 Pinia

```vue
<script setup>
import { reactive } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const state = reactive({
  username: '',
  password: ''
})

const handleLogin = async () => {
  await authStore.login(state.username, state.password)
  uni.navigateTo({ url: '/pages/home/index' })
}
</script>
```

## 页面开发示例

### 简单列表页

```vue
<template>
  <view class="page">
    <u-list>
      <u-list-item 
        v-for="item in list" 
        :key="item.id"
        :title="item.name"
        @click="handleClick(item)"
      >
        <template #icon>
          <u-icon name="user" size="40"></u-icon>
        </template>
      </u-list-item>
    </u-list>
  </view>
</template>

<script setup>
import { reactive } from 'vue'

const state = reactive({
  list: [
    { id: 1, name: '张三' },
    { id: 2, name: '李四' }
  ]
})

const handleClick = (item) => {
  uni.navigateTo({
    url: `/pages/detail/index?id=${item.id}`
  })
}
</script>
```

### 表单提交页

```vue
<template>
  <view class="page">
    <u-form :model="state.form" ref="formRef">
      <u-form-item label="姓名" prop="name" required>
        <u-input v-model="state.form.name" placeholder="请输入姓名" />
      </u-form-item>
      
      <u-form-item label="手机号" prop="phone" required>
        <u-input v-model="state.form.phone" placeholder="请输入手机号" />
      </u-form-item>
    </u-form>
    
    <view class="btn_group">
      <u-button type="primary" @click="handleSubmit">提交</u-button>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'

const formRef = ref(null)
const state = reactive({
  form: {
    name: '',
    phone: ''
  }
})

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    
    // 提交数据
    uni.showLoading({ title: '提交中...' })
    // await api.submit(state.form)
    uni.hideLoading()
    
    uni.showToast({
      title: '提交成功',
      icon: 'success'
    })
  } catch (error) {
    console.error('提交失败', error)
  }
}
</script>

<style lang="scss" scoped>
.page {
  padding: 24rpx;
}

.btn_group {
  margin-top: 40rpx;
}
</style>
```

## 多端适配

### 平台判断工具（utils/platform.js）

```javascript
import { 
  getPlatform, 
  isApp, 
  isMiniProgram,
  getStatusBarHeight,
  getNavBarHeight,
  requestPermission
} from '@/utils/platform'

// 获取当前平台
const platform = getPlatform() // 'app' | 'mp-weixin' | 'h5'

// 判断平台
if (isApp()) {
  console.log('当前是 App 端')
}

// 获取状态栏高度
const statusBarHeight = getStatusBarHeight()

// 获取导航栏高度
const navBarHeight = getNavBarHeight()

// 请求权限（相册、相机等）
await requestPermission('scope.writePhotosAlbum')
```

### 自定义导航栏

```vue
<template>
  <view>
    <NavBar 
      title="页面标题"
      :showBack="true"
      bgColor="#5677fc"
      titleColor="#ffffff"
      @back="handleBack"
    >
      <template #right>
        <u-icon name="more-dot-fill" color="#ffffff" size="40" />
      </template>
    </NavBar>
    
    <!-- 页面内容 -->
  </view>
</template>

<script setup>
import NavBar from '@/components/common/NavBar.vue'

const handleBack = () => {
  console.log('返回')
}
</script>
```

### App 端特性

```javascript
import { watchAppState, vibrate, makePhoneCall } from '@/utils/platform'

// 监听应用前后台切换
watchAppState(
  () => console.log('进入前台'),
  () => console.log('进入后台')
)

// 振动反馈
vibrate('short') // 短振动
vibrate('long')  // 长振动

// 拨打电话
makePhoneCall('10086')
```

### 小程序端特性

```javascript
// 在 App.vue 中配置分享
export default {
  // 分享给好友
  onShareAppMessage() {
    return {
      title: '医生端',
      path: '/pages/home/index'
    }
  },
  
  // 分享到朋友圈
  onShareTimeline() {
    return {
      title: '医生端'
    }
  }
}
```