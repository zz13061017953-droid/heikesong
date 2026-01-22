import { Settings, User, BarChart3, HelpCircle } from 'lucide-react';
import './ControlPanel.css';

const ControlPanel = ({ currentRole, roleConfig, onSwitchRole, onQuickCommand }) => {
  // 快捷操作
  const quickActions = [
    { id: 'report', label: '生成报告', icon: '📋', command: '生成今日运行报告' },
    { id: 'emergency', label: '应急响应', icon: '🚨', command: '启动应急响应流程' },
    { id: 'analyze', label: '数据分析', icon: '📊', command: '分析当前数据趋势' },
    { id: 'suggest', label: '获取建议', icon: '💡', command: '根据当前数据给出建议' }
  ];

  // 系统状态
  const systemStatus = [
    { label: '数据同步', value: '正常', status: 'ok' },
    { label: '预警系统', value: '运行中', status: 'ok' },
    { label: '数字人服务', value: '在线', status: 'ok' },
    { label: '语音服务', value: '就绪', status: 'ok' }
  ];

  // 处理角色切换
  const handleSwitchRole = (role) => {
    console.log('[ControlPanel] 切换角色:', role);
    onSwitchRole(role);
  };

  // 处理快捷操作
  const handleQuickCommand = (command) => {
    console.log('[ControlPanel] 快捷操作点击:', command);
    onQuickCommand(command);
  };

  return (
    <div className="control-panel">
      {/* 角色切换 */}
      <div className="panel-section">
        <div className="panel-title">
          <User size={16} />
          <span>角色切换</span>
        </div>
        <div className="role-selector">
          {Object.entries(roleConfig).map(([key, role]) => (
            <button
              key={key}
              className={`role-option ${currentRole === key ? 'active' : ''}`}
              onClick={() => handleSwitchRole(key)}
            >
              <span className="role-icon">{role.avatar}</span>
              <span className="role-name">{role.name}</span>
              {currentRole === key && <span className="active-indicator">●</span>}
            </button>
          ))}
        </div>
      </div>

      {/* 快捷操作 */}
      <div className="panel-section">
        <div className="panel-title">
          <Settings size={16} />
          <span>快捷操作</span>
        </div>
        <div className="quick-actions">
          {quickActions.map((action) => (
            <button
              key={action.id}
              className="action-btn"
              onClick={() => handleQuickCommand(action.command)}
              title={action.label}
            >
              <span className="action-icon">{action.icon}</span>
              <span className="action-label">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 系统状态 */}
      <div className="panel-section">
        <div className="panel-title">
          <BarChart3 size={16} />
          <span>系统状态</span>
        </div>
        <div className="system-status">
          {systemStatus.map((item, index) => (
            <div key={index} className="status-item">
              <span className="status-label">{item.label}</span>
              <div className="status-value">
                <span className={`status-dot ${item.status}`}></span>
                <span className="status-text">{item.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 帮助信息 */}
      <div className="panel-section help-section">
        <div className="panel-title">
          <HelpCircle size={16} />
          <span>操作提示</span>
        </div>
        <div className="help-content">
          <p>💬 使用语音或快捷指令与数字人交互</p>
          <p>🔔 预警会自动播报，可手动确认</p>
          <p>🔄 数据每3秒自动更新</p>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
