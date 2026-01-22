import { useState, useEffect, useCallback } from 'react';
import Dashboard from './components/Dashboard/Dashboard';
import DigitalHuman from './components/DigitalHuman/DigitalHuman';
import AlertPanel from './components/AlertPanel/AlertPanel';
import ControlPanel from './components/ControlPanel/ControlPanel';
import ApiConfigPanel from './components/ApiConfigPanel/ApiConfigPanel';
import { useWebSocket } from './hooks/useWebSocket';
import { Settings } from 'lucide-react';
import './App.css';

// 预警等级对应的颜色
const ALERT_COLORS = {
  1: '#3b82f6', // 蓝色 - 信息
  2: '#f59e0b', // 橙色 - 预警
  3: '#ef4444', // 红色 - 紧急
  4: '#dc2626'  // 深红 - 严重
};

// 角色类型
const ROLES = {
  COMMANDER: 'commander',    // 指挥官 - 严肃专业
  ANALYST: 'analyst',        // 分析师 - 数据解读
  ASSISTANT: 'assistant'     // 助理 - 日常问答
};

function App() {
  const [data, setData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [alertStats, setAlertStats] = useState(null);
  const [digitalHumanAction, setDigitalHumanAction] = useState(null);
  const [currentRole, setCurrentRole] = useState(ROLES.COMMANDER);
  const [isConnected, setIsConnected] = useState(false);
  const [showApiConfig, setShowApiConfig] = useState(false);

  // WebSocket连接
  const { lastMessage, sendMessage } = useWebSocket('ws://localhost:3001');

  // 处理WebSocket消息
  useEffect(() => {
    if (!lastMessage) return;

    try {
      const message = JSON.parse(lastMessage);

      switch (message.type) {
        case 'init':
        case 'data_update':
          setData(message.data);
          break;
        case 'alert_update':
          setAlerts(message.data.alerts);
          setAlertStats(message.data.stats);
          break;
        case 'digital_human':
          setDigitalHumanAction(message.data);
          break;
        case 'role_change':
          setCurrentRole(message.data.role);
          break;
        case 'voice_response':
          console.log('[App] 收到语音响应:', message.data.response);
          setDigitalHumanAction({
            action: 'speak',
            params: { text: message.data.response, emotion: 'neutral' }
          });
          break;
        default:
          console.log('未知消息类型:', message.type);
      }
    } catch (error) {
      console.error('消息解析错误:', error);
    }
  }, [lastMessage]);

  // 连接状态
  useEffect(() => {
    setIsConnected(!!lastMessage);
  }, [lastMessage]);

  // 监听打开API配置面板事件
  useEffect(() => {
    const handleOpenConfig = () => {
      setShowApiConfig(true);
    };

    window.addEventListener('open-api-config', handleOpenConfig);
    return () => {
      window.removeEventListener('open-api-config', handleOpenConfig);
    };
  }, []);

  // 确认预警
  const handleAcknowledgeAlert = useCallback((alertId) => {
    sendMessage(JSON.stringify({
      type: 'acknowledge_alert',
      alertId
    }));
  }, [sendMessage]);

  // 切换角色
  const handleSwitchRole = useCallback((role) => {
    sendMessage(JSON.stringify({
      type: 'switch_role',
      role
    }));
    setCurrentRole(role);
  }, [sendMessage]);

  // 语音输入处理
  const handleVoiceInput = useCallback((text) => {
    sendMessage(JSON.stringify({
      type: 'voice_input',
      text
    }));
  }, [sendMessage]);

  // 角色配置
  const roleConfig = {
    [ROLES.COMMANDER]: {
      name: '指挥官',
      avatar: '🎖️',
      style: 'serious',
      greeting: '我是指挥官，负责城市运行的实时监控和应急指挥。'
    },
    [ROLES.ANALYST]: {
      name: '分析师',
      avatar: '📊',
      style: 'professional',
      greeting: '我是数据分析师，为您提供深入的数据解读和趋势预测。'
    },
    [ROLES.ASSISTANT]: {
      name: '助理',
      avatar: '👤',
      style: 'friendly',
      greeting: '您好，我是智能助理，有什么可以帮您的吗？'
    }
  };

  const currentRoleConfig = roleConfig[currentRole];

  return (
    <div className="app">
      {/* 顶部状态栏 */}
      <header className="app-header">
        <div className="header-left">
          <h1>🏙️ 城市运行智能指挥中心</h1>
          <span className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
            {isConnected ? '🟢 已连接' : '🔴 未连接'}
          </span>
        </div>
        <div className="header-right">
          <button
            className="settings-btn"
            onClick={() => setShowApiConfig(true)}
            title="API 配置"
          >
            <Settings size={18} />
            <span>API 配置</span>
          </button>
          <span className="current-time">
            {new Date().toLocaleString('zh-CN')}
          </span>
        </div>
      </header>

      {/* API 配置面板 */}
      {showApiConfig && (
        <ApiConfigPanel onClose={() => setShowApiConfig(false)} />
      )}

      {/* 主体内容 */}
      <main className="app-main">
        {/* 左侧：数据大屏 */}
        <div className="dashboard-section">
          <Dashboard data={data} alertStats={alertStats} />
        </div>

        {/* 中间：数字人区域 */}
        <div className="digital-human-section">
          <DigitalHuman
            action={digitalHumanAction}
            roleConfig={currentRoleConfig}
            onVoiceInput={handleVoiceInput}
            onOpenConfig={() => setShowApiConfig(true)}
          />
        </div>

        {/* 右侧：预警和控制面板 */}
        <div className="side-panel-section">
          <AlertPanel
            alerts={alerts}
            stats={alertStats}
            onAcknowledge={handleAcknowledgeAlert}
            alertColors={ALERT_COLORS}
          />
          <ControlPanel
            currentRole={currentRole}
            roleConfig={roleConfig}
            onSwitchRole={handleSwitchRole}
            onQuickCommand={handleVoiceInput}
          />
        </div>
      </main>

      {/* 底部状态栏 */}
      <footer className="app-footer">
        <div className="footer-info">
          <span>📡 数据实时更新中</span>
          {data && (
            <span className="last-update">
              最后更新: {new Date(data.lastUpdate).toLocaleTimeString('zh-CN')}
            </span>
          )}
        </div>
        {alertStats && alertStats.total > 0 && (
          <div className="footer-alerts">
            <span className="alert-summary">
              当前活跃预警: <strong>{alertStats.total}</strong> 条
            </span>
          </div>
        )}
      </footer>
    </div>
  );
}

export default App;
