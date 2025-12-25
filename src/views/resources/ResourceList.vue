<template>
  <div class="resource-list">
    <!-- 页面头部 - 现代化设计 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="title">学习资源库</h1>
        <p class="subtitle">发现和分享优质学习资源</p>
        <div class="header-decoration">
          <div class="decoration-circle circle-1"></div>
          <div class="decoration-circle circle-2"></div>
          <div class="decoration-circle circle-3"></div>
        </div>
      </div>
    </div>
    
    <!-- 搜索筛选区域 - 卡片式设计 -->
    <div class="search-container">
      <el-card class="search-card" shadow="never">
        <div class="search-content">
          <el-row :gutter="20" align="middle">
            <el-col :xs="24" :sm="8" :md="6">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索资源名称或描述..."
                prefix-icon="Search"
                clearable
                size="large"
                @keyup.enter="handleSearch"
                class="search-input"
              />
            </el-col>
            <el-col :xs="24" :sm="8" :md="6">
              <el-select 
                v-model="selectedCategory" 
                placeholder="选择分类" 
                clearable
                size="large"
                @change="handleSearch"
                class="category-select"
              >
                <el-option
                  v-for="category in categories"
                  :key="category.id"
                  :label="category.name"
                  :value="category.id"
                />
              </el-select>
            </el-col>
            <el-col :xs="24" :sm="8" :md="12">
              <div class="action-buttons">
                <el-button 
                  type="primary" 
                  size="large" 
                  @click="handleSearch"
                  class="search-btn"
                >
                  <el-icon><Search /></el-icon>
                  搜索资源
                </el-button>
                <el-button 
                  size="large" 
                  @click="handleReset"
                  class="reset-btn"
                >
                  <el-icon><Refresh /></el-icon>
                  重置
                </el-button>
                <el-button 
                  type="primary" 
                  size="large" 
                  @click="goToUpload" 
                  v-if="canUpload"
                  class="upload-btn"
                >
                  <el-icon><Upload /></el-icon>
                  上传资源
                </el-button>
              </div>
            </el-col>
          </el-row>
        </div>
      </el-card>
    </div>

    <!-- 资源网格区域 -->
    <div class="resource-container">
      <div class="resource-header">
        <h2 class="resource-count">
          <span class="count-number">{{ total }}</span> 个学习资源
        </h2>
        <div class="view-controls">
          <el-button-group>
            <el-button size="small" :type="viewMode === 'grid' ? 'primary' : ''" @click="viewMode = 'grid'">
              <el-icon><Grid /></el-icon>
            </el-button>
            <el-button size="small" :type="viewMode === 'list' ? 'primary' : ''" @click="viewMode = 'list'">
              <el-icon><List /></el-icon>
            </el-button>
          </el-button-group>
        </div>
      </div>

      <!-- 网格视图 -->
      <div v-if="viewMode === 'grid'" class="resource-grid">
        <el-row :gutter="24">
          <el-col 
            v-for="resource in resources" 
            :key="resource.id" 
            :xs="24" :sm="12" :md="8" :lg="6"
          >
            <el-card 
              class="resource-card" 
              shadow="hover"
              :body-style="{ padding: '0' }"
            >
              <div class="card-content">
                <div class="resource-thumbnail">
                  <div class="thumbnail-bg"></div>
                  <el-icon class="file-icon"><Document /></el-icon>
                  <div class="file-type">PDF</div>
                </div>
                <div class="resource-info">
                  <h3 class="resource-title">{{ resource.title }}</h3>
                  <p class="resource-description">{{ resource.description || '暂无描述' }}</p>
                  <div class="resource-meta">
                    <div class="meta-item">
                      <el-icon><FolderOpened /></el-icon>
                      <span>{{ resource.category || '未分类' }}</span>
                    </div>
                    <div class="meta-item">
                      <el-icon><DataLine /></el-icon>
                      <span>{{ formatFileSize(resource.size) }}</span>
                    </div>
                  </div>
                  <div class="resource-footer">
                    <div class="uploader-info">
                      <el-avatar :size="24" :src="resource.avatar" class="uploader-avatar">
                        {{ resource.uploader?.charAt(0) || 'U' }}
                      </el-avatar>
                      <span class="uploader-name">{{ resource.uploader || '匿名用户' }}</span>
                    </div>
                    <el-button 
                      type="primary" 
                      size="small" 
                      @click="viewResource(resource.id)"
                      class="view-btn"
                    >
                      查看详情
                    </el-button>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 列表视图 -->
      <div v-else class="resource-list-view">
        <el-card shadow="never">
          <el-table :data="resources" style="width: 100%">
            <el-table-column label="资源名称" min-width="200">
              <template #default="{ row }">
                <div class="resource-name-cell">
                  <el-icon class="file-icon-small"><Document /></el-icon>
                  <span class="resource-name">{{ row.title }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="category" label="分类" width="120" />
            <el-table-column label="大小" width="100">
              <template #default="{ row }">
                {{ formatFileSize(row.size || 0) }}
              </template>
            </el-table-column>
            <el-table-column prop="uploader" label="上传者" width="120" />
            <el-table-column label="操作" width="100">
              <template #default="{ row }">
                <el-button type="primary" link @click="viewResource(row.id)">
                  查看
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>

    <!-- 分页控件 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[12, 24, 36, 48]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="custom-pagination"
      />
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="skeleton-grid">
        <el-skeleton v-for="i in 8" :key="i" class="skeleton-card" animated />
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="!loading && resources.length === 0" class="empty-container">
      <el-empty description="暂无学习资源">
        <el-button type="primary" @click="handleReset" v-if="searchKeyword || selectedCategory">
          显示所有资源
        </el-button>
      </el-empty>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useResourcesStore } from '@/stores/resources'
import { 
  Search, 
  Upload, 
  Document, 
  Refresh, 
  Grid, 
  List, 
  FolderOpened, 
  DataLine 
} from '@element-plus/icons-vue'

const router = useRouter()
const authStore = useAuthStore()
const resourcesStore = useResourcesStore()

const searchKeyword = ref('')
const selectedCategory = ref('')
const currentPage = ref(1)
const pageSize = ref(12)
const loading = ref(false)
const viewMode = ref('grid') // grid or list

const resources = computed(() => resourcesStore.resources)
const categories = computed(() => resourcesStore.categories)
const total = computed(() => resourcesStore.pagination.total)

const canUpload = computed(() => {
  return authStore.userRole === 'teacher' || authStore.userRole === 'admin'
})

const handleSearch = () => {
  currentPage.value = 1
  loadResources()
}

const handleReset = () => {
  searchKeyword.value = ''
  selectedCategory.value = ''
  currentPage.value = 1
  loadResources()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadResources()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadResources()
}

const goToUpload = () => {
  router.push('/resources/upload')
}

const viewResource = (id) => {
  router.push(`/resources/${id}`)
}

// 修复文件大小格式化函数
const formatFileSize = (bytes) => {
  // 确保处理各种可能的数据格式
  const size = Number(bytes) || 0
  if (size === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(size) / Math.log(k))
  return parseFloat((size / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const loadResources = async () => {
  loading.value = true
  try {
    const params = {}
    if (searchKeyword.value.trim()) {
      params.search = searchKeyword.value.trim()
    }
    if (selectedCategory.value) {
      params.category = selectedCategory.value
    }
    await resourcesStore.fetchResources(params)
  } catch (error) {
    console.error('加载资源失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await resourcesStore.fetchCategories()
  await loadResources()
})
</script>

<style scoped>
.resource-list {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
  padding: 0;
}

/* 页面头部样式 */
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 60px 0;
  position: relative;
  overflow: hidden;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  text-align: center;
  position: relative;
  z-index: 2;
}

.title {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1rem;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.subtitle {
  font-size: 1.2rem;
  opacity: 0.9;
  margin: 0;
}

.header-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.decoration-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.circle-1 {
  width: 100px;
  height: 100px;
  top: 20%;
  left: 10%;
  animation: float 6s ease-in-out infinite;
}

.circle-2 {
  width: 150px;
  height: 150px;
  top: 60%;
  right: 15%;
  animation: float 8s ease-in-out infinite 2s;
}

.circle-3 {
  width: 80px;
  height: 80px;
  bottom: 20%;
  left: 20%;
  animation: float 7s ease-in-out infinite 1s;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}

/* 搜索区域样式 */
.search-container {
  max-width: 1200px;
  margin: -40px auto 0;
  padding: 0 20px;
  position: relative;
  z-index: 10;
}

.search-card {
  border: none;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.search-content {
  padding: 30px;
}

.search-input :deep(.el-input__wrapper) {
  border-radius: 12px;
  border: 2px solid #e4e7ed;
  transition: all 0.3s ease;
}

.search-input :deep(.el-input__wrapper:hover),
.search-input :deep(.el-input__wrapper.is-focus) {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.category-select :deep(.el-select__wrapper) {
  border-radius: 12px;
  border: 2px solid #e4e7ed;
  transition: all 0.3s ease;
}

.category-select :deep(.el-select__wrapper:hover),
.category-select :deep(.el-select__wrapper.is-focus) {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.search-btn, .upload-btn {
  border-radius: 12px;
  padding: 12px 24px;
  font-weight: 600;
}

.reset-btn {
  border-radius: 12px;
  padding: 12px 24px;
}

/* 资源容器样式 */
.resource-container {
  max-width: 1200px;
  margin: 40px auto;
  padding: 0 20px;
}

.resource-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.resource-count {
  font-size: 1.5rem;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.count-number {
  color: #409eff;
  font-size: 2rem;
}

.view-controls {
  display: flex;
  gap: 8px;
}

/* 资源网格样式 */
.resource-grid {
  margin-bottom: 40px;
}

.resource-card {
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  border: 1px solid #f0f0f0;
  margin-bottom: 24px;
}

.resource-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.card-content {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.resource-thumbnail {
  height: 140px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.thumbnail-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.1);
}

.file-icon {
  font-size: 48px;
  color: white;
  z-index: 2;
}

.file-type {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  backdrop-filter: blur(10px);
}

.resource-info {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.resource-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.resource-description {
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
  margin-bottom: 16px;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.resource-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #909399;
}

.meta-item .el-icon {
  font-size: 14px;
}

.resource-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.uploader-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.uploader-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.uploader-name {
  font-size: 12px;
  color: #909399;
}

.view-btn {
  border-radius: 8px;
  font-weight: 500;
}

/* 列表视图样式 */
.resource-list-view {
  margin-bottom: 40px;
}

.resource-name-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-icon-small {
  color: #409eff;
  font-size: 18px;
}

.resource-name {
  font-weight: 500;
}

/* 分页样式 */
.pagination-container {
  display: flex;
  justify-content: center;
  margin: 40px 0;
}

.custom-pagination {
  background: white;
  padding: 16px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

/* 加载状态样式 */
.loading-container {
  margin: 40px 0;
}

.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

.skeleton-card {
  height: 320px;
  border-radius: 16px;
}

/* 空状态样式 */
.empty-container {
  margin: 60px 0;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    padding: 40px 0;
  }
  
  .title {
    font-size: 2rem;
  }
  
  .search-container {
    margin-top: -20px;
  }
  
  .search-content {
    padding: 20px;
  }
  
  .action-buttons {
    justify-content: stretch;
  }
  
  .action-buttons .el-button {
    flex: 1;
  }
  
  .resource-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .view-controls {
    justify-content: center;
  }
  
  .skeleton-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .resource-list {
    padding: 0 10px;
  }
  
  .search-container,
  .resource-container {
    padding: 0 10px;
  }
}
</style>