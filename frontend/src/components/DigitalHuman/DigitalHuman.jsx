import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Send } from 'lucide-react';
import XingyunAvatar from './XingyunAvatar';
import './DigitalHuman.css';

const DigitalHuman = ({ action, roleConfig, onVoiceInput, onOpenConfig }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [displayText, setDisplayText] = useState('');
  const [currentEmotion, setCurrentEmotion] = useState('neutral');
  const [clickFeedback, setClickFeedback] = useState(null);
  const [avatarSpeakText, setAvatarSpeakText] = useState(''); // 3D数字人播报文字
  const [isAnalyzing, setIsAnalyzing] = useState(false); // 分析中状态
  const [use3DAvatar, setUse3DAvatar] = useState(() => {
    // 从 localStorage 读取用户偏好
    const saved = localStorage.getItem('disable3DAvatar');
    return saved !== 'true'; // 默认启用，除非用户禁用
  });
  const [inputText, setInputText] = useState(''); // 文字输入框内容
  const speakingUtteranceRef = useRef(null);

  // 角色表情映射
  const emotionStyles = {
    neutral: '😐',
    concerned: '😟',
    serious: '😠',
    urgent: '🚨',
    happy: '😊',
    professional: '🧐'
  };

  // 处理数字人动作
  useEffect(() => {
    if (!action) return;

    const timestamp = new Date().toISOString();
    console.log('[DigitalHuman]', timestamp, '收到动作:', action);

    switch (action.action) {
      case 'speak':
        handleSpeak(action.params);
        break;
      case 'emotion':
        setCurrentEmotion(action.params.emotion);
        break;
      default:
        console.log('[DigitalHuman] 未知动作:', action.action);
    }
  }, [action]);

  // 文字转语音 - 修复时序问题
  const handleSpeak = async (params) => {
    const speakStartTime = Date.now();
    // 收到响应，清除分析中状态
    setIsAnalyzing(false);

    if (isMuted) {
      console.log('[DigitalHuman] 已静音，跳过播报');
      return;
    }

    const { text, emotion } = params;
    console.log('[DigitalHuman] 准备播报:', text, '耗时:', Date.now() - speakStartTime, 'ms');

    // 检查是否使用3D数字人（分析师模式 + 用户启用）
    const is3DAvatarMode = roleConfig?.style === 'professional' && use3DAvatar;
    console.log('[DigitalHuman] 角色:', roleConfig?.style, '启用3D:', use3DAvatar, '是否3D模式:', is3DAvatarMode);

    if (is3DAvatarMode) {
      // 使用3D数字人播报
      console.log('[DigitalHuman] 使用3D数字人播报');
      setDisplayText(text);
      setCurrentEmotion(emotion || 'neutral');
      setAvatarSpeakText(text);
      setIsSpeaking(true);
      return;
    }

    // 使用浏览器 Web Speech API
    console.log('[DigitalHuman] 使用 Web Speech API');

    // 立即显示文字，但不设置speaking状态
    setDisplayText(text);
    setCurrentEmotion(emotion || 'neutral');

    // 使用浏览器Web Speech API
    if ('speechSynthesis' in window) {
      // 取消之前的语音
      if (speakingUtteranceRef.current) {
        window.speechSynthesis.cancel();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      speakingUtteranceRef.current = utterance;

      utterance.lang = 'zh-CN';
      utterance.rate = 1.0;
      utterance.pitch = emotion === 'urgent' ? 1.2 : 1.0;
      utterance.volume = 1.0;

      // 在声音真正开始时才设置speaking状态
      utterance.onstart = () => {
        console.log('[DigitalHuman] 声音开始播放', '耗时:', Date.now() - speakStartTime, 'ms');
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        console.log('[DigitalHuman] 播报完成', '耗时:', Date.now() - speakStartTime, 'ms');
        setIsSpeaking(false);
        setDisplayText('');
        setAvatarSpeakText('');
        speakingUtteranceRef.current = null;
      };

      utterance.onerror = (event) => {
        console.error('[DigitalHuman] 播报错误:', event);
        setIsSpeaking(false);
        setDisplayText('');
        speakingUtteranceRef.current = null;
      };

      console.log('[DigitalHuman] 调用 speechSynthesis.speak', '耗时:', Date.now() - speakStartTime, 'ms');
      window.speechSynthesis.speak(utterance);
    } else {
      console.warn('[DigitalHuman] 浏览器不支持语音合成');
      setIsSpeaking(true);
      setTimeout(() => {
        setIsSpeaking(false);
        setDisplayText('');
      }, 3000);
    }
  };

  // 开始语音识别
  const startListening = () => {
    console.log('[DigitalHuman] 开始语音识别按钮点击');

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('您的浏览器不支持语音识别，请使用Chrome浏览器');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = 'zh-CN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      console.log('[DigitalHuman] 开始监听语音');
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      console.log('[DigitalHuman] 识别到语音:', transcript);
      setDisplayText(`您: ${transcript}`);
      // 设置分析中状态
      setIsAnalyzing(true);
      onVoiceInput(transcript);
    };

    recognition.onerror = (event) => {
      console.error('[DigitalHuman] 语音识别错误:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      console.log('[DigitalHuman] 语音识别结束');
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch (error) {
      console.error('[DigitalHuman] 启动识别失败:', error);
    }
  };

  // 停止语音识别
  const stopListening = () => {
    console.log('[DigitalHuman] 停止语音识别按钮点击');
    setIsListening(false);
  };

  // 语音预热 - 初始化语音合成以减少首次播报延迟
  useEffect(() => {
    if ('speechSynthesis' in window) {
      // 预热语音合成
      const warmUpUtterance = new SpeechSynthesisUtterance('');
      warmUpUtterance.volume = 0;
      window.speechSynthesis.speak(warmUpUtterance);
      console.log('[DigitalHuman] 语音合成已预热');
    }
  }, []);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      if (speakingUtteranceRef.current) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // 快捷指令点击处理 - 立即显示用户输入
  const handleQuickCommand = (cmdText, cmdIcon) => {
    console.log('[DigitalHuman] 快捷指令按钮被点击!', cmdText);
    // 立即显示用户输入
    setDisplayText(`您: ${cmdText}`);
    setClickFeedback(cmdIcon);
    setTimeout(() => setClickFeedback(null), 500);
    // 设置分析中状态
    setIsAnalyzing(true);
    onVoiceInput(cmdText);
  };

  // 发送文字输入
  const handleSendText = () => {
    if (!inputText.trim()) return;
    const text = inputText.trim();
    setInputText('');
    setDisplayText(`您: ${text}`);
    setIsAnalyzing(true);
    onVoiceInput(text);
  };

  // 处理回车键发送
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  // 3D数字人播报结束回调
  const handleAvatarSpeakEnd = () => {
    console.log('[DigitalHuman] 3D数字人播报结束');
    setIsSpeaking(false);
    setDisplayText('');
    setAvatarSpeakText('');
  };

  // 切换3D数字人开关
  const toggle3DAvatar = () => {
    const newValue = !use3DAvatar;
    setUse3DAvatar(newValue);
    localStorage.setItem('disable3DAvatar', newValue ? 'false' : 'true');
    console.log('[DigitalHuman] 切换3D数字人:', newValue);

    // 如果关闭3D数字人，清空相关状态
    if (!newValue) {
      setAvatarSpeakText('');
      setIsSpeaking(false);
    }
  };

  // 快捷指令
  const quickCommands = [
    { text: '交通状况如何？', icon: '🚗' },
    { text: '当前空气质量', icon: '🌤️' },
    { text: '今日安防事件', icon: '🛡️' },
    { text: '有什么预警？', icon: '⚠️' },
    { text: '给出建议', icon: '💡' },
    { text: '能源消耗情况', icon: '⚡' }
  ];

  return (
    <div className="digital-human">
      {/* 头部：角色信息 */}
      <div className="digital-human-header">
        <div className="role-badge">
          <span className="role-avatar">{roleConfig?.avatar || '🤖'}</span>
          <div className="role-info">
            <span className="role-name">{roleConfig?.name || 'AI助手'}</span>
            <span className="role-style">{roleConfig?.style || '专业'}</span>
          </div>
        </div>
        <div className="status-indicators">
          {/* 3D数字人切换开关 - 仅在分析师模式下显示 */}
          {roleConfig?.style === 'professional' && (
            <button
              className={`avatar-toggle-btn ${use3DAvatar ? 'active' : ''}`}
              onClick={toggle3DAvatar}
              title={use3DAvatar ? '关闭3D数字人' : '开启3D数字人'}
            >
              {use3DAvatar ? '🎭 3D开' : '🎭 3D关'}
            </button>
          )}
          {isAnalyzing && (
            <div className="indicator analyzing">
              <span className="analyzing-icon">🧠</span>
              <span>AI分析中...</span>
            </div>
          )}
          <div className={`indicator ${isSpeaking ? 'active' : ''}`}>
            <Volume2 size={16} />
            <span>播报中</span>
          </div>
          <div className={`indicator ${isListening ? 'active' : ''}`}>
            <Mic size={16} />
            <span>监听中</span>
          </div>
        </div>
      </div>

      {/* 数字人显示区域 */}
      <div className={`digital-human-display ${roleConfig?.style === 'professional' && use3DAvatar ? 'analyst-mode' : ''}`}>
        {/* 分析师模式 + 3D启用 - 使用3D数字人 */}
        {roleConfig?.style === 'professional' && use3DAvatar ? (
          <div className={`avatar-container 3d-avatar-container ${isSpeaking ? 'speaking' : ''}`}>
            <XingyunAvatar
              text={avatarSpeakText}
              isSpeaking={isSpeaking}
              onSpeakEnd={handleAvatarSpeakEnd}
              onOpenConfig={onOpenConfig}
            />
          </div>
        ) : (
          /* 其他模式 - 使用Emoji表情 */
          <div className={`avatar-container ${isSpeaking ? 'speaking' : ''}`}>
            <div className="digital-avatar">
              <div className="avatar-face">{emotionStyles[currentEmotion] || emotionStyles.neutral}</div>
              <div className="avatar-halo"></div>
            </div>

            {!displayText && !isSpeaking && (
              <div className="greeting-text">
                {roleConfig?.greeting || '您好，我是智能助手'}
              </div>
            )}
          </div>
        )}

        {displayText && !(roleConfig?.style === 'professional' && use3DAvatar) && (
          <div className="text-display">
            <div className="text-bubble">
              {displayText}
              {isSpeaking && <span className="typing-indicator">...</span>}
            </div>
          </div>
        )}

        {clickFeedback && (
          <div className="click-feedback">
            <span className="feedback-icon">{clickFeedback}</span>
          </div>
        )}
      </div>

      {/* 文字输入框 */}
      <div className="text-input-section">
        <div className="input-wrapper">
          <textarea
            className="chat-input"
            placeholder="输入您的问题... (Enter发送, Shift+Enter换行)"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            disabled={isListening}
          />
          <button
            className="send-btn"
            onClick={handleSendText}
            disabled={!inputText.trim() || isListening}
            title="发送"
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      {/* 控制面板 */}
      <div className="digital-human-controls">
        {/* 语音控制 - 分析师模式（3D数字人）下隐藏 */}
        {roleConfig?.style !== 'professional' && (
          <div className="voice-controls">
            <button
              className={`control-btn ${isListening ? 'active' : ''}`}
              onClick={() => {
                console.log('[DigitalHuman] 麦克风按钮点击');
                if (isListening) {
                  stopListening();
                } else {
                  startListening();
                }
              }}
              title={isListening ? '停止监听' : '开始语音输入'}
            >
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            </button>
            <button
              className={`control-btn ${isMuted ? 'muted' : ''}`}
              onClick={() => {
                console.log('[DigitalHuman] 静音按钮点击');
                setIsMuted(!isMuted);
              }}
              title={isMuted ? '取消静音' : '静音'}
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          </div>
        )}

        {/* 快捷指令 */}
        <div className="quick-commands">
          {quickCommands.map((cmd, index) => (
            <button
              key={index}
              className="quick-command-btn"
              onClick={() => handleQuickCommand(cmd.text, cmd.icon)}
              disabled={isListening}
              type="button"
            >
              <span>{cmd.icon}</span>
              <span>{cmd.text}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 使用提示 - 分析师模式下隐藏 */}
      {roleConfig?.style !== 'professional' && (
        <div className="usage-hint">
          💡 点击麦克风按钮开始语音输入，或使用快捷指令
        </div>
      )}
    </div>
  );
};

export default DigitalHuman;
