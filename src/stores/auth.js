import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiService } from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || null)
  const isLoading = ref(false)
  
  // 计算属性
  const isAuthenticated = computed(() => !!token.value)
  const userRole = computed(() => user.value?.role || null)
  const userName = computed(() => user.value?.username || user.value?.name || '用户')
  const userInfo = computed(() => user.value)
  
  // 方法
  const login = async (credentials) => {
    isLoading.value = true
    try {
      // 模拟登录请求 - 开发环境使用演示数据
      if (import.meta.env.DEV) {
        // 演示用户数据
        const demoUsers = {
          'student01': { id: 1, username: 'student01', name: '张三', role: 'student', email: 'student01@example.com', avatar: '' },
          'teacher01': { id: 2, username: 'teacher01', name: '李老师', role: 'teacher', email: 'teacher01@example.com', avatar: '' },
          'admin01': { id: 3, username: 'admin01', name: '管理员', role: 'admin', email: 'admin01@example.com', avatar: '' }
        }
        
        const userData = demoUsers[credentials.username]
        if (userData && credentials.password === '123456') {
          const mockToken = `demo_token_${Date.now()}`
          token.value = mockToken
          user.value = userData
          localStorage.setItem('token', mockToken)
          localStorage.setItem('user', JSON.stringify(userData))
          
          return { success: true, user: userData }
        } else {
          throw new Error('用户名或密码错误')
        }
      } else {
        // 生产环境使用真实API
        const response = await apiService.post('/auth/login', credentials)
        if (response.success) {
          token.value = response.data.token
          user.value = response.data.user
          localStorage.setItem('token', response.data.token)
          localStorage.setItem('user', JSON.stringify(response.data.user))
          
          return { success: true, user: response.data.user }
        } else {
          throw new Error(response.error || '登录失败')
        }
      }
    } catch (error) {
      console.error('登录失败:', error)
      return { success: false, error: error.message }
    } finally {
      isLoading.value = false
    }
  }
  
  const register = async (userData) => {
    isLoading.value = true
    try {
      // 模拟注册请求
      if (import.meta.env.DEV) {
        // 开发环境也使用真实API进行测试
        const response = await apiService.auth.register(userData)
        if (response.success) {
          return { success: true, message: '注册成功，请登录' }
        } else {
          throw new Error(response.error || '注册失败')
        }
      } else {
        // 生产环境使用真实API
        const response = await apiService.auth.register(userData)
        if (response.success) {
          return { success: true, message: '注册成功，请登录' }
        } else {
          throw new Error(response.error || '注册失败')
        }
      }
    } catch (error) {
      console.error('注册失败:', error)
      return { success: false, error: error.message }
    } finally {
      isLoading.value = false
    }
  }
  
  const logout = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    
    // 清除所有状态存储
    const stores = ['auth', 'resources', 'questions']
    stores.forEach(storeName => {
      const store = useAuthStore()
      store.$reset()
    })
  }
  
  const checkAuthStatus = () => {
    const storedToken = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    
    if (storedToken && storedUser) {
      token.value = storedToken
      user.value = JSON.parse(storedUser)
    }
  }
  
  const hasPermission = (permissions) => {
    if (!user.value || !permissions) return false
    if (Array.isArray(permissions)) {
      return permissions.includes(user.value.role)
    }
    return user.value.role === permissions
  }
  
  const updateProfile = async (profileData) => {
    try {
      if (import.meta.env.DEV) {
        // 开发环境模拟更新
        user.value = { ...user.value, ...profileData }
        localStorage.setItem('user', JSON.stringify(user.value))
        return { success: true, message: '个人信息更新成功' }
      } else {
        const response = await apiService.put('/auth/profile', profileData)
        if (response.success) {
          user.value = { ...user.value, ...response.data }
          localStorage.setItem('user', JSON.stringify(user.value))
          return { success: true, message: '个人信息更新成功' }
        } else {
          throw new Error(response.error || '更新失败')
        }
      }
    } catch (error) {
      console.error('更新个人信息失败:', error)
      return { success: false, error: error.message }
    }
  }
  
  const changePassword = async (passwordData) => {
    try {
      if (import.meta.env.DEV) {
        // 开发环境模拟密码修改
        await new Promise(resolve => setTimeout(resolve, 1000))
        return { success: true, message: '密码修改成功' }
      } else {
        const response = await apiService.put('/auth/password', passwordData)
        if (response.success) {
          return { success: true, message: '密码修改成功' }
        } else {
          throw new Error(response.error || '密码修改失败')
        }
      }
    } catch (error) {
      console.error('密码修改失败:', error)
      return { success: false, error: error.message }
    }
  }
  
  // 初始化时检查认证状态
  checkAuthStatus()
  
  return {
    // 状态
    user,
    token,
    isLoading,
    
    // 计算属性
    isAuthenticated,
    userRole,
    userName,
    userInfo,
    
    // 方法
    login,
    register,
    logout,
    checkAuthStatus,
    hasPermission,
    updateProfile,
    changePassword
  }
})