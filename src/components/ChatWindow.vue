<template>
  <el-container class="chat-container">
    <el-header class="chat-header-mobile">
      <el-button @click="emit('toggle-aside')" :icon="Menu" circle text />
      <span class="chat-title">{{ conversationTitle }}</span>
      <div style="width: 40px;"></div> </el-header>

    <el-main class="chat-main" ref="chatMainRef">
      <div v-for="msg in activeMessages" :key="msg.id" class="message-bubble-wrapper"
        :class="msg.role === 'user' ? 'user' : 'assistant'">
        <div class="message-bubble">
          <div v-if="msg.html" v-html="msg.html"></div>
          <div v-else class="message-raw">{{ msg.content }}</div>
        </div>
      </div>
      <div v-if="streamingResponse" class="message-bubble-wrapper assistant">
        <div class="message-bubble">
          <div v-html="renderMarkdown(streamingResponse + ' ...')"></div>
        </div>
      </div>
    </el-main>

    <el-footer class="chat-footer">
      <el-input v-model="userPrompt" placeholder="在此输入您的问题 (Shift+Enter 换行)" :rows="3" type="textarea" resize="none"
        :disabled="loading" @keydown.enter="handleEnterKey">
        <template #append>
          <el-button type="primary" @click="sendUserMessage" :loading="loading" style="height: 100%;">
            {{ loading ? '模型思考中...' : '发送' }}
          </el-button>
        </template>
      </el-input>
    </el-footer>
  </el-container>
</template>

<script setup lang="ts">
import { ref, nextTick, onActivated, onDeactivated, defineProps, defineEmits } from 'vue'
import { ElMessage } from 'element-plus'
import { Menu } from '@element-plus/icons-vue'
import { Marked, type Tokens } from 'marked';
import 'highlight.js/styles/atom-one-dark.css';
import hljs from 'highlight.js';
import { bus } from '../event-bus'; // 导入 Event Bus

// --- 类型定义 ---
interface Message {
  id?: number;
  conversation_id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  html?: string;
}
type ChatMessage = Message & { id: number; html: string };

interface WorkerResponsePayload {
  id: number;
  parsed: string;
}

// --- Props 和 Emits ---
const props = defineProps<{
  conversationId: number;
  conversationTitle: string;
  ws: WebSocket; // 需要 ws 来发送消息
}>();

const emit = defineEmits(['toggle-aside']);

// --- 状态定义 (全部从 MainPage 移过来) ---
const activeMessages = ref<ChatMessage[]>([]);
const userPrompt = ref('');
const loading = ref(false);
const streamingResponse = ref('');
const chatMainRef = ref<{ wrapRef?: HTMLElement } | null>(null);
const hasLoaded = ref(false); // 【新】用于 keep-alive，防止重复加载

// --- Markdown 渲染器 ---
const marked = new Marked();
const renderer = new marked.Renderer();
renderer.code = ({ text, lang }: Tokens.Code) => {
  const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
  const { value } = hljs.highlight(text, { language });
  return `<pre><code class="hljs language-${language}">${value}</code></pre>`;
};
marked.use({ renderer });
marked.setOptions({ gfm: true, breaks: true });
const renderMarkdown = (text: string) => marked.parse(text) as string;

// --- Web Worker ---
const markdownWorker = typeof Worker !== 'undefined'
  ? new Worker(new URL('../markdown.worker.ts', import.meta.url), { type: 'module' })
  : null;

let tempMessageId = -1;
const generateTempMessageId = () => tempMessageId--;

const prepareChatMessage = (message: Message): ChatMessage => ({
  ...message,
  id: message.id ?? generateTempMessageId(),
  html: message.role === 'user' ? message.content : '<i>正在解析 Markdown...</i>',
});

const queueMarkdownRender = (message: ChatMessage) => {
  if (message.role !== 'assistant') return;
  if (markdownWorker) {
    markdownWorker.postMessage({ id: message.id, raw: message.content });
  } else {
    message.html = renderMarkdown(message.content);
  }
};

if (markdownWorker) {
  markdownWorker.onmessage = (e: MessageEvent<WorkerResponsePayload>) => {
    const { id, parsed } = e.data;
    const target = activeMessages.value.find(m => m.id === id);
    if (target) {
      target.html = parsed;
    }
  };
}

// --- 核心消息处理 ---
const handleAllMessages = (data: any) => {
  // 确保这个消息是给 *我这个* 会话的
  if (data.length > 0 && data[0].conversation_id !== props.conversationId) {
    return;
  }
  
  const serverMessages = data as Message[];
  const normalizedMessages = serverMessages.map(message => prepareChatMessage(message));
  activeMessages.value = normalizedMessages;
  normalizedMessages.forEach(queueMarkdownRender);
  scrollToBottom();
};

const handlePrint = (data: any) => {
  const content = data.content as string;
  
  // 检查这个 print 消息是否属于当前会话
  // (后端 print 消息目前不包含 conversation_id, 这是一个逻辑盲点)
  // (我们暂时假设 print 总是发给 active 窗口)
  
  if (content.includes('[系统] 模型响应结束') || content.includes('[系统错误]')) {
    loading.value = false;
    if (streamingResponse.value) {
      const assistantMessage: ChatMessage = {
        id: generateTempMessageId(),
        conversation_id: props.conversationId,
        role: 'assistant',
        content: streamingResponse.value,
        created_at: new Date().toISOString(),
        html: renderMarkdown(streamingResponse.value),
      };
      activeMessages.value.push(assistantMessage);
    }
    streamingResponse.value = '';
  } else if (content.includes('[系统]')) {
    // 忽略
  } else {
    streamingResponse.value += content;
  }
  scrollToBottom();
};

// --- keep-alive 生命周期钩子 ---
onActivated(() => {
  // 当组件被激活时 (切换回来时)
  console.log(`ChatWindow ${props.conversationId} activated`);
  // 1. 订阅 Event Bus
  bus.on('all_messages', handleAllMessages);
  bus.on('print', handlePrint);

  // 2. 如果是第一次加载，就去请求数据
  if (!hasLoaded.value) {
    props.ws.send(JSON.stringify({
      type: 'load_messages',
      params: { conversation_id: props.conversationId }
    }));
    hasLoaded.value = true;
  }
  scrollToBottom();
});

onDeactivated(() => {
  // 当组件被缓存时 (切换走时)
  console.log(`ChatWindow ${props.conversationId} deactivated`);
  // 1. 取消订阅，防止在后台处理消息
  bus.off('all_messages', handleAllMessages);
  bus.off('print', handlePrint);
});

// --- 交互函数 ---
const sendUserMessage = () => {
  if (!userPrompt.value.trim()) return;
  if (loading.value) return;

  const prompt = userPrompt.value;
  const userMessage = prepareChatMessage({
    conversation_id: props.conversationId,
    role: 'user',
    content: prompt,
    created_at: new Date().toISOString(),
  });
  activeMessages.value.push(userMessage);

  props.ws.send(JSON.stringify({
    type: 'send_message',
    params: {
      conversation_id: props.conversationId,
      prompt: prompt
    }
  }));
  userPrompt.value = '';
  loading.value = true;
  scrollToBottom();
};

const handleEnterKey = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendUserMessage();
  }
};

const scrollToBottom = () => {
  nextTick(() => {
    const wrap = chatMainRef.value?.wrapRef;
    if (wrap) {
      wrap.scrollTo({ top: wrap.scrollHeight });
    }
  });
};
</script>

<style scoped>
/* 复制 MainPage.vue 中所有 "右侧聊天窗口" 相关的 CSS */
/* --- 右侧聊天窗口 --- */
.chat-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  overflow: hidden;
}
.chat-main {
  flex-grow: 1;
  background-color: #f4f6f8;
  padding: 20px;
  overflow-y: auto;
}
.chat-footer {
  height: auto;
  padding: 15px;
  background-color: #fff;
  border-top: 1px solid #e0e0e0;
}

/* --- 聊天气泡样式 --- */
.message-bubble-wrapper {
  display: flex;
  margin-bottom: 15px;
  width: 100%;
}
.message-bubble {
  max-width: 80%;
  padding: 12px 18px;
  border-radius: 18px;
  font-size: 15px;
  line-height: 1.6;
  word-wrap: break-word;
}
.message-raw {
  white-space: pre-wrap;
  color: inherit;
}
.message-bubble-wrapper.assistant {
  justify-content: flex-start;
}
.message-bubble-wrapper.assistant .message-bubble {
  background-color: #ffffff;
  color: #303133;
  border: 1px solid #e0e0e0;
  border-top-left-radius: 4px;
}
.message-bubble-wrapper.user {
  justify-content: flex-end;
}
.message-bubble-wrapper.user .message-bubble {
  background-color: #409EFF;
  color: #ffffff;
  border-top-right-radius: 4px;
}

/* --- Markdown 渲染样式 --- */
:deep(.message-bubble pre) {
  background-color: #282c34 !important;
  color: #abb2bf;
  padding: 15px;
  border-radius: 8px;
  overflow-x: auto;
  font-size: 14px;
}
:deep(.message-bubble code) {
  font-family: 'Courier New', Courier, monospace;
}
:deep(.message-bubble p) {
  margin: 0 0 10px 0;
}
:deep(.message-bubble p:last-child) {
  margin-bottom: 0;
}
:deep(.message-bubble ul),
:deep(.message-bubble ol) {
  padding-left: 20px;
}

/* --- 响应式 CSS (手机顶栏) --- */
.chat-header-mobile {
  display: none;
}
@media (max-width: 768px) {
  .chat-header-mobile {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: #fff;
    border-bottom: 1px solid #e0e0e0;
    height: 50px;
    padding: 0 10px;
    flex-shrink: 0;
  }
  .chat-title {
    font-size: 16px;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>