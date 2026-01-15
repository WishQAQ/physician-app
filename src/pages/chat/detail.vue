<!--
 * @Description: 聊天详情页面
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-15
-->
<template>
  <view class="chat_detail_page">
    <!-- 消息列表 -->
    <scroll-view 
      class="message_list" 
      scroll-y
      :scroll-into-view="state.scrollToView"
    >
      <view 
        v-for="(message, index) in messages" 
        :key="message.id"
        :id="`msg_${index}`"
        class="message_item"
        :class="{ 'is_mine': message.isMine }"
      >
        <text class="message_text">{{ message.content }}</text>
      </view>
    </scroll-view>
    
    <!-- 输入区域 -->
    <view class="input_area">
      <u-input 
        v-model="state.inputText" 
        placeholder="请输入消息"
        :border="false"
        @confirm="handleSend"
      />
      <u-button 
        type="primary" 
        size="small"
        @click="handleSend"
      >
        发送
      </u-button>
    </view>
  </view>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useChatStore } from '@/stores/chat'

const chatStore = useChatStore()

const state = reactive({
  conversationId: '',
  inputText: '',
  scrollToView: ''
})

// 获取消息列表
const messages = computed(() => {
  return chatStore.getConversationMessages(state.conversationId) || []
})

// 发送消息
const handleSend = async () => {
  if (!state.inputText.trim()) return
  
  try {
    await chatStore.sendMessage(state.conversationId, state.inputText, 'text')
    state.inputText = ''
    
    // 滚动到底部
    state.scrollToView = `msg_${messages.value.length - 1}`
  } catch (error) {
    uni.showToast({
      title: '发送失败',
      icon: 'none'
    })
  }
}

onLoad((options) => {
  state.conversationId = options.conversationId
  
  // 设置标题
  uni.setNavigationBarTitle({
    title: options.userName || '聊天'
  })
})
</script>

<style lang="scss" scoped>
.chat_detail_page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.message_list {
  flex: 1;
  padding: 24rpx;
}

.message_item {
  margin-bottom: 24rpx;
  
  .message_text {
    display: inline-block;
    padding: 20rpx 24rpx;
    background: #ffffff;
    border-radius: 8rpx;
    font-size: 28rpx;
    color: #303133;
    max-width: 500rpx;
  }
  
  &.is_mine {
    text-align: right;
    
    .message_text {
      background: #95ec69;
    }
  }
}

.input_area {
  padding: 20rpx 24rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  gap: 16rpx;
  border-top: 2rpx solid #e4e7ed;
}
</style>
