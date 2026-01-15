<!--
 * @Description: 首页
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-14
-->
<template>
  <view class="home_page">
    <!-- 顶部信息卡片 -->
    <view class="header_card">
      <view class="user_info">
        <image 
          src="/static/images/avatar_default.png" 
          class="avatar" 
          mode="aspectFill"
        />
        <view class="info">
          <text class="name">{{ state.userName }}</text>
          <text class="role">医生</text>
        </view>
      </view>
      
      <view class="logout_btn" @click="handleLogout">
        <text>退出登录</text>
      </view>
    </view>
    
    <!-- 统计卡片 -->
    <view class="stats_section">
      <view class="stat_item">
        <text class="stat_value">0</text>
        <text class="stat_label">今日患者</text>
      </view>
      <view class="stat_item">
        <text class="stat_value">0</text>
        <text class="stat_label">今日处方</text>
      </view>
      <view class="stat_item">
        <text class="stat_value">0</text>
        <text class="stat_label">待处理</text>
      </view>
    </view>
    
    <!-- 快捷入口 -->
    <view class="quick_actions">
      <text class="section_title">快捷入口</text>
      <u-grid :border="false" col="4">
        <u-grid-item @click="handleAction('patients')">
          <u-icon name="account" size="60" color="#5677fc"></u-icon>
          <text class="grid_text">患者管理</text>
        </u-grid-item>
        <u-grid-item @click="handleAction('prescription')">
          <u-icon name="edit-pen" size="60" color="#19be6b"></u-icon>
          <text class="grid_text">开具处方</text>
        </u-grid-item>
        <u-grid-item @click="handleAction('message')">
          <u-icon name="chat" size="60" color="#ff9900"></u-icon>
          <text class="grid_text">消息</text>
        </u-grid-item>
        <u-grid-item @click="handleAction('settings')">
          <u-icon name="setting" size="60" color="#909399"></u-icon>
          <text class="grid_text">设置</text>
        </u-grid-item>
      </u-grid>
    </view>
    
    <!-- 最近动态 -->
    <view class="recent_section">
      <text class="section_title">最近动态</text>
      <view class="empty_state">
        <text class="empty_text">暂无动态</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const state = reactive({
  userName: '医生'
})

// 处理快捷操作
const handleAction = (type) => {
  uni.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 退出登录
const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    showCancelButton: true,
    success: async (res) => {
      if (res.confirm) {
        await authStore.logout()
        uni.reLaunch({
          url: '/pages/login/index'
        })
      }
    }
  })
}

onMounted(() => {
  // 获取用户信息
  const userData = uni.getStorageSync('user')
  if (userData) {
    try {
      const user = JSON.parse(userData)
      state.userName = user.name || user.username || '医生'
    } catch (e) {
      console.error('解析用户信息失败', e)
    }
  }
})
</script>

<style lang="scss" scoped>
.home_page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 24rpx;
}

.header_card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16rpx;
  padding: 40rpx 32rpx;
  margin-bottom: 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user_info {
  display: flex;
  align-items: center;
  
  .avatar {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    margin-right: 24rpx;
    border: 4rpx solid rgba(255, 255, 255, 0.3);
  }
  
  .info {
    display: flex;
    flex-direction: column;
    
    .name {
      font-size: 36rpx;
      font-weight: bold;
      color: #ffffff;
      margin-bottom: 8rpx;
    }
    
    .role {
      font-size: 26rpx;
      color: rgba(255, 255, 255, 0.8);
    }
  }
}

.logout_btn {
  padding: 16rpx 32rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 40rpx;
  
  text {
    font-size: 26rpx;
    color: #ffffff;
  }
  
  &:active {
    opacity: 0.8;
  }
}

.stats_section {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  display: flex;
  justify-content: space-around;
}

.stat_item {
  display: flex;
  flex-direction: column;
  align-items: center;
  
  .stat_value {
    font-size: 48rpx;
    font-weight: bold;
    color: #5677fc;
    margin-bottom: 8rpx;
  }
  
  .stat_label {
    font-size: 26rpx;
    color: #909399;
  }
}

.quick_actions {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.section_title {
  font-size: 32rpx;
  font-weight: bold;
  color: #303133;
  margin-bottom: 24rpx;
  display: block;
}

.grid_text {
  font-size: 24rpx;
  color: #606266;
  margin-top: 12rpx;
}

.recent_section {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
}

.empty_state {
  padding: 80rpx 0;
  text-align: center;
  
  .empty_text {
    font-size: 28rpx;
    color: #909399;
  }
}
</style>
