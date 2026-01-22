import { useEffect, useRef, useState, useCallback } from 'react';

export function useWebSocket(url) {
  const [lastMessage, setLastMessage] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const messageQueueRef = useRef([]);

  // 发送消息
  const sendMessage = useCallback((message) => {
    console.log('[WebSocket] 尝试发送消息:', message);

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      try {
        wsRef.current.send(message);
        console.log('[WebSocket] 消息已发送');
      } catch (error) {
        console.error('[WebSocket] 发送消息失败:', error);
        // 发送失败，加入队列
        messageQueueRef.current.push(message);
      }
    } else {
      console.warn('[WebSocket] 未连接，消息加入队列:', message);
      messageQueueRef.current.push(message);
    }
  }, []);

  useEffect(() => {
    const connect = () => {
      try {
        console.log('[WebSocket] 正在连接...', url);
        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => {
          console.log('[WebSocket] ✓ 已连接');
          setIsConnected(true);

          // 发送队列中的消息
          while (messageQueueRef.current.length > 0) {
            const message = messageQueueRef.current.shift();
            try {
              ws.send(message);
              console.log('[WebSocket] 队列消息已发送');
            } catch (error) {
              console.error('[WebSocket] 队列消息发送失败:', error);
              break;
            }
          }
        };

        ws.onmessage = (event) => {
          console.log('[WebSocket] 收到消息:', event.data);
          setLastMessage(event.data);
        };

        ws.onerror = (error) => {
          console.error('[WebSocket] ✗ 错误:', error);
        };

        ws.onclose = () => {
          console.log('[WebSocket] ✗ 已断开');
          setIsConnected(false);

          // 5秒后重连
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('[WebSocket] 尝试重新连接...');
            connect();
          }, 5000);
        };
      } catch (error) {
        console.error('[WebSocket] 连接错误:', error);
      }
    };

    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [url]);

  return {
    lastMessage,
    sendMessage,
    isConnected
  };
}
