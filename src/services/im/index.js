// 环信 IM 服务封装
// @Author: Wish.WUJUNLONG
// @Date: 2025-01-15

import { IM_CONFIG } from '@/utils/constants'

class IMService {
  constructor() {
    this.conn = null
    this.isConnected = false
    this.reconnectTimer = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.messageListeners = []
    this.connectionListeners = []
  }

  // 初始化环信 SDK
  init() {
    // #ifdef H5
    // H5 环境使用 WebIM
    this.conn = new WebIM.connection({
      appKey: IM_CONFIG.APP_KEY,
      url: IM_CONFIG.URL,
      apiUrl: IM_CONFIG.API_URL
    })
    // #endif

    // #ifdef APP-PLUS || MP-WEIXIN
    // App 和小程序环境
    // 注意：实际使用时需要引入对应平台的 SDK
    console.log('IM SDK 初始化（App/小程序环境）')
    // #endif

    this.setupListeners()
  }

  // 设置监听器
  setupListeners() {
    if (!this.conn) return

    // 连接成功
    this.conn.listen({
      onOpened: () => {
        console.log('IM 连接成功')
        this.isConnected = true
        this.reconnectAttempts = 0
        this.notifyConnectionListeners('connected')
      },

      // 连接关闭
      onClosed: () => {
        console.log('IM 连接关闭')
        this.isConnected = false
        this.notifyConnectionListeners('disconnected')
        this.handleReconnect()
      },

      // 收到文本消息
      onTextMessage: (message) => {
        console.log('收到文本消息', message)
        this.handleMessage(message, 'text')
      },

      // 收到图片消息
      onPictureMessage: (message) => {
        console.log('收到图片消息', message)
        this.handleMessage(message, 'image')
      },

      // 收到语音消息
      onAudioMessage: (message) => {
        console.log('收到语音消息', message)
        this.handleMessage(message, 'voice')
      },

      // 连接错误
      onError: (error) => {
        console.error('IM 连接错误', error)
        this.isConnected = false
        this.notifyConnectionListeners('error', error)
      }
    })
  }

  // 登录
  async login(username, password) {
    return new Promise((resolve, reject) => {
      if (!this.conn) {
        this.init()
      }

      const options = {
        user: username,
        pwd: password,
        appKey: IM_CONFIG.APP_KEY
      }

      this.conn.open(options)
        .then(() => {
          console.log('IM 登录成功')
          resolve()
        })
        .catch((error) => {
          console.error('IM 登录失败', error)
          reject(error)
        })
    })
  }

  // 登出
  async logout() {
    return new Promise((resolve) => {
      if (this.conn && this.isConnected) {
        this.conn.close()
        this.isConnected = false
      }
      resolve()
    })
  }

  // 发送文本消息
  async sendTextMessage(to, content) {
    return new Promise((resolve, reject) => {
      if (!this.isConnected) {
        reject(new Error('IM 未连接'))
        return
      }

      const id = this.conn.getUniqueId()
      const msg = new WebIM.message('txt', id)
      msg.set({
        msg: content,
        to: to,
        chatType: 'singleChat',
        success: () => {
          console.log('文本消息发送成功')
          resolve({ id, content, to, type: 'text' })
        },
        fail: (error) => {
          console.error('文本消息发送失败', error)
          reject(error)
        }
      })

      this.conn.send(msg.body)
    })
  }

  // 发送图片消息
  async sendImageMessage(to, file) {
    return new Promise((resolve, reject) => {
      if (!this.isConnected) {
        reject(new Error('IM 未连接'))
        return
      }

      const id = this.conn.getUniqueId()
      const msg = new WebIM.message('img', id)
      msg.set({
        file: file,
        to: to,
        chatType: 'singleChat',
        success: () => {
          console.log('图片消息发送成功')
          resolve({ id, file, to, type: 'image' })
        },
        fail: (error) => {
          console.error('图片消息发送失败', error)
          reject(error)
        }
      })

      this.conn.send(msg.body)
    })
  }

  // 发送语音消息
  async sendVoiceMessage(to, file, duration) {
    return new Promise((resolve, reject) => {
      if (!this.isConnected) {
        reject(new Error('IM 未连接'))
        return
      }

      const id = this.conn.getUniqueId()
      const msg = new WebIM.message('audio', id)
      msg.set({
        file: file,
        length: duration,
        to: to,
        chatType: 'singleChat',
        success: () => {
          console.log('语音消息发送成功')
          resolve({ id, file, duration, to, type: 'voice' })
        },
        fail: (error) => {
          console.error('语音消息发送失败', error)
          reject(error)
        }
      })

      this.conn.send(msg.body)
    })
  }

  // 获取历史消息
  async getHistoryMessages(targetId, count = 20, startMsgId = '') {
    return new Promise((resolve, reject) => {
      if (!this.isConnected) {
        reject(new Error('IM 未连接'))
        return
      }

      const options = {
        targetId: targetId,
        pageSize: count,
        cursor: startMsgId,
        chatType: 'singleChat',
        success: (messages) => {
          console.log('获取历史消息成功', messages)
          resolve(messages)
        },
        fail: (error) => {
          console.error('获取历史消息失败', error)
          reject(error)
        }
      }

      this.conn.fetchHistoryMessages(options)
    })
  }

  // 处理收到的消息
  handleMessage(message, type) {
    const formattedMessage = {
      id: message.id,
      from: message.from,
      to: message.to,
      type: type,
      time: message.time || Date.now(),
      content: message.data || message.msg || '',
      url: message.url || '',
      file: message.file || '',
      length: message.length || 0
    }

    // 通知所有消息监听器
    this.messageListeners.forEach(listener => {
      listener(formattedMessage)
    })

    // 同步消息到业务服务器
    this.syncMessageToServer(formattedMessage)
  }

  // 同步消息到业务服务器
  async syncMessageToServer(message) {
    try {
      // 这里调用业务服务器的接口保存消息
      console.log('同步消息到服务器', message)
      // await request.post('/api/messages/sync', message)
    } catch (error) {
      console.error('同步消息失败', error)
    }
  }

  // 自动重连
  handleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('达到最大重连次数，停止重连')
      return
    }

    this.reconnectAttempts++
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000)

    console.log(`${delay}ms 后尝试第 ${this.reconnectAttempts} 次重连`)

    this.reconnectTimer = setTimeout(() => {
      if (!this.isConnected && this.conn) {
        console.log('尝试重连...')
        // 重连逻辑
      }
    }, delay)
  }

  // 添加消息监听器
  addMessageListener(listener) {
    this.messageListeners.push(listener)
  }

  // 移除消息监听器
  removeMessageListener(listener) {
    const index = this.messageListeners.indexOf(listener)
    if (index > -1) {
      this.messageListeners.splice(index, 1)
    }
  }

  // 添加连接状态监听器
  addConnectionListener(listener) {
    this.connectionListeners.push(listener)
  }

  // 移除连接状态监听器
  removeConnectionListener(listener) {
    const index = this.connectionListeners.indexOf(listener)
    if (index > -1) {
      this.connectionListeners.splice(index, 1)
    }
  }

  // 通知连接状态监听器
  notifyConnectionListeners(status, error = null) {
    this.connectionListeners.forEach(listener => {
      listener(status, error)
    })
  }

  // 获取连接状态
  getConnectionStatus() {
    return this.isConnected
  }
}

// 导出单例
export default new IMService()
