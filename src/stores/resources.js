import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiService } from '@/services/api'

export const useResourcesStore = defineStore('resources', () => {
  // 状态
  const resources = ref([])
  const currentResource = ref(null)
  const categories = ref([])
  const loading = ref(false)
  const pagination = ref({
    page: 1,
    pageSize: 10,
    total: 0
  })
  
  // 计算属性
  const totalPages = computed(() => Math.ceil(pagination.value.total / pagination.value.pageSize))
  
  // 方法 - 适配后端响应格式
  const fetchResources = async (params = {}) => {
    loading.value = true
    try {
      const result = await apiService.resources.list(params)
      if (result.success && result.data.code === 1) {
        // 适配后端数据结构 - 修复文件大小字段读取
        resources.value = result.data.data.map(item => ({
          id: item.id || Math.random().toString(36).substr(2, 9),
          title: item.title,
          description: item.description,
          category: item.category || '未分类',
          size: item.size || item.fileSize || 0,  // 支持多种可能的字段名
          uploader: item.uploader || '未知用户',
          uploaderId: item.uploader_id || 0,
          downloadCount: item.download_count || 0,
          createdAt: item.created_at || new Date().toISOString(),
          fileUrl: item.file_url,
          fileType: item.file_type
        }))
        
        pagination.value.total = resources.value.length
      } else {
        console.error('获取资源列表失败:', result.data.msg || result.error)
      }
    } catch (error) {
      console.error('获取资源列表失败:', error)
    } finally {
      loading.value = false
    }
  }
  
  const fetchResourceById = async (id) => {
    try {
      const result = await apiService.resources.get(id)
      if (result.success && result.data.code === 1) {
        const item = result.data.data
        currentResource.value = {
          id: item.id || id,
          title: item.title,
          description: item.description,
          category: item.category || '未分类',
          size: item.size || 0,
          uploader: item.uploader || '未知用户',
          uploaderId: item.uploader_id || 0,
          downloadCount: item.download_count || 0,
          createdAt: item.created_at || new Date().toISOString(),
          fileUrl: item.file_url,
          fileType: item.file_type
        }
      }
    } catch (error) {
      console.error('获取资源详情失败:', error)
    }
  }
  
  const uploadResource = async (resourceData) => {
    try {
      // 适配后端参数格式
      const backendData = {
        title: resourceData.title,
        description: resourceData.description,
        category: resourceData.category,
        file_url: resourceData.fileUrl,
        file_type: resourceData.fileType
        // 其他需要适配的字段...
      }
      
      const result = await apiService.resources.create(backendData)
      if (result.success && result.data.code === 1) {
        return { success: true, message: '资源上传成功' }
      } else {
        return { success: false, error: result.data.msg || result.error }
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
  
  const deleteResource = async (id) => {
    try {
      const result = await apiService.resources.delete(id)
      if (result.success && result.data.code === 1) {
        resources.value = resources.value.filter(r => r.id !== id)
        return { success: true, message: '删除成功' }
      } else {
        return { success: false, error: result.data.msg || result.error }
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
  
  const fetchCategories = async () => {
    try {
      // 如果没有分类接口，可以暂时返回空数组或默认分类
      categories.value = [
        { id: '1', name: 'Java' },
        { id: '2', name: '前端' },
        { id: '3', name: '数据库' },
        { id: '4', name: '其他' }
      ]
    } catch (error) {
      console.error('获取分类列表失败:', error)
    }
  }
  
  const searchResources = async (keyword) => {
    loading.value = true
    try {
      // 使用列表接口进行搜索，后端需要支持搜索功能
      const result = await apiService.resources.list({ search: keyword })
      if (result.success && result.data.code === 1) {
        resources.value = result.data.data.map(item => ({
          id: item.id || Math.random().toString(36).substr(2, 9),
          title: item.title,
          description: item.description,
          category: item.category || '未分类',
          size: item.size || 0,
          uploader: item.uploader || '未知用户',
          uploaderId: item.uploader_id || 0,
          downloadCount: item.download_count || 0,
          createdAt: item.created_at || new Date().toISOString(),
          fileUrl: item.file_url,
          fileType: item.file_type
        }))
      }
    } catch (error) {
      console.error('搜索资源失败:', error)
    } finally {
      loading.value = false
    }
  }
  
  return {
    resources,
    currentResource,
    categories,
    loading,
    pagination,
    totalPages,
    fetchResources,
    fetchResourceById,
    uploadResource,
    deleteResource,
    fetchCategories,
    searchResources
  }
})