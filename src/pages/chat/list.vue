<!--
 * @Description: 会话列表页面
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-15
-->
<template>
  <view class="chat_list_page">
    <!-- 连接状态提示 -->
    <view v-if="!chatStore.imConnected" class="connection_tip">
      <text>IM 未连接，正在重试...</text>
    </view>
    
    <!-- 会话列表 -->
    <view v-if="chatStore.conversations.length > 0" class="conversation_list">
      <view 
        v-for="conversation in chatStore.conversations" 
        :key="conversation.id"
        class="conversation_item"
        @click="handleConversationClick(conversation)"
      >
        <!-- 头像 -->
        <image 
          :src="conversation.userAvatar || '/static/images/avatar_default.png'" 
          class="avatar"
          mode="aspectFill"
        />
        
        <!-- 内容区 -->
        <view class="content">
          <view class="top_row">
            <text class="name">{{ conversation.userName || '未知用户' }}</text>
            <text class="time">{{ formatTime(conversation.updatedAt) }}</text>
          </view>
          
          <view class="bottom_row">
            <text class="last_message">{{ getLastMessageText(conversation.lastMessage) }}</text>
            <view v-if="conversation.unreadCount > 0" class="unread_badge">
              <text>{{ conversation.unreadCount > 99 ? '99+' : conversation.unreadCount }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 空状态 -->
    <view v-else class="empty_state">
      <image src="/static/images/empty_state.png" class="empty_image" mode="aspectFit" />
      <text class="empty_text">暂无消息</text>
    </view>
  </view>
</template>

<script setup>
import { onLoad, onShow, onPullDownRefresh } from '@dcloudio/uni-app'
import { useChatStore } from '@/stores/chat'
import { formatRelativeTime } from '@/utils/formatter'

const chatStore = useChatStore()

// 刷新列表
const refreshList = () => {
  // 这里可以从服务器获取最新的会话列表
  console.log('刷新会话列表')
}

// 点击会话
const handleConversationClick = (conversation) => {
  uni.navigateTo({
    url: `/pages/chat/detail?conversationId=${conversation.id}&userName=${conversation.userName}`
  })
}

// 格式化时间
const formatTime = (timestamp) => {
  return formatRelativeTime(timestamp)
}

// 获取最后一条消息的文本
const getLastMessageText = (message) => {
  if (!message) return ''
  
  switch (message.type) {
    case 'txt':
    case 'text':
      return message.msg || message.content || ''
    case 'img':
    case 'image':
      return '[图片]'
    case 'audio':
    case 'voice':
      return '[语音]'
    default:
      return '[消息]'
  }
}

onLoad(() => {
  // 初始化时已经创建了 chatStore
})

onShow(() => {
  // 每次显示时刷新列表
  refreshList()
})

onPullDownRefresh(() => {
  refreshList()
  setTimeout(() => {
    uni.stopPullDownRefresh()
  }, 1000)
})
</script>

<style lang="scss" scoped>
.chat_list_page {
  min-height: 100vh;
  background: #f8f8f8;
}

.connection_tip {
  padding: 20rpx;
  background: #fff3cd;
  border-bottom: 2rpx solid #ffeaa7;
  text-align: center;
  
  text {
    font-size: 24rpx;
    color: #856404;
  }
}

.conversation_list {
  background: #ffffff;
}

.conversation_item {
  display: flex;
  padding: 24rpx 32rpx;
  border-bottom: 2rpx solid #f0f0f0;
  
  &:active {
    background: #f8f8f8;
  }
  
  .avatar {
    width: 96rpx;
    height: 96rpx;
    border-radius: 8rpx;
    margin-right: 24rpx;
    flex-shrink: 0;
  }
  
  .content {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0;
  }
  
  .top_row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12rpx;
    
    .name {
      font-size: 32rpx;
      font-weight: 500;
      color: #303133;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .time {
      font-size: 24rpx;
      color: #909399;
      margin-left: 16rpx;
      flex-shrink: 0;
    }
  }
  
  .bottom_row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .last_message {
      font-size: 28rpx;
      color: #909399;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .unread_badge {
      min-width: 36rpx;
      height: 36rpx;
      padding: 0 8rpx;
      background: #f56c6c;
      border-radius: 18rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-left: 16rpx;
      flex-shrink: 0;
      
      text {
        font-size: 20rpx;
        color: #ffffff;
        line-height: 1;
      }
    }
  }
}

.empty_state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;
  
  .empty_image {
    width: 300rpx;
    height: 300rpx;
    margin-bottom: 40rpx;
  }
  
  .empty_text {
    font-size: 28rpx;
    color: #909399;
  }
}
</style>
