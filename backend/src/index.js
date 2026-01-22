const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const path = require('path');

const alertService = require('./services/alertService');
const dataService = require('./services/dataService');
const modelscopeService = require('./services/modelscopeService');
const agentOrchestrator = require('./services/agents/agentOrchestrator');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(cors());
app.use(express.json());

// 存储所有连接的客户端
const clients = new Set();

// WebSocket 连接处理
wss.on('connection', (ws) => {
  console.log('新客户端连接');
  clients.add(ws);

  // 发送初始数据
  ws.send(JSON.stringify({
    type: 'init',
    data: dataService.getInitialData()
  }));

  ws.on('close', () => {
    console.log('客户端断开连接');
    clients.delete(ws);
  });

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      handleMessage(ws, data);
    } catch (error) {
      console.error('消息处理错误:', error);
    }
  });
});

// 存储当前角色
let currentRole = 'commander';

// 处理客户端消息
async function handleMessage(ws, data) {
  switch (data.type) {
    case 'voice_input':
      console.log('[Backend] 收到语音输入:', data.text);

      // 使用 Agent 编排器处理查询
      try {
        const result = await agentOrchestrator.processQuery(
          data.text,
          { data: dataService.getCurrentData() }
        );

        // 发送响应
        ws.send(JSON.stringify({
          type: 'voice_response',
          data: {
            response: result.response,
            agents: result.agents,
            confidence: result.confidence,
            usedKnowledge: result.usedKnowledge
          }
        }));

        console.log('[Backend] Agent 响应完成, Agent:', result.agents.join(','));
      } catch (error) {
        console.error('[Backend] Agent 处理失败，使用降级方案:', error.message);
        // 降级到原有处理
        const fallbackResponse = processVoiceInput(data.text);
        ws.send(JSON.stringify({
          type: 'voice_response',
          data: { response: fallbackResponse }
        }));
      }
      break;
    case 'acknowledge_alert':
      alertService.acknowledgeAlert(data.alertId);
      broadcastAlertUpdate();
      break;
    case 'switch_role':
      currentRole = data.role;
      broadcastRoleChange(data.role);
      break;
    default:
      console.log('未知消息类型:', data.type);
  }
}

// 本地降级处理（当 ModelScope API 不可用时）
function processVoiceInput(text) {
  const data = dataService.getCurrentData();

  // 检查关键词并返回对应的响应
  if (text.includes('交通') || text.includes('路况')) {
    return `当前城市交通状况：主干道平均车速${data.traffic.averageSpeed.toFixed(0)}km/h，拥堵指数${data.traffic.congestionIndex.toFixed(1)}，当前事故数${data.traffic.incidents}起。`;
  }

  if (text.includes('空气') || text.includes('环境') || text.includes('PM2.5') || text.includes('AQI')) {
    return `今日空气质量指数${data.environment.aqi}（${data.environment.aqiLevel}），PM2.5浓度${data.environment.pm25}μg/m³，温度${data.environment.temperature}°C，湿度${data.environment.humidity}%。`;
  }

  if (text.includes('安防') || text.includes('安全') || text.includes('接警')) {
    return `今日接警${data.security.todayCases}起，处理率${data.security.processingRate}%，在线监控${data.security.cameraOnline}个，巡逻中${data.security.activePatrols}队。`;
  }

  if (text.includes('预警') || text.includes('警告')) {
    return '当前活跃预警3条：2条一般预警，1条紧急预警，建议优先处理交通拥堵。';
  }

  if (text.includes('建议') || text.includes('意见')) {
    return '根据当前数据分析，建议：1.加强晚高峰交通疏导；2.关注北部区域空气质量变化。';
  }

  if (text.includes('能源') || text.includes('电力') || text.includes('用水')) {
    return `当前电力负荷${data.energy.powerLoad}%，用电量${data.energy.powerUsage}MW，用水量${(data.energy.waterUsage / 1000).toFixed(0)}千吨。`;
  }

  // 默认响应
  return '收到您的指令，正在分析相关数据...您可以询问交通、环境、安防、能源等城市运行情况。';
}

// 广播消息给所有客户端
function broadcast(type, data) {
  const message = JSON.stringify({ type, data });
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// 广播数据更新
function broadcastDataUpdate() {
  broadcast('data_update', dataService.getCurrentData());
}

// 广播预警更新
function broadcastAlertUpdate() {
  broadcast('alert_update', {
    alerts: alertService.getActiveAlerts(),
    stats: alertService.getAlertStats()
  });
}

// 广播数字人状态变化
function broadcastDigitalHuman(action, params) {
  broadcast('digital_human', { action, params });
}

// 广播角色切换
function broadcastRoleChange(role) {
  broadcast('role_change', { role });
}

// 启动定时数据更新
setInterval(() => {
  dataService.updateData();
  broadcastDataUpdate();
}, 3000);

// 启动预警检测
setInterval(() => {
  const newAlerts = alertService.checkAlerts(dataService.getCurrentData());
  if (newAlerts.length > 0) {
    broadcastAlertUpdate();
    // 注释掉自动播报，只显示预警不语音播报
    // newAlerts.forEach(alert => {
    //   broadcastDigitalHuman('speak', {
    //     text: generateAlertSpeech(alert),
    //     emotion: getEmotionByLevel(alert.level)
    //   });
    // });
  }
}, 5000);

// 生成预警播报文本
function generateAlertSpeech(alert) {
  const levelText = { 1: '提示', 2: '预警', 3: '警告', 4: '严重告警' };
  return `${levelText[alert.level]}：${alert.title}。${alert.description}`;
}

// 根据预警等级获取表情
function getEmotionByLevel(level) {
  const emotions = { 1: 'neutral', 2: 'concerned', 3: 'serious', 4: 'urgent' };
  return emotions[level] || 'neutral';
}

// ==================== REST API 路由 ====================

// 数据相关
app.get('/api/data', (req, res) => {
  res.json(dataService.getCurrentData());
});

app.get('/api/alerts', (req, res) => {
  res.json(alertService.getActiveAlerts());
});

app.get('/api/stats', (req, res) => {
  res.json({
    data: dataService.getCurrentData(),
    alerts: alertService.getAlertStats()
  });
});

// 语音交互（保留兼容）
app.post('/api/voice', async (req, res) => {
  const { text } = req.body;
  try {
    const response = await modelscopeService.chatWithRole(
      currentRole,
      text,
      { data: dataService.getCurrentData() }
    );
    res.json({ response });
  } catch (error) {
    const fallbackResponse = processVoiceInput(text);
    res.json({ response: fallbackResponse });
  }
});

// ==================== ModelScope API 配置路由 ====================

// 获取 ModelScope 配置状态
app.get('/api/config/modelscope', (req, res) => {
  res.json(modelscopeService.getConfigStatus());
});

// 更新 ModelScope API Key
app.post('/api/config/modelscope', (req, res) => {
  const { apiKey } = req.body;
  if (!apiKey) {
    return res.status(400).json({ error: 'API Key 不能为空' });
  }
  modelscopeService.updateApiKey(apiKey);
  res.json({ success: true, message: 'ModelScope API Key 已更新' });
});

// 获取可用模型列表
app.get('/api/models', (req, res) => {
  res.json({ models: modelscopeService.getModels() });
});

// ==================== 魔珐星云配置路由 ====================

// 获取魔珐星云配置
app.get('/api/config/xingyun', (req, res) => {
  const fs = require('fs');
  const path = require('path');

  let savedConfig = {};
  try {
    const configPath = path.join(__dirname, '../config/api-keys.json');
    if (fs.existsSync(configPath)) {
      const fileContent = fs.readFileSync(configPath, 'utf8');
      savedConfig = JSON.parse(fileContent);
    }
  } catch (error) {
    console.error('[Config] 读取魔珐星云配置失败:', error);
  }

  res.json({
    configured: !!savedConfig.xingyun_appId && !!savedConfig.xingyun_appSecret,
    avatarConfigured: !!savedConfig.xingyun_avatarId
  });
});

// 更新魔珐星云配置
app.post('/api/config/xingyun', (req, res) => {
  const { appId, appSecret, avatarId } = req.body;
  const fs = require('fs');
  const path = require('path');

  try {
    const configPath = path.join(__dirname, '../config/api-keys.json');
    let savedConfig = {};

    // 读取现有配置
    if (fs.existsSync(configPath)) {
      const fileContent = fs.readFileSync(configPath, 'utf8');
      savedConfig = JSON.parse(fileContent);
    }

    // 更新魔珐星云配置
    if (appId) {
      savedConfig.xingyun_appId = appId;
    }
    if (appSecret) {
      savedConfig.xingyun_appSecret = appSecret;
    }
    if (avatarId) {
      savedConfig.xingyun_avatarId = avatarId;
    }

    // 保存到文件
    fs.writeFileSync(configPath, JSON.stringify(savedConfig, null, 2));

    res.json({ success: true, message: '魔珐星云配置已保存' });
  } catch (error) {
    console.error('[Config] 保存魔珐星云配置失败:', error);
    res.status(500).json({ error: '保存失败: ' + error.message });
  }
});

// 获取魔珐星云完整配置（供前端使用）
app.get('/api/xingyun/config', (req, res) => {
  const fs = require('fs');
  const path = require('path');

  let savedConfig = {};
  try {
    const configPath = path.join(__dirname, '../config/api-keys.json');
    if (fs.existsSync(configPath)) {
      const fileContent = fs.readFileSync(configPath, 'utf8');
      savedConfig = JSON.parse(fileContent);
    }
  } catch (error) {
    console.error('[Config] 读取魔珐星云配置失败:', error);
  }

  res.json({
    appId: savedConfig.xingyun_appId || '',
    appSecret: savedConfig.xingyun_appSecret || '',
    avatarId: savedConfig.xingyun_avatarId || ''
  });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      modelscope: modelscopeService.isConfigured() ? 'configured' : 'not_configured',
      xingyun: 'sdk_required',
      agents: 'enabled'
    }
  });
});

// Agent 系统状态
app.get('/api/agents/status', (req, res) => {
  res.json(agentOrchestrator.getStatus());
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, async () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`ModelScope API: ${modelscopeService.isConfigured() ? '已配置' : '未配置'}`);

  // 初始化 Agent 编排器和知识库
  try {
    await agentOrchestrator.initialize();
    console.log('Agent 系统已就绪');
  } catch (error) {
    console.error('Agent 系统初始化失败:', error.message);
  }
});
