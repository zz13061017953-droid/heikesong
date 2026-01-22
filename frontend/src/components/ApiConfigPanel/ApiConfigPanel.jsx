import { useState, useEffect } from 'react';
import { Key, Settings, Check, X, ExternalLink, Globe, User } from 'lucide-react';
import './ApiConfigPanel.css';

const ApiConfigPanel = ({ onClose }) => {
  const [modelscopeKey, setModelscopeKey] = useState('');
  const [xingyunKey, setXingyunKey] = useState('');
  const [xingyunAvatarId, setXingyunAvatarId] = useState('');

  const [modelscopeStatus, setModelscopeStatus] = useState(null);
  const [xingyunStatus, setXingyunStatus] = useState(null);

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  // 获取当前配置状态
  useEffect(() => {
    fetchConfigStatus();
  }, []);

  const fetchConfigStatus = async () => {
    try {
      const [modelscopeRes, xingyunRes] = await Promise.all([
        fetch('http://localhost:3001/api/config/modelscope'),
        fetch('http://localhost:3001/api/config/xingyun')
      ]);

      const modelscopeData = await modelscopeRes.json();
      const xingyunData = await xingyunRes.json();

      setModelscopeStatus(modelscopeData);
      setXingyunStatus(xingyunData);
    } catch (error) {
      console.error('获取配置状态失败:', error);
    }
  };

  // 保存 ModelScope API Key
  const saveModelscopeKey = async () => {
    console.log('[ApiConfigPanel] 保存 ModelScope API Key 点击');
    console.log('[ApiConfigPanel] API Key 长度:', modelscopeKey?.length || 0);

    if (!modelscopeKey || !modelscopeKey.trim()) {
      console.warn('[ApiConfigPanel] API Key 为空');
      setSaveMessage({ type: 'error', text: 'API Key 不能为空' });
      return;
    }

    setSaving(true);
    try {
      console.log('[ApiConfigPanel] 发送保存请求到后端...');
      const response = await fetch('http://localhost:3001/api/config/modelscope', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: modelscopeKey })
      });

      const data = await response.json();
      console.log('[ApiConfigPanel] 后端响应:', data);

      if (data.success) {
        setSaveMessage({ type: 'success', text: 'ModelScope API Key 已保存' });
        fetchConfigStatus();
      } else {
        setSaveMessage({ type: 'error', text: data.error || '保存失败' });
      }
    } catch (error) {
      console.error('[ApiConfigPanel] 保存失败:', error);
      setSaveMessage({ type: 'error', text: '保存失败: ' + error.message });
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };

  // 保存魔珐星云配置
  const saveXingyunConfig = async () => {
    if (!xingyunKey || !xingyunAvatarId) {
      setSaveMessage({ type: 'error', text: 'API Key 和数字人 ID 不能为空' });
      setTimeout(() => setSaveMessage(null), 3000);
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('http://localhost:3001/api/config/xingyun', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: xingyunKey,
          avatarId: xingyunAvatarId
        })
      });

      const data = await response.json();

      if (data.success) {
        setSaveMessage({ type: 'success', text: '魔珐星云配置已保存' });
        fetchConfigStatus();
      } else {
        setSaveMessage({ type: 'error', text: data.error || '保存失败' });
      }
    } catch (error) {
      console.error('[ApiConfigPanel] 保存魔珐星云配置失败:', error);
      setSaveMessage({ type: 'error', text: '保存失败: ' + error.message });
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };

  return (
    <div className="api-config-overlay">
      <div className="api-config-panel">
        {/* 头部 */}
        <div className="config-header">
          <div className="config-title">
            <Settings size={20} />
            <span>API 配置</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* 保存消息 */}
        {saveMessage && (
          <div className={`save-message ${saveMessage.type}`}>
            {saveMessage.type === 'success' ? <Check size={16} /> : <X size={16} />}
            <span>{saveMessage.text}</span>
          </div>
        )}

        <div className="config-content">
          {/* ModelScope 配置 */}
          <div className="config-section">
            <div className="section-header">
              <div className="section-title">
                <Globe size={18} />
                <span>魔塔社区 ModelScope</span>
              </div>
              {modelscopeStatus?.configured && (
                <span className="status-badge configured">
                  <Check size={14} /> 已配置
                </span>
              )}
            </div>

            <div className="section-body">
              <p className="section-description">
                用于AI对话和智能分析功能。提供 OpenAI 兼容的API接口。
              </p>

              <div className="config-field">
                <label>
                  <Key size={16} />
                  API Key
                </label>
                <input
                  type="password"
                  placeholder="请输入 ModelScope API Key"
                  value={modelscopeKey}
                  onChange={(e) => setModelscopeKey(e.target.value)}
                />
              </div>

              {modelscopeStatus?.configured && (
                <div className="config-info">
                  <span>默认模型: {modelscopeStatus.defaultModel}</span>
                  <span>可用模型: {modelscopeStatus.availableModels?.length || 0} 个</span>
                </div>
              )}

              <button
                className="save-btn"
                onClick={saveModelscopeKey}
                disabled={saving || !modelscopeKey}
              >
                {saving ? '保存中...' : '保存 API Key'}
              </button>

              <a
                href="https://www.modelscope.cn/docs/model-service/API-Inference/intro"
                target="_blank"
                rel="noopener noreferrer"
                className="doc-link"
              >
                <ExternalLink size={14} />
                如何获取 API Key?
              </a>
            </div>
          </div>

          {/* 魔珐星云配置 */}
          <div className="config-section">
            <div className="section-header">
              <div className="section-title">
                <User size={18} />
                <span>魔珐星云 Xingyun</span>
              </div>
              {xingyunStatus?.avatarConfigured && (
                <span className="status-badge configured">
                  <Check size={14} /> 已配置
                </span>
              )}
            </div>

            <div className="section-body">
              <p className="section-description">
                用于3D数字人渲染和语音驱动。提供高质量的数字人实时交互能力。
              </p>

              <div className="config-field">
                <label>
                  <Key size={16} />
                  API Key
                </label>
                <input
                  type="password"
                  placeholder="请输入魔珐星云 API Key"
                  value={xingyunKey}
                  onChange={(e) => setXingyunKey(e.target.value)}
                />
              </div>

              <div className="config-field">
                <label>
                  <User size={16} />
                  数字人 ID
                </label>
                <input
                  type="text"
                  placeholder="请输入数字人 ID"
                  value={xingyunAvatarId}
                  onChange={(e) => setXingyunAvatarId(e.target.value)}
                />
              </div>

              <button
                className="save-btn"
                onClick={saveXingyunConfig}
                disabled={saving || !xingyunKey || !xingyunAvatarId}
              >
                {saving ? '保存中...' : '保存配置'}
              </button>

              <a
                href="https://xingyun3d.com/developers/52-183"
                target="_blank"
                rel="noopener noreferrer"
                className="doc-link"
              >
                <ExternalLink size={14} />
                接入文档
              </a>
            </div>
          </div>
        </div>

        {/* 底部说明 */}
        <div className="config-footer">
          <p>
            🔒 所有 API Key 仅保存在服务器端配置文件中，不会泄露给第三方。
            魔珐星云数字人将在分析师模式下加载。
          </p>
        </div>
      </div>
    </div>
  );
};

export default ApiConfigPanel;
