import { AlertTriangle, Check, X } from 'lucide-react';
import './AlertPanel.css';

const AlertPanel = ({ alerts, stats, onAcknowledge, alertColors }) => {
  // 预警等级配置
  const alertLevels = {
    1: { label: '信息', icon: 'ℹ️' },
    2: { label: '预警', icon: '⚠️' },
    3: { label: '紧急', icon: '🚨' },
    4: { label: '严重', icon: '🔴' }
  };

  // 分类标签
  const categoryLabels = {
    traffic: '交通',
    environment: '环境',
    security: '安防',
    energy: '能源'
  };

  // 时间格式化
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return '刚刚';
    if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`;
    return date.toLocaleString('zh-CN');
  };

  return (
    <div className="alert-panel">
      {/* 头部统计 */}
      <div className="alert-header">
        <div className="alert-title">
          <AlertTriangle size={18} />
          <span>预警中心</span>
        </div>
        {stats && (
          <div className="alert-stats">
            <span className="stat-badge">
              总计: <strong>{stats.total}</strong>
            </span>
            {stats.byLevel[4] > 0 && (
              <span className="stat-badge critical">
                严重: {stats.byLevel[4]}
              </span>
            )}
            {stats.byLevel[3] > 0 && (
              <span className="stat-badge urgent">
                紧急: {stats.byLevel[3]}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 预警列表 */}
      <div className="alert-list">
        {alerts && alerts.length > 0 ? (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className="alert-item"
              style={{
                borderLeftColor: alertColors[alert.level],
                background: `linear-gradient(90deg, ${alertColors[alert.level]}10 0%, transparent 100%)`
              }}
            >
              <div className="alert-content">
                <div className="alert-header-row">
                  <div className="alert-level-badge" style={{ backgroundColor: alertColors[alert.level] }}>
                    <span>{alertLevels[alert.level].icon}</span>
                    <span>{alertLevels[alert.level].label}</span>
                  </div>
                  <span className="alert-category">{categoryLabels[alert.category]}</span>
                </div>

                <h4 className="alert-title">{alert.title}</h4>
                <p className="alert-description">{alert.description}</p>

                <div className="alert-footer">
                  <span className="alert-time">{formatTime(alert.timestamp)}</span>
                  {!alert.acknowledged && (
                    <button
                      className="acknowledge-btn"
                      onClick={() => onAcknowledge(alert.id)}
                      title="确认已处理"
                    >
                      <Check size={14} />
                      <span>确认</span>
                    </button>
                  )}
                  {alert.acknowledged && (
                    <span className="acknowledged-badge">
                      <Check size={14} />
                      <span>已确认</span>
                    </span>
                  )}
                </div>
              </div>

              {/* 预警指示器 */}
              <div className="alert-indicator" style={{ backgroundColor: alertColors[alert.level] }}>
                <div className="indicator-pulse"></div>
              </div>
            </div>
          ))
        ) : (
          <div className="alert-empty">
            <Check size={48} />
            <p>暂无活跃预警</p>
            <span className="empty-hint">系统运行正常</span>
          </div>
        )}
      </div>

      {/* 按分类统计 */}
      {stats && (
        <div className="alert-by-category">
          <div className="category-item">
            <span className="category-label traffic">交通</span>
            <div className="category-bar">
              <div
                className="bar-fill traffic"
                style={{ width: `${stats.total > 0 ? (stats.byCategory.traffic / stats.total) * 100 : 0}%` }}
              ></div>
            </div>
            <span className="category-count">{stats.byCategory.traffic}</span>
          </div>
          <div className="category-item">
            <span className="category-label environment">环境</span>
            <div className="category-bar">
              <div
                className="bar-fill environment"
                style={{ width: `${stats.total > 0 ? (stats.byCategory.environment / stats.total) * 100 : 0}%` }}
              ></div>
            </div>
            <span className="category-count">{stats.byCategory.environment}</span>
          </div>
          <div className="category-item">
            <span className="category-label security">安防</span>
            <div className="category-bar">
              <div
                className="bar-fill security"
                style={{ width: `${stats.total > 0 ? (stats.byCategory.security / stats.total) * 100 : 0}%` }}
              ></div>
            </div>
            <span className="category-count">{stats.byCategory.security}</span>
          </div>
          <div className="category-item">
            <span className="category-label energy">能源</span>
            <div className="category-bar">
              <div
                className="bar-fill energy"
                style={{ width: `${stats.total > 0 ? (stats.byCategory.energy / stats.total) * 100 : 0}%` }}
              ></div>
            </div>
            <span className="category-count">{stats.byCategory.energy}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlertPanel;
