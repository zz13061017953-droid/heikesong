const axios = require('axios');
const apiConfig = require('../config/api.config');
const fs = require('fs');
const path = require('path');

// ModelScope API 服务
class ModelScopeService {
  constructor() {
    this.baseURL = apiConfig.modelscope.baseURL;
    this.apiKey = apiConfig.modelscope.apiKey;
    this.defaultModel = apiConfig.modelscope.defaultModel;
    this.configFilePath = path.join(__dirname, '../../config/api-keys.json');

    // 尝试从文件加载已保存的API Key
    this.loadApiKeyFromFile();
  }

  // 从文件加载API Key
  loadApiKeyFromFile() {
    try {
      if (fs.existsSync(this.configFilePath)) {
        const data = JSON.parse(fs.readFileSync(this.configFilePath, 'utf8'));
        if (data.modelscopeApiKey) {
          this.apiKey = data.modelscopeApiKey;
          apiConfig.modelscope.apiKey = data.modelscopeApiKey;
          console.log('已从文件加载 ModelScope API Key');
        }
      }
    } catch (error) {
      console.error('加载API Key失败:', error.message);
    }
  }

  // 保存API Key到文件
  saveApiKeyToFile(apiKey) {
    try {
      let data = {};
      if (fs.existsSync(this.configFilePath)) {
        data = JSON.parse(fs.readFileSync(this.configFilePath, 'utf8'));
      }
      data.modelscopeApiKey = apiKey;
      fs.writeFileSync(this.configFilePath, JSON.stringify(data, null, 2));
      console.log('ModelScope API Key 已保存到文件');
    } catch (error) {
      console.error('保存API Key失败:', error.message);
    }
  }

  // 检查API配置
  isConfigured() {
    return !!this.apiKey;
  }

  // 获取可用模型列表
  getModels() {
    return apiConfig.modelscope.models;
  }

  // 调用聊天 completion API
  async chat(messages, options = {}) {
    if (!this.isConfigured()) {
      throw new Error('ModelScope API Key 未配置');
    }

    const {
      model = this.defaultModel,
      temperature = 0.7,
      maxTokens = 2000,
      stream = false
    } = options;

    try {
      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model,
          messages,
          temperature,
          max_tokens: maxTokens,
          stream
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`
          },
          timeout: apiConfig.modelscope.timeout
        }
      );

      return response.data;
    } catch (error) {
      console.error('ModelScope API 调用错误:', error.response?.data || error.message);
      throw new Error(`ModelScope API 调用失败: ${error.message}`);
    }
  }

  // 基于角色生成回复
  async chatWithRole(role, userMessage, context = {}) {
    const systemPrompt = apiConfig.systemPrompts[role] || apiConfig.systemPrompts.assistant;

    // 构建消息历史
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage }
    ];

    // 如果有上下文数据，添加到系统提示中
    if (context.data) {
      messages[0].content += `\n\n当前数据概况：\n${JSON.stringify(context.data, null, 2)}`;
    }

    try {
      const response = await this.chat(messages);
      return response.choices[0].message.content;
    } catch (error) {
      // 降级到本地处理
      console.warn('ModelScope API 调用失败，使用本地响应');
      return this.getLocalResponse(role, userMessage, context);
    }
  }

  // 本地降级响应
  getLocalResponse(role, userMessage, context) {
    const responses = {
      commander: {
        '交通': `当前交通状况：${context.data?.traffic?.averageSpeed || 42} km/h平均车速，拥堵指数${context.data?.traffic?.congestionIndex?.toFixed(1) || 1.8}。建议加强交通疏导。`,
        '环境': `空气质量指数${context.data?.environment?.aqi || 78}（${context.data?.environment?.aqiLevel || '良'}），PM2.5浓度${context.data?.environment?.pm25 || 35}μg/m³。`,
        '安防': `今日接警${context.data?.security?.todayCases || 156}起，处理率${context.data?.security?.processingRate || 98}%。`,
        '默认': '收到指令，正在分析相关数据...'
      },
      analyst: {
        '交通': `根据数据分析，交通流量呈现早晚高峰特征。平均车速42km/h，较上周下降5%。建议优化信号灯配时。`,
        '环境': `环境质量整体良好，AQI指数78。预计未来24小时空气质量将有所改善，PM2.5浓度预计下降至30μg/m³以下。`,
        '安防': `安防事件数据显示，今日处理率98%，较昨日提升2%。交通事故类事件占比最高，建议加强重点路段监控。`,
        '默认': '我正在分析相关数据趋势，请稍候...'
      },
      assistant: {
        '交通': '您好，当前交通状况良好。您可以查看大屏左侧的交通数据面板了解详情。',
        '环境': '今天空气质量不错哦！您可以关注环境数据面板了解更多信息。',
        '安防': '城市安防运行正常，有什么可以帮助您的吗？',
        '默认': '您好！请问有什么可以帮您的吗？'
      }
    };

    const roleResponses = responses[role] || responses.assistant;

    for (const [key, value] of Object.entries(roleResponses)) {
      if (userMessage.includes(key)) {
        return value;
      }
    }
    return roleResponses['默认'];
  }

  // 更新 API Key
  updateApiKey(apiKey) {
    this.apiKey = apiKey;
    apiConfig.modelscope.apiKey = apiKey;
    // 保存到文件
    this.saveApiKeyToFile(apiKey);
  }

  // 获取当前配置状态
  getConfigStatus() {
    return {
      configured: this.isConfigured(),
      baseURL: this.baseURL,
      defaultModel: this.defaultModel,
      availableModels: this.getModels()
    };
  }
}

module.exports = new ModelScopeService();
