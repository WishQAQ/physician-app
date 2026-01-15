<!--
 * @Description: 登录页面
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-14
-->
<template>
  <view class="login_page">
    <view class="login_container">
      <!-- Logo 区域 -->
      <view class="logo_section">
        <image src="/static/images/logo.png" class="logo" mode="aspectFit" />
        <text class="app_name">医生端APP</text>
      </view>
      
      <!-- 表单区域 -->
      <view class="form_section">
        <u-form :model="state.formData" :rules="rules" ref="formRef">
          <u-form-item label="用户名" prop="username" borderBottom>
            <u-input 
              v-model="state.formData.username" 
              placeholder="请输入用户名"
              :maxlength="20"
              :border="false"
              :clearable="true"
              @blur="handleFieldBlur('username')"
            />
          </u-form-item>
          
          <u-form-item label="密码" prop="password" borderBottom>
            <u-input 
              v-model="state.formData.password" 
              type="password"
              placeholder="请输入密码"
              :maxlength="20"
              :border="false"
              :clearable="true"
              @blur="handleFieldBlur('password')"
              @confirm="handleLogin"
            />
          </u-form-item>
        </u-form>
        
        <!-- 记住密码 -->
        <view class="remember_section">
          <u-checkbox 
            v-model="state.rememberPassword"
            shape="circle"
            activeColor="#667eea"
          >
            记住密码
          </u-checkbox>
        </view>
        
        <!-- 错误提示 -->
        <u-alert 
          v-if="state.errorMessage" 
          type="error" 
          :title="state.errorMessage"
          :closable="true"
          @close="state.errorMessage = ''"
        />
        
        <!-- 登录按钮 -->
        <u-button 
          type="primary"
          :loading="state.loading"
          :disabled="state.loading"
          @click="handleLogin"
          customStyle="margin-top: 40rpx; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border: none;"
        >
          {{ state.loading ? '登录中...' : '登录' }}
        </u-button>
        
        <!-- 其他操作 -->
        <view class="extra_actions">
          <text class="action_link" @click="handleForgetPassword">忘记密码？</text>
        </view>
      </view>
      
      <!-- 底部信息 -->
      <view class="footer_section">
        <text class="version_text">v0.0.1</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const formRef = ref(null)

// 表单验证规则
const rules = {
  username: [
    {
      required: true,
      message: '请输入用户名',
      trigger: ['blur', 'change']
    },
    {
      min: 3,
      message: '用户名长度不能少于3位',
      trigger: ['blur']
    }
  ],
  password: [
    {
      required: true,
      message: '请输入密码',
      trigger: ['blur', 'change']
    },
    {
      min: 6,
      message: '密码长度不能少于6位',
      trigger: ['blur']
    }
  ]
}

// 响应式数据
const state = reactive({
  formData: {
    username: '',
    password: ''
  },
  rememberPassword: false,
  errorMessage: '',
  loading: false
})

// 页面加载时读取保存的账号信息
onMounted(() => {
  loadSavedCredentials()
})

// 加载保存的账号信息
const loadSavedCredentials = () => {
  try {
    const savedUsername = uni.getStorageSync('saved_username')
    const savedPassword = uni.getStorageSync('saved_password')
    const rememberPassword = uni.getStorageSync('remember_password')
    
    if (rememberPassword && savedUsername) {
      state.formData.username = savedUsername
      state.formData.password = savedPassword || ''
      state.rememberPassword = true
    }
  } catch (error) {
    console.error('读取保存的账号信息失败', error)
  }
}

// 保存账号信息
const saveCredentials = () => {
  try {
    if (state.rememberPassword) {
      uni.setStorageSync('saved_username', state.formData.username)
      uni.setStorageSync('saved_password', state.formData.password)
      uni.setStorageSync('remember_password', true)
    } else {
      uni.removeStorageSync('saved_username')
      uni.removeStorageSync('saved_password')
      uni.removeStorageSync('remember_password')
    }
  } catch (error) {
    console.error('保存账号信息失败', error)
  }
}

// 字段失焦验证
const handleFieldBlur = (field) => {
  formRef.value?.validateField(field)
}

// 处理登录
const handleLogin = async () => {
  // 清除之前的错误信息
  state.errorMessage = ''
  
  // 验证表单
  try {
    await formRef.value?.validate()
  } catch (error) {
    console.log('表单验证失败', error)
    return
  }
  
  state.loading = true
  
  try {
    // 调用登录接口
    await authStore.login(state.formData.username, state.formData.password)
    
    // 保存账号信息
    saveCredentials()
    
    // 登录成功提示
    uni.showToast({
      title: '登录成功',
      icon: 'success',
      duration: 1500
    })
    
    // 延迟跳转，让用户看到成功提示
    setTimeout(() => {
      redirectAfterLogin()
    }, 1500)
    
  } catch (error) {
    console.error('登录失败', error)
    handleLoginError(error)
  } finally {
    state.loading = false
  }
}

// 处理登录错误
const handleLoginError = (error) => {
  // 根据错误类型显示不同的提示信息
  if (error.code === 401 || error.statusCode === 401) {
    state.errorMessage = '用户名或密码错误，请重新输入'
  } else if (error.code === 403 || error.statusCode === 403) {
    state.errorMessage = '账号已被禁用，请联系管理员'
  } else if (error.code === 'NETWORK_ERROR' || error.errMsg?.includes('timeout')) {
    state.errorMessage = '网络连接失败，请检查网络后重试'
  } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    state.errorMessage = '请求超时，请稍后重试'
  } else {
    state.errorMessage = error.message || error.errMsg || '登录失败，请稍后重试'
  }
  
  // 震动反馈
  uni.vibrateShort({
    type: 'light'
  })
}

// 登录成功后跳转
const redirectAfterLogin = () => {
  const redirectUrl = uni.getStorageSync('redirectUrl')
  
  if (redirectUrl) {
    // 清除跳转标记
    uni.removeStorageSync('redirectUrl')
    
    // 跳转到之前想访问的页面
    uni.redirectTo({
      url: redirectUrl,
      fail: () => {
        // 如果跳转失败，跳转到首页
        uni.switchTab({
          url: '/pages/home/index'
        })
      }
    })
  } else {
    // 跳转到首页
    uni.switchTab({
      url: '/pages/home/index'
    })
  }
}

// 忘记密码
const handleForgetPassword = () => {
  uni.showModal({
    title: '提示',
    content: '请联系管理员重置密码',
    showCancel: false,
    confirmText: '我知道了'
  })
  
  // 如果有专门的找回密码页面，可以跳转
  // uni.navigateTo({
  //   url: '/pages/auth/forget-password'
  // })
}
</script>

<style lang="scss" scoped>
.login_page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.login_container {
  width: 100%;
  max-width: 600rpx;
}

.logo_section {
  text-align: center;
  margin-bottom: 80rpx;
  animation: fadeInDown 0.6s ease-out;
  
  .logo {
    width: 160rpx;
    height: 160rpx;
    margin-bottom: 30rpx;
  }
  
  .app_name {
    font-size: 48rpx;
    font-weight: bold;
    color: #ffffff;
    text-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
  }
}

.form_section {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 60rpx 40rpx;
  box-shadow: 0 10rpx 40rpx rgba(0, 0, 0, 0.1);
  animation: fadeInUp 0.6s ease-out;
}

.remember_section {
  margin-top: 30rpx;
  display: flex;
  align-items: center;
}

.extra_actions {
  margin-top: 30rpx;
  display: flex;
  justify-content: flex-end;
  
  .action_link {
    font-size: 28rpx;
    color: #667eea;
    
    &:active {
      opacity: 0.7;
    }
  }
}

.footer_section {
  text-align: center;
  margin-top: 60rpx;
  animation: fadeIn 0.6s ease-out 0.3s both;
  
  .version_text {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.6);
  }
}

// 动画效果
@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-40rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(40rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>