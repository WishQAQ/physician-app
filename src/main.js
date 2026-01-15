/**
 * @Description: 应用主入口文件
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-14
 */
import { createSSRApp } from 'vue'
import * as Pinia from 'pinia'
import { createPersistedState } from 'pinia-plugin-persistedstate'
import uviewPlus from 'uview-plus'
import pagesJson from './pages.json' // 使用 import 替代 require
import App from './App.vue'
import { useAuthStore } from './stores/auth'
import { setupGlobalErrorHandler } from './utils/errorHandler'

export function createApp() {
  const app = createSSRApp(App)
  
  // 配置 Pinia
  const pinia = Pinia.createPinia()
  
  // 配置持久化插件
  pinia.use(createPersistedState({
    storage: {
      getItem: (key) => uni.getStorageSync(key),
      setItem: (key, value) => uni.setStorageSync(key, value)
    }
  }))
  
  app.use(pinia)
  
  // 使用 uView Plus
  app.use(uviewPlus)
  
  // 设置全局错误处理
  // #ifdef H5
  setupGlobalErrorHandler()
  // #endif
  
  return {
    app,
    Pinia
  }
}

/**
 * 路由权限拦截逻辑
 */
const permissionChecker = (args) => {
  // 获取纯净的目标路径
  const targetUrl = args.url.split('?')[0].replace(/^\//, '')
  
  // 汇总所有配置了 requireAuth 的页面
  const authPages = []
  
  // 检查主包页面
  pagesJson.pages.forEach(p => {
    if (p.meta && p.meta.requireAuth) {
      authPages.push(p.path)
    }
  })
  
  // 检查分包页面
  if (pagesJson.subPackages) {
    pagesJson.subPackages.forEach(sub => {
      sub.pages.forEach(p => {
        if (p.meta && p.meta.requireAuth) {
          authPages.push(`${sub.root}/${p.path}`)
        }
      })
    })
  }

  // 匹配当前跳转路径是否需要登录
  const isNeedAuth = authPages.includes(targetUrl)

  if (isNeedAuth) {
    const authStore = useAuthStore()
    if (!authStore.isLoggedIn) {
      uni.showToast({
        title: '请先登录',
        icon: 'none'
      })
      
      // 记录来源页，登录成功后跳转
      uni.setStorageSync('redirectUrl', args.url)
      
      // 拦截并跳转到登录
      setTimeout(() => {
        uni.navigateTo({
          url: '/pages/login/index'
        })
      }, 100)
      
      return false // 阻止原跳转执行
    }
  }
  return args
}

// 路由守卫 - 拦截常用跳转 API
const list = ['navigateTo', 'redirectTo', 'reLaunch', 'switchTab']
list.forEach(item => {
  uni.addInterceptor(item, {
    invoke(args) {
      return permissionChecker(args)
    }
  })
})