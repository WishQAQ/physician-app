<!--
 * @Description: 应用入口文件
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-14
-->
<script setup>
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import { watchAppState } from '@/utils/platform'
import { useAuthStore } from '@/stores/auth'

// 获取 store 实例
const authStore = useAuthStore()

// 应用启动
onLaunch(() => {
  console.log('App Launch')
  
  // 初始化应用
  initApp()
  
  // 监听应用前后台切换（App 端）
  // #ifdef APP-PLUS
  watchAppState(
    () => {
      console.log('应用回到前台')
      // 可以在这里重新连接 IM、刷新数据等
      handleAppForeground()
    },
    () => {
      console.log('应用进入后台')
      // 可以在这里断开连接、保存数据等
      handleAppBackground()
    }
  )
  // #endif
})

// 应用显示
onShow(() => {
  console.log('App Show')
})

// 应用隐藏
onHide(() => {
  console.log('App Hide')
})

// 初始化应用
const initApp = () => {
  // 设置状态栏
  setStatusBar()
  
  // 检查更新（仅 App 端）
  // #ifdef APP-PLUS
  checkUpdate()
  // #endif
  
  // 初始化环信 IM（如果已登录）
  const token = uni.getStorageSync('token')
  if (token) {
    initIM()
  }
}

// 设置状态栏样式
const setStatusBar = () => {
  // #ifdef APP-PLUS
  // 设置状态栏字体为深色
  plus.navigator.setStatusBarStyle('dark')
  // #endif
  
  // #ifdef MP-WEIXIN
  // 小程序设置导航栏颜色
  uni.setNavigationBarColor({
    frontColor: '#000000',
    backgroundColor: '#ffffff'
  })
  // #endif
}

// 检查应用更新
const checkUpdate = () => {
  // #ifdef APP-PLUS
  plus.runtime.getProperty(plus.runtime.appid, (info) => {
    console.log('当前版本:', info.version)
    // 这里可以调用接口检查是否有新版本
    checkVersionFromServer(info.version)
  })
  // #endif
  
  // #ifdef MP-WEIXIN
  // 小程序检查更新
  const updateManager = uni.getUpdateManager()
  
  updateManager.onCheckForUpdate((res) => {
    console.log('是否有新版本:', res.hasUpdate)
  })
  
  updateManager.onUpdateReady(() => {
    uni.showModal({
      title: '更新提示',
      content: '新版本已准备好，是否重启应用？',
      success: (res) => {
        if (res.confirm) {
          updateManager.applyUpdate()
        }
      }
    })
  })
  
  updateManager.onUpdateFailed(() => {
    uni.showModal({
      title: '更新提示',
      content: '新版本下载失败',
      showCancel: false
    })
  })
  // #endif
}

// 检查服务器版本
const checkVersionFromServer = async (currentVersion) => {
  try {
    // 调用接口检查版本
    // const res = await request.get('/api/app/version')
    // if (res.data.version > currentVersion) {
    //   showUpdateDialog(res.data)
    // }
  } catch (error) {
    console.error('检查版本失败', error)
  }
}

// 显示更新对话框
const showUpdateDialog = (versionInfo) => {
  uni.showModal({
    title: '发现新版本',
    content: `最新版本：${versionInfo.version}\n更新内容：${versionInfo.description}`,
    confirmText: '立即更新',
    success: (res) => {
      if (res.confirm) {
        // #ifdef APP-PLUS
        plus.runtime.openURL(versionInfo.downloadUrl)
        // #endif
      }
    }
  })
}

// 初始化即时通讯
const initIM = async () => {
  try {
    console.log('初始化 IM')
    // 这里可以初始化 IM 连接
    await imService.connect()
  } catch (error) {
    console.error('初始化 IM 失败', error)
  }
}

// 应用回到前台
const handleAppForeground = async () => {
  const token = uni.getStorageSync('token')
  if (token) {
    // 重新连接 IM
    try {
      await initIM()
    } catch (error) {
      console.error('重新连接 IM 失败', error)
    }
    
    // 刷新用户信息
    try {
      await authStore.getUserInfo()
    } catch (error) {
      console.error('刷新用户信息失败', error)
    }
  }
}

// 应用进入后台
const handleAppBackground = () => {
  // 断开 IM 连接
  imService.disconnect()
  
  // 保存重要数据
  console.log('保存应用状态')
}
</script>

<style lang="scss">
// 全局样式
page {
  background-color: $bg-color-page;
  font-size: $font-size-md;
  color: $text-color;
  line-height: 1.5;
}

// 通用容器
.container {
  padding: $spacing-md;
}

.page_container {
  min-height: 100vh;
  background-color: $bg-color-page;
}

// 文本颜色
.text_primary {
  color: $primary-color;
}

.text_success {
  color: $success-color;
}

.text_warning {
  color: $warning-color;
}

.text_error {
  color: $error-color;
}

.text_secondary {
  color: $text-color-secondary;
}

.text_placeholder {
  color: $text-color-placeholder;
}

// 文本省略
.text_ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.text_ellipsis_2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}

// 外边距 - 上
.mt_xs { margin-top: $spacing-xs; }
.mt_sm { margin-top: $spacing-sm; }
.mt_md { margin-top: $spacing-md; }
.mt_lg { margin-top: $spacing-lg; }
.mt_xl { margin-top: $spacing-xl; }

// 外边距 - 下
.mb_xs { margin-bottom: $spacing-xs; }
.mb_sm { margin-bottom: $spacing-sm; }
.mb_md { margin-bottom: $spacing-md; }
.mb_lg { margin-bottom: $spacing-lg; }
.mb_xl { margin-bottom: $spacing-xl; }

// 外边距 - 左
.ml_xs { margin-left: $spacing-xs; }
.ml_sm { margin-left: $spacing-sm; }
.ml_md { margin-left: $spacing-md; }
.ml_lg { margin-left: $spacing-lg; }
.ml_xl { margin-left: $spacing-xl; }

// 外边距 - 右
.mr_xs { margin-right: $spacing-xs; }
.mr_sm { margin-right: $spacing-sm; }
.mr_md { margin-right: $spacing-md; }
.mr_lg { margin-right: $spacing-lg; }
.mr_xl { margin-right: $spacing-xl; }

// 外边距 - 水平
.mx_xs { margin-left: $spacing-xs; margin-right: $spacing-xs; }
.mx_sm { margin-left: $spacing-sm; margin-right: $spacing-sm; }
.mx_md { margin-left: $spacing-md; margin-right: $spacing-md; }
.mx_lg { margin-left: $spacing-lg; margin-right: $spacing-lg; }
.mx_xl { margin-left: $spacing-xl; margin-right: $spacing-xl; }

// 外边距 - 垂直
.my_xs { margin-top: $spacing-xs; margin-bottom: $spacing-xs; }
.my_sm { margin-top: $spacing-sm; margin-bottom: $spacing-sm; }
.my_md { margin-top: $spacing-md; margin-bottom: $spacing-md; }
.my_lg { margin-top: $spacing-lg; margin-bottom: $spacing-lg; }
.my_xl { margin-top: $spacing-xl; margin-bottom: $spacing-xl; }

// 内边距
.p_xs { padding: $spacing-xs; }
.p_sm { padding: $spacing-sm; }
.p_md { padding: $spacing-md; }
.p_lg { padding: $spacing-lg; }
.p_xl { padding: $spacing-xl; }

// 内边距 - 上
.pt_xs { padding-top: $spacing-xs; }
.pt_sm { padding-top: $spacing-sm; }
.pt_md { padding-top: $spacing-md; }
.pt_lg { padding-top: $spacing-lg; }
.pt_xl { padding-top: $spacing-xl; }

// 内边距 - 下
.pb_xs { padding-bottom: $spacing-xs; }
.pb_sm { padding-bottom: $spacing-sm; }
.pb_md { padding-bottom: $spacing-md; }
.pb_lg { padding-bottom: $spacing-lg; }
.pb_xl { padding-bottom: $spacing-xl; }

// 内边距 - 左
.pl_xs { padding-left: $spacing-xs; }
.pl_sm { padding-left: $spacing-sm; }
.pl_md { padding-left: $spacing-md; }
.pl_lg { padding-left: $spacing-lg; }
.pl_xl { padding-left: $spacing-xl; }

// 内边距 - 右
.pr_xs { padding-right: $spacing-xs; }
.pr_sm { padding-right: $spacing-sm; }
.pr_md { padding-right: $spacing-md; }
.pr_lg { padding-right: $spacing-lg; }
.pr_xl { padding-right: $spacing-xl; }

// 内边距 - 水平
.px_xs { padding-left: $spacing-xs; padding-right: $spacing-xs; }
.px_sm { padding-left: $spacing-sm; padding-right: $spacing-sm; }
.px_md { padding-left: $spacing-md; padding-right: $spacing-md; }
.px_lg { padding-left: $spacing-lg; padding-right: $spacing-lg; }
.px_xl { padding-left: $spacing-xl; padding-right: $spacing-xl; }

// 内边距 - 垂直
.py_xs { padding-top: $spacing-xs; padding-bottom: $spacing-xs; }
.py_sm { padding-top: $spacing-sm; padding-bottom: $spacing-sm; }
.py_md { padding-top: $spacing-md; padding-bottom: $spacing-md; }
.py_lg { padding-top: $spacing-lg; padding-bottom: $spacing-lg; }
.py_xl { padding-top: $spacing-xl; padding-bottom: $spacing-xl; }

// 边框
.border {
  border: 1px solid $border-color;
}

.border_top {
  border-top: 1px solid $border-color;
}

.border_bottom {
  border-bottom: 1px solid $border-color;
}

.border_left {
  border-left: 1px solid $border-color;
}

.border_right {
  border-right: 1px solid $border-color;
}

// 圆角
.radius_sm {
  border-radius: $border-radius-sm;
}

.radius_md {
  border-radius: $border-radius-md;
}

.radius_lg {
  border-radius: $border-radius-lg;
}

.radius_circle {
  border-radius: 50%;
}

// 阴影
.shadow_sm {
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.shadow_md {
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
}

.shadow_lg {
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1);
}

// 背景色
.bg_white {
  background-color: #ffffff;
}

.bg_primary {
  background-color: $primary-color;
}

.bg_success {
  background-color: $success-color;
}

.bg_warning {
  background-color: $warning-color;
}

.bg_error {
  background-color: $error-color;
}
</style>