<template>
  <el-container class="main-container">
    <el-aside :width="isAsideCollapsed ? '64px' : '280px'" 
             class="aside-container" 
             :class="{ 'aside-hidden': !isAsideVisible, 'is-collapsed': isAsideCollapsed }">
      
      <div class="aside-header">
        <el-button 
          :icon="isAsideCollapsed ? Expand : Fold" 
          @click="toggleCollapse" 
          text 
          circle 
          class="collapse-btn"
        />
        <h2 v-if="!isAsideCollapsed" style="margin: 0; color: #fff;">我的聊天</h2>
        <el-button type="primary" :icon="Plus" circle @click="createNewChat" class="add-chat-btn" />
      </div>

      <el-scrollbar class="conversation-list">
        <div v-if="conversationList.length === 0" class="empty-conv-list">
          {{ isAsideCollapsed ? '+' : "点击 '+' 开始" }}
        </div>
        <div v-for="conv in conversationList" :key="conv.id" class="conversation-item"
          :class="{ active: conv.id === activeConversationId }" @click="selectConversation(conv.id)">
          
          <el-icon v-if="isAsideCollapsed" :size="20"><ChatDotRound /></el-icon>
          <div v-if="!isAsideCollapsed" class="conv-details">
            <span class="conv-title">{{ conv.title }}</span>
            <span class="conv-date">{{ formatTimestamp(conv.created_at) }}</span>
          </div>
        </div>
      </el-scrollbar>
    </el-aside>

    <keep-alive>
      <ChatWindow
        v-if="activeConversationId"
        :key="activeConversationId" 
        :conversation-id="activeConversationId!"
        :conversation-title="activeConversationTitle"
        :ws="ws"
        @toggle-aside="toggleAside"
      />
    </keep-alive>

    <el-container v-if="!activeConversationId" class="chat-container empty-chat-window">
      <el-icon :size="60"><ChatDotRound /></el-icon>
      <span>请从左侧选择一个聊天，或新建一个</span>
    </el-container>

  </el-container>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, ChatDotRound, Fold, Expand } from '@element-plus/icons-vue' 
import { bus } from '../event-bus'; // 导入 Event Bus
import ChatWindow from './ChatWindow.vue'; // 【新】导入子组件

// --- 类型定义 ---
interface Conversation {
  id: number; // ID 在这里是必须的
  title: string;
  created_at: string;
}

// --- 状态 (只保留左侧列表和 WebSocket) ---
const conversationList = ref<Conversation[]>([]);
const activeConversationId = ref<number | null>(null);

// --- WebSocket 通信 (父组件统一管理) ---
let ws: WebSocket = new WebSocket('ws://localhost:8765');
ws.onopen = () => {
  ElMessage.success('已连接到后端 WebSocket');
  ws.send(JSON.stringify({ type: 'load_conversations', params: {} }));
  
  // 方案 D: 恢复上次会话
  const lastConvId = localStorage.getItem('active_conv_id');
  if (lastConvId) {
    activeConversationId.value = parseInt(lastConvId);
  }
};
ws.onmessage = (evt) => {
  const msg = JSON.parse(evt.data);
  if (msg.status !== 200) {
    ElMessage.error(`后端错误: ${msg.data}`);
    return;
  }
  
  // 【新】父组件只处理 'all_conversations' 和 'new_chat_created'
  // 其他消息通过 Event Bus 广播
  switch (msg.type) {
    case 'all_conversations':
      conversationList.value = msg.data;
      // 检查恢复的 ID 是否有效
      if (activeConversationId.value && !conversationList.value.some(c => c.id === activeConversationId.value)) {
        activeConversationId.value = null;
        localStorage.removeItem('active_conv_id');
      }
      break;
    case 'new_chat_created':
      conversationList.value.unshift(msg.data);
      selectConversation(msg.data.id);
      break;
    
    // 【新】将聊天消息广播给 Event Bus
    case 'all_messages':
      bus.emit('all_messages', msg.data);
      break;
    case 'print':
      bus.emit('print', msg.data);
      break;
  }
};
ws.onclose = () => ElMessage.warning('与后端的连接已断开');
ws.onerror = () => ElMessage.error('WebSocket 连接失败');

onBeforeUnmount(() => {
  ws.close();
});

// --- 前端交互函数 ---
const createNewChat = () => {
  ws.send(JSON.stringify({ type: 'create_new_chat', params: {} }));
};

const selectConversation = (id: number) => {
  activeConversationId.value = id;
  // 方案 D: 存入本地存储
  localStorage.setItem('active_conv_id', id.toString());
  // 手机端点击后自动收起菜单
  if (window.innerWidth < 768) {
    isAsideVisible.value = false;
  }
};

const formatTimestamp = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
};

// --- 方案 A：响应式 + 折叠 ---
const isAsideVisible = ref(true); // PC端默认显示
const toggleAside = () => {
  isAsideVisible.value = !isAsideVisible.value;
};
const isAsideCollapsed = ref(false);
const toggleCollapse = () => {
  isAsideCollapsed.value = !isAsideCollapsed.value;
};

// 【新】计算属性，传给子组件
const activeConversationTitle = computed(() => {
  if (!activeConversationId.value) return '';
  const conv = conversationList.value.find(c => c.id === activeConversationId.value);
  return conv ? conv.title : '加载中...';
});
</script>

<style scoped>
/* --- 全局布局 --- */
.main-container {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

/* --- 左侧边栏 --- */
.aside-container {
  background-color: #2c3e50;
  color: #ecf0f1;
  display: flex;
  flex-direction: column;
  height: 100vh;
  border-right: 1px solid #34495e;
  transition: width 0.3s ease, transform 0.3s ease;
  flex-shrink: 0; /* 【新】防止被压缩 */
}
.aside-header {
  padding: 10px 15px;
  display: flex;
  justify-content: flex-start; 
  align-items: center;
  flex-shrink: 0;
  border-bottom: 1px solid #34495e;
}
.aside-header h2 {
  font-size: 18px;
  margin: 0 10px;
  white-space: nowrap;
  overflow: hidden;
  min-width: 0; 
  margin-right: auto;
}
.collapse-btn {
  color: #ecf0f1;
  flex-shrink: 0;
}
.add-chat-btn {
  flex-shrink: 0;
}
.conversation-list {
  flex-grow: 1;
}
.empty-conv-list {
  text-align: center;
  color: #95a5a6;
  margin-top: 30px;
  font-size: 14px;
}
.conversation-item {
  padding: 15px 20px;
  cursor: pointer;
  border-bottom: 1px solid #34495e;
  transition: background-color 0.2s;
  display: flex;
  flex-direction: row;
  align-items: center;
}
.conversation-item:hover {
  background-color: #34495e;
}
.conversation-item.active {
  background-color: #409EFF;
  color: #fff;
}
.aside-container.is-collapsed .conversation-item {
  justify-content: center;
  padding: 15px 0;
}
.aside-container.is-collapsed .empty-conv-list {
  font-size: 20px;
}
.aside-container.is-collapsed .conv-details,
.aside-container.is-collapsed .aside-header h2 {
  display: none;
}
.aside-container.is-collapsed .aside-header {
  justify-content: center;
}
.conv-details {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.conv-title {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.conv-date {
  font-size: 12px;
  color: #95a5a6;
  margin-top: 5px;
}
.conversation-item.active .conv-date {
  color: #ecf0f1;
}

/* --- 右侧空白页 --- */
.empty-chat-window {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #aaa;
  background-color: #f4f6f8;
}

/* --- 响应式 CSS --- */
@media (max-width: 768px) {
  .collapse-btn {
    display: none;
  }
  .aside-container {
    width: 280px !important;
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    z-index: 1000;
    transform: none;
  }
  .aside-container.aside-hidden {
    transform: translateX(-100%);
  }
  .chat-container {
    width: 100%;
  }
  /* 【新】手机端也需要空白页 */
  .empty-chat-window {
    width: 100%;
  }
}
</style>