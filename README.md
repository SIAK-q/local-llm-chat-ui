# Vue-Ollama-Chat Client (Frontend)

This is the frontend for the `Vue-Ollama-Chat` project, a full-stack local LLM chat application built with Vue 3 (Composition API), TypeScript, and Vite. It communicates with a Python WebSocket backend for real-time interaction with Ollama models.

The primary focus of this project is to demonstrate core web development competencies, particularly in performance optimization, responsive design, and state management within a modern frontend framework.

## Key Features

* **Responsive Layout**: Adapts seamlessly to different screen sizes (desktop wide/narrow, mobile) using CSS Media Queries and Flexbox, featuring manual and automatic sidebar collapse mechanisms.
* **Performance Optimization (Web Worker)**: Offloads Markdown parsing (`marked.js`) to a Web Worker to prevent UI blocking when rendering long historical messages, ensuring a smooth user experience.
* **Performance Optimization (Keep-Alive)**: Utilizes Vue's `<keep-alive>` component to cache `ChatWindow` instances, eliminating redundant WebSocket requests (`load_messages`) and Worker computations when switching between previously viewed conversations. Component state (like scroll position) is preserved for instant switching.
* **Client-Side Persistence**: Employs `localStorage` to remember the last active conversation, restoring user context upon page refresh.
* **Real-time Communication**: Uses the browser's WebSocket API to receive streaming responses from the AI backend.
* **Rich Text Rendering**: Integrates `marked.js` and `highlight.js` for rendering Markdown content, including syntax highlighting for code blocks.
* **Component Architecture**: Structured with clear parent (`MainPage`) and child (`ChatWindow`) components, utilizing `props`, `emit`, and an event bus (`mitt`) for communication, especially within the context of `<keep-alive>`.

## Tech Stack

* Vue 3 (Composition API)
* Vite
* TypeScript
* Element Plus
* Marked.js
* Highlight.js
* Mitt

## Quick Start

**Prerequisites**: Ensure the backend server (`Vue-Ollama-Chat-Server`) is running at `ws://localhost:8765`.

1.  **Clone**: `git clone https://github.com/SIAK-q/local-llm-chat-ui.git && cd local-llm-chat-ui`
2.  **Install**: `npm install` (or `pnpm install`)
3.  **Run**: `npm run dev` (or `pnpm dev`)
4.  Open `http://localhost:3000` in your browser.

## Backend Repository

Requires the companion backend service: [Vue-Ollama-Chat-Server](https://github.com/SIAK-q/local-llm-chat-server)