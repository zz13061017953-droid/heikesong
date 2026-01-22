import { useEffect, useRef, useState } from 'react';

const XingyunAvatar = ({ text, isSpeaking, onSpeakEnd, onOpenConfig }) => {
  const containerRef = useRef(null);
  const avatarRef = useRef(null);
  const retryCountRef = useRef(0);
  const [sdkLoaded, setSdkLoaded] = useState(false);
  const [config, setConfig] = useState(null);
  const [configStatus, setConfigStatus] = useState(null);
  const [error, setError] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showRetry, setShowRetry] = useState(false);
  const [isDestroying, setIsDestroying] = useState(false);

  // 全局单例：确保同一时间只有一个数字人实例
  const ensureSingleInstance = async () => {
    // 如果已有实例，先销毁
    if (avatarRef.current) {
      console.log('[XingyunAvatar] 发现已有实例，先销毁...');
      await destroyAvatar();
    }
  };

  // 销毁数字人实例
  const destroyAvatar = async () => {
    if (!avatarRef.current) return;

    setIsDestroying(true);
    console.log('[XingyunAvatar] 开始销毁数字人...');

    try {
      // 1. 先停止播报
      if (typeof avatarRef.current.stop === 'function') {
        try {
          avatarRef.current.stop();
          console.log('[XingyunAvatar] 已停止播报');
        } catch (e) {
          console.warn('[XingyunAvatar] stop失败:', e);
        }
      }

      // 2. 断开连接
      if (typeof avatarRef.current.disconnect === 'function') {
        try {
          avatarRef.current.disconnect();
          console.log('[XingyunAvatar] 已断开连接');
        } catch (e) {
          console.warn('[XingyunAvatar] disconnect失败:', e);
        }
      }

      // 3. 销毁实例
      if (typeof avatarRef.current.destroy === 'function') {
        try {
          await avatarRef.current.destroy();
          console.log('[XingyunAvatar] 已销毁实例');
        } catch (e) {
          console.warn('[XingyunAvatar] destroy失败:', e);
        }
      }

      avatarRef.current = null;
    } catch (err) {
      console.error('[XingyunAvatar] 销毁过程出错:', err);
    } finally {
      setIsDestroying(false);
    }
  };

  // 加载魔珐星云SDK
  useEffect(() => {
    loadConfig();

    // 30秒超时提示
    const timeout = setTimeout(() => {
      if (!isInitialized && !error) {
        console.warn('[XingyunAvatar] 初始化超时');
        setShowRetry(true);
        setError('数字人初始化超时。这可能是因为：\n\n1. API Key或数字人ID不正确\n2. 网络连接问题\n3. 魔珐星云服务暂时不可用\n4. SDK版本不兼容\n\n请点击"重新初始化"重试，或检查API配置。');
      }
    }, 30000);

    return () => clearTimeout(timeout);
  }, [isInitialized, error]);

  // 重新初始化
  const handleRetry = async () => {
    console.log('[XingyunAvatar] 重新初始化...');
    setError(null);
    setShowRetry(false);
    retryCountRef.current += 1;

    // 先销毁旧实例
    await destroyAvatar();

    // 清空容器
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
    }

    setIsInitialized(false);

    // 等待一下再重新加载，确保旧连接完全释放
    setTimeout(() => {
      initAvatar();
    }, 1000);
  };

  // 打开配置面板
  const handleOpenConfig = () => {
    if (onOpenConfig) {
      onOpenConfig();
    } else {
      // 如果没有传入回调，尝试触发全局事件
      window.dispatchEvent(new CustomEvent('open-api-config'));
    }
  };

  // 获取配置
  const loadConfig = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/config/xingyun');
      const data = await response.json();
      console.log('[XingyunAvatar] 配置状态:', data);
      setConfigStatus(data);

      if (data.configured && data.avatarConfigured) {
        // 配置完整，加载SDK和完整配置
        loadSDK();
        const configRes = await fetch('http://localhost:3001/api/xingyun/config');
        if (configRes.ok) {
          const configData = await configRes.json();
          console.log('[XingyunAvatar] 配置数据:', configData);
          setConfig(configData);
        }
      } else {
        // 配置不完整，立即显示提示
        if (!data.configured) {
          setError('请先在API配置中填写魔珐星云API Key');
        } else if (!data.avatarConfigured) {
          setError('请先在API配置中填写数字人ID');
        }
      }
    } catch (err) {
      console.error('[XingyunAvatar] 获取配置失败:', err);
      setError('无法连接到后端服务，请确保服务器运行在端口3001');
    }
  };

  // 动态加载SDK
  const loadSDK = () => {
    if (window.XmovAvatar) {
      console.log('[XingyunAvatar] SDK已加载');
      setSdkLoaded(true);
      return;
    }

    console.log('[XingyunAvatar] 开始加载SDK...');
    const script = document.createElement('script');
    script.src = 'https://media.xingyun3d.com/xingyun3d/general/litesdk/xmovAvatar.0.1.0-alpha.72.js';
    script.async = true;

    script.onload = () => {
      console.log('[XingyunAvatar] ✓ SDK加载成功');
      setSdkLoaded(true);
    };

    script.onerror = () => {
      console.error('[XingyunAvatar] ✗ SDK加载失败');
      setError('SDK加载失败，请检查网络连接');
    };

    document.head.appendChild(script);
  };

  // 初始化数字人
  useEffect(() => {
    if (!sdkLoaded || !config || isInitialized) return;

    console.log('[XingyunAvatar] 开始初始化数字人...');
    initAvatar();
  }, [sdkLoaded, config, isInitialized]);

  const initAvatar = async () => {
    try {
      if (!window.XmovAvatar) {
        setError('SDK未正确加载');
        return;
      }

      const containerElement = document.getElementById('xingyun-3d-avatar');
      if (!containerElement) {
        setTimeout(() => initAvatar(), 500);
        return;
      }

      console.log('[XingyunAvatar] ========== 开始初始化 ==========');
      console.log('[XingyunAvatar] appId:', config.appId);
      console.log('[XingyunAvatar] avatarId:', config.avatarId);

      // 确保单例：先销毁旧实例
      await ensureSingleInstance();

      // 清空容器
      containerElement.innerHTML = '';

      // 根据魔珐星云官方文档创建实例
      const options = {
        containerId: '#xingyun-3d-avatar',  // 容器ID选择器
        appId: config.appId,                 // 应用ID
        appSecret: config.appSecret,         // 应用密钥
        gatewayServer: 'https://nebula-agent.xingyun3d.com/user/v1/ttsa/session',

        // 必需的回调
        onMessage: (message) => {
          console.log('[XingyunAvatar] SDK Message:', message);
          if (message.code !== 0) {
            console.error('[XingyunAvatar] SDK错误:', message);

            // 房间限流错误特殊处理
            if (message.code === 10005) {
              setError(`房间限流错误：${message.message}\n\n请等待30秒后点击"重新初始化"按钮重试。\n\n这是魔珐星云SDK的限制，同一时间只能有一个活跃房间。`);
              setShowRetry(true);
            } else {
              setError(`SDK错误(code:${message.code}): ${message.message}`);
            }
          }
        },

        onStateChange: (state) => {
          console.log('[XingyunAvatar] 状态变化:', state);
          if (state === 'online') {
            setIsInitialized(true);
          }
        },

        onStatusChange: (status) => {
          console.log('[XingyunAvatar] Status Change:', status);
        },

        // 监听语音播放状态 - 用于重置speaking状态
        onVoiceStateChange: (status) => {
          console.log('[XingyunAvatar] 语音状态:', status);
          if (status === 'voice_end' && onSpeakEnd) {
            console.log('[XingyunAvatar] 播报结束');
            onSpeakEnd();
          }
        },

        enableLogger: true  // 启用SDK日志
      };

      console.log('[XingyunAvatar] 创建实例...');

      let avatar;
      try {
        avatar = new window.XmovAvatar(options);
        avatarRef.current = avatar;
        console.log('[XingyunAvatar] ✓ 实例创建成功');
      } catch (err) {
        console.error('[XingyunAvatar] 构造失败:', err);
        setError(`构造失败: ${err.message}`);
        return;
      }

      // 调用init方法初始化SDK
      console.log('[XingyunAvatar] 调用init()...');
      try {
        await avatar.init({
          onDownloadProgress: (progress) => {
            console.log('[XingyunAvatar] 下载进度:', progress + '%');
          }
        });
        console.log('[XingyunAvatar] ✓ 初始化成功，设置已加载状态');
        setIsInitialized(true);
      } catch (err) {
        console.error('[XingyunAvatar] 初始化失败:', err);
        setError(`初始化失败: ${err.message}`);
      }

      // 立即检查容器是否被修改
      setTimeout(() => {
        console.log('[XingyunAvatar] 1秒后检查容器:', {
          innerHTML: containerElement?.innerHTML?.substring(0, 200),
          childCount: containerElement?.childElementCount,
          children: Array.from(containerElement?.children || []).map(c => ({
            tagName: c.tagName,
            className: c.className
          }))
        });

        // 检查整个document是否有新的video或iframe
        const allVideos = document.querySelectorAll('video');
        const allIframes = document.querySelectorAll('iframe');
        const allCanvases = document.querySelectorAll('canvas');

        console.log('[XingyunAvatar] 全局video元素:', allVideos.length, Array.from(allVideos).map(v => ({
          src: v.src,
          id: v.id,
          className: v.className
        })));

        console.log('[XingyunAvatar] 全局iframe元素:', allIframes.length, Array.from(allIframes).map(i => ({
          src: i.src,
          id: i.id,
          className: i.className
        })));

        console.log('[XingyunAvatar] 全局canvas元素:', allCanvases.length, Array.from(allCanvases).map(c => ({
          id: c.id,
          className: c.className
        })));

        // 检查body的子元素
        const bodyChildren = document.body.children;
        console.log('[XingyunAvatar] body的子元素数量:', bodyChildren.length);
        console.log('[XingyunAvatar] body新增的元素:', Array.from(bodyChildren).filter(el =>
          el.tagName === 'VIDEO' || el.tagName === 'IFRAME' || el.tagName === 'CANVAS'
        ).map(el => ({
          tagName: el.tagName,
          id: el.id,
          className: el.className,
          src: el.src
        })));
      }, 1000);

      // 添加手动检查机制
      let checkCount = 0;
      const maxChecks = 60; // 检查60次，每次1秒

      const checkInterval = setInterval(() => {
        checkCount++;
        console.log(`[XingyunAvatar] 检查加载状态... (${checkCount}/${maxChecks})`);

        // 检查容器是否有内容 - 使用getElementById
        const containerCheck = document.getElementById('xingyun-3d-avatar');
        if (containerCheck) {
          const hasVideo = containerCheck.querySelector('video');
          const hasCanvas = containerCheck.querySelector('canvas');
          const hasContent = containerCheck.innerHTML.length > 100;

          console.log('[XingyunAvatar] 容器状态:', {
            hasVideo,
            hasCanvas,
            hasContent,
            innerHTMLLength: containerCheck.innerHTML.length
          });

          // 如果检测到canvas或video，说明数字人已加载
          if (hasVideo || hasCanvas || hasContent) {
            console.log('[XingyunAvatar] ✓ 检测到数字人内容，加载成功！');
            setIsInitialized(true);
            clearInterval(checkInterval);
            return;
          }
        }

        if (checkCount >= maxChecks) {
          console.warn('[XingyunAvatar] 检查超时');
          clearInterval(checkInterval);
          // 最后再检查一次
          const containerFinal = document.getElementById('xingyun-3d-avatar');
          if (containerFinal) {
            const hasVideo = containerFinal.querySelector('video');
            const hasCanvas = containerFinal.querySelector('canvas');
            if (hasVideo || hasCanvas) {
              console.log('[XingyunAvatar] 最后检查：发现内容，标记为已加载');
              setIsInitialized(true);
            } else {
              setError('数字人初始化超时。\n\n可能的原因：\n1. 魔珐星云SDK可能在不同版本的API中使用了不同的参数格式\n2. API Key或数字人ID可能不正确\n3. 请检查浏览器Network标签，查看是否有API请求失败（状态码非200）\n\n建议联系魔珐星云技术支持获取正确的SDK使用方法。');
            }
          }
        }
      }, 1000);

      // 保存定时器以便清理
      if (!window.__xingyunTimers) {
        window.__xingyunTimers = [];
      }
      window.__xingyunTimers.push(checkInterval);

    } catch (err) {
      console.error('[XingyunAvatar] 初始化失败:', err);
      setError(`初始化失败: ${err.message || '未知错误'}`);
    }
  };

  // 播报文字
  useEffect(() => {
    if (!isInitialized || !avatarRef.current || !text) return;

    console.log('[XingyunAvatar] 播报文字:', text);

    try {
      // 根据魔珐星云SDK文档: speak(ssml, is_start, is_end)
      // is_start=true: 开始新的语音
      // is_end=true: 这是最后一段，播报完成后会触发 onVoiceStateChange('voice_end')
      avatarRef.current.speak(text, true, true);
    } catch (err) {
      console.error('[XingyunAvatar] 播报失败:', err);
    }
  }, [text, isInitialized]);

  // 清理
  useEffect(() => {
    return () => {
      // 清理所有定时器
      const timers = (window.__xingyunTimers || []);
      timers.forEach(t => clearInterval(t));
      window.__xingyunTimers = [];

      // 销毁数字人实例
      destroyAvatar();
    };
  }, []);

  return (
    <div className="xingyun-avatar-wrapper">
      {/* 数字人容器 - 始终存在 */}
      <div
        ref={containerRef}
        id="xingyun-3d-avatar"
        className="xingyun-3d-avatar"
      />

      {/* 加载状态 - 覆盖在容器上方 */}
      {!isInitialized && (
        <div className="avatar-loading-overlay">
          {error ? (
            <div className="avatar-error-content">
              <div className="error-icon">⚠️</div>
              <div className="error-content">
                <div className="error-message" style={{whiteSpace: 'pre-line'}}>{error}</div>
                <div className="error-actions">
                  {showRetry && (
                    <button className="config-btn" onClick={handleRetry}>
                      重新初始化
                    </button>
                  )}
                  {(error.includes('请先') || error.includes('填写') || error.includes('配置') || error.includes('API Key')) && (
                    <button className="config-btn secondary" onClick={handleOpenConfig}>
                      去配置
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="loading-spinner"></div>
              <div className="loading-text">
                {!sdkLoaded ? '正在加载SDK...' : '正在初始化数字人...'}
              </div>
              {sdkLoaded && config && (
                <div className="loading-hint">
                  <small>首次加载可能需要10-30秒，请耐心等待...</small>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default XingyunAvatar;
