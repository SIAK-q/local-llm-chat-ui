// 文件路径: summer-front/src/markdown.worker.ts

import { Marked, type Tokens } from 'marked';
import hljs from 'highlight.js';

// --- 在 Worker 线程中配置 Marked ---
// (这和你在 MainPage.vue 里的配置一样)
const marked = new Marked();
const renderer = new marked.Renderer();
renderer.code = ({ text, lang }: Tokens.Code) => {
  const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
  const { value } = hljs.highlight(text, { language });
  return `<pre><code class="hljs language-${language}">${value}</code></pre>`;
};
marked.use({ renderer });
marked.setOptions({
  gfm: true,
  breaks: true,
});

// --- 监听来自主线程的消息 ---
self.onmessage = (e: MessageEvent<{ id: number; raw: string }>) => {
  const { id, raw } = e.data;

  try {
    // --- 在 Worker 线程中执行 CPU 密集型任务 ---
    const parsedHtml = marked.parse(raw) as string;
    
    // --- 将结果发回主线程 ---
    self.postMessage({ id: id, parsed: parsedHtml });

  } catch (error) {
    console.error('Worker parsing error:', error);
    // 即使失败也要发回，以便主线程知道
    self.postMessage({ id: id, parsed: `Error parsing Markdown: ${raw}` });
  }
};
