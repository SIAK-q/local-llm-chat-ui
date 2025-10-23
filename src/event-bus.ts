import mitt from 'mitt';

// 定义一个类型安全的事件总线
type Events = {
  // 'event-name': type
  'all_messages': any;
  'print': any;
};

export const bus = mitt<Events>();