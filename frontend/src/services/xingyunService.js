/**
 * 魔珐星云 3D数字人 SDK 服务
 *
 * 官方文档: https://xingyun3d.com/developers/52-183
 * SDK地址: https://media.xingyun3d.com/xingyun3d/general/litesdk/xmovAvatar.0.1.0-alpha.72.js
 */

class XingyunDigitalHumanService {
  constructor() {
    this.sdkLoaded = false;
    this.avatarInstance = null;
    this.config = {
      sdkURL: 'https://media.xingyun3d.com/xingyun3d/general/litesdk/xmovAvatar.0.1.0-alpha.72.js',
      apiKey: '',
      avatarId: '',
      containerId: 'xingyun-avatar-container'
    };
  }

  /**
   * 加载魔珐星云SDK
   */
  async loadSDK() {
    if (this.sdkLoaded) return true;
    if (window.xmovAvatar) {
      this.sdkLoaded = true;
      return true;
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = this.config.sdkURL;
      script.onload = () => {
        this.sdkLoaded = true;
        console.log('魔珐星云SDK加载成功');
        resolve(true);
      };
      script.onerror = () => {
        console.error('魔珐星云SDK加载失败');
        reject(new Error('SDK加载失败'));
      };
      document.head.appendChild(script);
    });
  }

  /**
   * 初始化数字人
   */
  async initialize(config) {
    if (!this.sdkLoaded) {
      await this.loadSDK();
    }

    if (!window.xmovAvatar) {
      throw new Error('魔珐星云SDK未加载');
    }

    // 更新配置
    this.config = { ...this.config, ...config };

    // 创建容器
    this.createContainer();

    // 初始化数字人实例
    try {
      this.avatarInstance = new window.xmovAvatar({
        containerId: this.config.containerId,
        apiKey: this.config.apiKey,
        avatarId: this.config.avatarId,
        // 其他配置参数
        width: this.config.width || 512,
        height: this.config.height || 512,
        quality: this.config.quality || 'high',
        // 语音配置
        voice: {
          voiceId: this.config.voiceId || 'default',
          speed: this.config.speed || 1.0,
          pitch: this.config.pitch || 1.0
        },
        // 回调函数
        onReady: () => {
          console.log('数字人初始化完成');
          this.config.onReady?.();
        },
        onError: (error) => {
          console.error('数字人错误:', error);
          this.config.onError?.(error);
        }
      });

      return true;
    } catch (error) {
      console.error('数字人初始化失败:', error);
      throw error;
    }
  }

  /**
   * 创建数字人容器
   */
  createContainer() {
    let container = document.getElementById(this.config.containerId);
    if (!container) {
      container = document.createElement('div');
      container.id = this.config.containerId;
      container.style.cssText = `
        width: 100%;
        height: 100%;
        position: absolute;
        top: 0;
        left: 0;
      `;
      document.body.appendChild(container);
    }
    return container;
  }

  /**
   * 让数字人说话
   */
  async speak(text, options = {}) {
    if (!this.avatarInstance) {
      console.warn('数字人未初始化，使用降级方案');
      return false;
    }

    try {
      await this.avatarInstance.speak(text, {
        emotion: options.emotion || 'neutral',
        gesture: options.gesture || 'default',
        ...options
      });
      return true;
    } catch (error) {
      console.error('数字人播报失败:', error);
      return false;
    }
  }

  /**
   * 设置表情
   */
  setEmotion(emotion) {
    if (!this.avatarInstance) return false;

    try {
      this.avatarInstance.setEmotion(emotion);
      return true;
    } catch (error) {
      console.error('设置表情失败:', error);
      return false;
    }
  }

  /**
   * 执行动作
   */
  doGesture(gesture) {
    if (!this.avatarInstance) return false;

    try {
      this.avatarInstance.doGesture(gesture);
      return true;
    } catch (error) {
      console.error('执行动作失败:', error);
      return false;
    }
  }

  /**
   * 销毁数字人实例
   */
  destroy() {
    if (this.avatarInstance) {
      try {
        this.avatarInstance.destroy();
        this.avatarInstance = null;
      } catch (error) {
        console.error('销毁数字人失败:', error);
      }
    }
  }

  /**
   * 检查SDK是否已加载
   */
  isLoaded() {
    return this.sdkLoaded && !!window.xmovAvatar;
  }

  /**
   * 检查数字人是否已初始化
   */
  isInitialized() {
    return !!this.avatarInstance;
  }

  /**
   * 获取SDK版本信息
   */
  getVersion() {
    return window.xmovAvatar?.version || 'unknown';
  }
}

// 导出单例
export const xingyunService = new XingyunDigitalHumanService();

// 也导出类以便创建多个实例
export default XingyunDigitalHumanService;
