// 聊天状态管理
// @Author: Wish.WUJUNLONG
// @Date: 2025-01-15

import { defineStore } from 'pinia'
import IMService from '@/services/im/index'

export const useChatStore = defineStore('chat', {
  state: () => ({
    // 会话列表
    conversations: [],
    // 消息列表（按会话 ID 分组）
    messages: {},
    // IM 连接状态
    imConnected: false,
    // 当前会话
    currentConversation: null,
    // 消息数量限制
    maxMessagesPerConversation: 100
  }),

  getters: {
    // 获取指定会话的消息
    getConversationMessages: (state) => (conversationId) => {
      return state.messages[conversationId] || []
    },

    // 获取指定会话
    getConversationById: (state) => (conversationId) => {
      return state.conversations.find(c => c.id === conversationId)
    },

    // 获取未读消息总数
    totalUnreadCount: (state) => {
      return state.conversations.reduce((total, conv) => total + (conv.unreadCount || 0), 0)
    }
  },

  actions: {
    // 初始化 IM
    async initIM(username, password) {
      try {
        await IMService.login(username, password)
        
        // 添加消息监听
        IMService.addMessageListener(this.handleNewMessage)
        
        // 添加连接状态监听
        IMService.addConnectionListener(this.handleConnectionChange)
        
        this.imConnected = true
      } catch (error) {
        console.error('IM 初始化失败', error)
        throw error
      }
    },

    // 处理新消息
    handleNewMessage(message) {
      const conversationId = message.from === this.currentUserId ? message.to : message.from
      
      // 添加消息到消息列表
      if (!this.messages[conversationId]) {
        this.messages[conversationId] = []
      }
      
      this.messages[conversationId].push(message)
      
      // 限制消息数量
      if (this.messages[conversationId].length > this.maxMessagesPerConversation) {
        this.messages[conversationId] = this.messages[conversationId].slice(-this.maxMessagesPerConversation)
      }
      
      // 更新会话列表
      this.updateConversation(conversationId, message)
    },

    // 更新会话
    updateConversation(conversationId, message) {
      let conversation = this.conversations.find(c => c.id === conversationId)
      
      if (!conversation) {
        // 创建新会话
        conversation = {
          id: conversationId,
          userName: message.from,
          userAvatar: '',
          lastMessage: message,
          updatedAt: message.time,
          unreadCount: 0
        }
        this.conversations.unshift(conversation)
      } else {
        // 更新现有会话
        conversation.lastMessage = message
        conversation.updatedAt = message.time
        
        // 如果不是当前会话，增加未读数
        if (this.currentConversation?.id !== conversationId) {
          conversation.unreadCount = (conversation.unreadCount || 0) + 1
        }
        
        // 将会话移到列表顶部
        const index = this.conversations.indexOf(conversation)
        if (index > 0) {
          this.conversations.splice(index, 1)
          this.conversations.unshift(conversation)
        }
      }
    },

    // 发送消息
    async sendMessage(conversationId, content, type = 'text') {
      try {
        let result
        
        switch (type) {
          case 'text':
            result = await IMService.sendTextMessage(conversationId, content)
            break
          case 'image':
            result = await IMService.sendImageMessage(conversationId, content)
            break
          case 'voice':
            result = await IMService.sendVoiceMessage(conversationId, content.file, content.duration)
            break
          default:
            throw new Error('不支持的消息类型')
        }
        
        // 添加到本地消息列表
        const message = {
          id: result.id,
          from: this.currentUserId,
          to: conversationId,
          type: type,
          time: Date.now(),
          content: type === 'text' ? content : '',
          url: type === 'image' ? content : '',
          file: type === 'voice' ? content.file : '',
          length: type === 'voice' ? content.duration : 0,
          status: 'success'
        }
        
        if (!this.messages[conversationId]) {
          this.messages[conversationId] = []
        }
        
        this.messages[conversationId].push(message)
        
        // 更新会话
        this.updateConversation(conversationId, message)
        
        return message
      } catch (error) {
        console.error('发送消息失败', error)
        throw error
      }
    },

    // 加载历史消息
    async loadHistoryMessages(conversationId, count = 20) {
      try {
        const messages = await IMService.getHistoryMessages(conversationId, count)
        
        if (!this.messages[conversationId]) {
          this.messages[conversationId] = []
        }
        
        // 将历史消息添加到列表开头
        this.messages[conversationId] = [...messages, ...this.messages[conversationId]]
        
        // 限制消息数量
        if (this.messages[conversationId].length > this.maxMessagesPerConversation) {
          this.messages[conversationId] = this.messages[conversationId].slice(-this.maxMessagesPerConversation)
        }
      } catch (error) {
        console.error('加载历史消息失败', error)
        throw error
      }
    },

    // 设置当前会话
    setCurrentConversation(conversation) {
      this.currentConversation = conversation
      
      // 清空未读数
      if (conversation) {
        const conv = this.conversations.find(c => c.id === conversation.id)
        if (conv) {
          conv.unreadCount = 0
        }
      }
    },

    // 处理连接状态变化
    handleConnectionChange(status, error) {
      this.imConnected = status === 'connected'
      
      if (error) {
        console.error('IM 连接错误', error)
      }
    },

    // 登出
    async logout() {
      await IMService.logout()
      this.conversations = []
      this.messages = {}
      this.imConnected = false
      this.currentConversation = null
    }
  },

  persist: {
    enabled: true,
    strategies: [
      {
        key: 'chat',
        storage: {
          getItem: (key) => uni.getStorageSync(key),
          setItem: (key, value) => uni.setStorageSync(key, value)
        },
        // 只持久化会话列表，不持久化消息
        paths: ['conversations']
      }
    ]
  }
})
