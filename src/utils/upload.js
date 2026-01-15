/**
 * @Description: 图片上传工具函数
 * @Author: Wish.WUJUNLONG
 * @Date: 2025-01-15
 */

/**
 * 上传单张图片
 * @param {Object} options - 配置选项
 * @param {boolean} options.compress - 是否压缩，默认 true
 * @param {number} options.quality - 压缩质量 0-1，默认 0.8
 * @param {number} options.maxSize - 最大尺寸（MB），默认 10
 * @param {Function} options.onProgress - 进度回调
 * @returns {Promise<string>} 返回图片地址
 */
export async function uploadImage(options = {}) {
  const {
    compress = true,
    quality = 0.8,
    maxSize = 10,
    onProgress
  } = options
  
  try {
    // 选择图片
    const res = await chooseImage({
      count: 1,
      compress,
      quality
    })
    
    const filePath = res.tempFilePaths[0]
    
    // 检查文件大小
    const fileInfo = await getFileInfo(filePath)
    if (fileInfo.size > maxSize * 1024 * 1024) {
      throw new Error(`图片大小不能超过${maxSize}MB`)
    }
    
    // 上传
    const url = await uploadFile(filePath, onProgress)
    return url
  } catch (error) {
    console.error('上传图片失败', error)
    throw error
  }
}

/**
 * 上传多张图片
 * @param {Object} options - 配置选项
 * @param {number} options.maxCount - 最多选择几张，默认 9
 * @param {boolean} options.compress - 是否压缩，默认 true
 * @param {number} options.quality - 压缩质量 0-1，默认 0.8
 * @param {number} options.maxSize - 单张最大尺寸（MB），默认 10
 * @param {Function} options.onProgress - 进度回调 (index, percent)
 * @returns {Promise<string[]>} 返回图片地址数组
 */
export async function uploadImages(options = {}) {
  const {
    maxCount = 9,
    compress = true,
    quality = 0.8,
    maxSize = 10,
    onProgress
  } = options
  
  try {
    // 选择图片
    const res = await chooseImage({
      count: maxCount,
      compress,
      quality
    })
    
    // 检查文件大小
    for (let filePath of res.tempFilePaths) {
      const fileInfo = await getFileInfo(filePath)
      if (fileInfo.size > maxSize * 1024 * 1024) {
        throw new Error(`图片大小不能超过${maxSize}MB`)
      }
    }
    
    // 上传所有图片
    const urls = []
    for (let i = 0; i < res.tempFilePaths.length; i++) {
      const url = await uploadFile(
        res.tempFilePaths[i],
        (percent) => onProgress && onProgress(i, percent)
      )
      urls.push(url)
    }
    
    return urls
  } catch (error) {
    console.error('上传图片失败', error)
    throw error
  }
}

/**
 * 压缩图片
 * @param {string} filePath - 图片路径
 * @param {number} quality - 压缩质量 0-1
 * @returns {Promise<string>} 返回压缩后的图片路径
 */
export function compressImage(filePath, quality = 0.8) {
  return new Promise((resolve, reject) => {
    uni.compressImage({
      src: filePath,
      quality: quality * 100,
      success: (res) => resolve(res.tempFilePath),
      fail: reject
    })
  })
}

// 选择图片
function chooseImage({ count, compress, quality }) {
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count,
      sizeType: compress ? ['compressed'] : ['original'],
      sourceType: ['album', 'camera'],
      success: resolve,
      fail: reject
    })
  })
}

// 获取文件信息
function getFileInfo(filePath) {
  return new Promise((resolve, reject) => {
    uni.getFileInfo({
      filePath,
      success: resolve,
      fail: reject
    })
  })
}

// 上传文件到服务器
function uploadFile(filePath, onProgress) {
  return new Promise((resolve, reject) => {
    // 获取 token（需要从 store 获取，这里先用占位）
    let token = ''
    try {
      const authData = uni.getStorageSync('auth')
      if (authData) {
        token = JSON.parse(authData).token
      }
    } catch (e) {
      console.error('获取 token 失败', e)
    }
    
    const uploadTask = uni.uploadFile({
      url: process.env.VUE_APP_API_BASE_URL + '/upload/image',
      filePath: filePath,
      name: 'file',
      header: {
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: (res) => {
        if (res.statusCode === 200) {
          try {
            const data = JSON.parse(res.data)
            resolve(data.url)
          } catch (e) {
            reject(new Error('解析响应失败'))
          }
        } else {
          reject(new Error('上传失败'))
        }
      },
      fail: reject
    })
    
    // 监听上传进度
    if (onProgress) {
      uploadTask.onProgressUpdate((res) => {
        onProgress(res.progress)
      })
    }
  })
}
