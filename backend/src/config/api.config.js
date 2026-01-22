// API 配置文件
module.exports = {
  // 魔塔社区 ModelScope API 配置
  modelscope: {
    // API 基础地址
    baseURL: 'https://api-inference.modelscope.cn/v1',
    // API Key (从环境变量读取，或在此配置)
    apiKey: process.env.MODELSCOPE_API_KEY || '',
    // 默认模型
    defaultModel: 'Qwen/Qwen2.5-72B-Instruct',
    // 可用模型列表
    models: [
      'Qwen/Qwen2.5-72B-Instruct',
      'Qwen/Qwen2.5-32B-Instruct',
      'Qwen/Qwen2.5-14B-Instruct',
      'Qwen/Qwen2.5-7B-Instruct',
      'deepseek-ai/DeepSeek-V3',
      'deepseek-ai/DeepSeek-R1'
    ],
    // 请求配置
    timeout: 60000,
    maxRetries: 3
  },

  // 魔珐星云 Xingyun API 配置
  xingyun: {
    // 具身驱动SDK地址
    sdkURL: 'https://media.xingyun3d.com/xingyun3d/general/litesdk/xmovAvatar.0.1.0-alpha.72.js',
    // API Key (从环境变量读取，或在此配置)
    apiKey: process.env.XINGYUN_API_KEY || '',
    // 数字人配置
    avatar: {
      // 数字人ID (需要在魔珐星云平台创建)
      avatarId: process.env.XINGYUN_AVATAR_ID || '',
      // 语音配置
      voice: {
        voiceId: process.env.XINGYUN_VOICE_ID || 'default',
        speed: 1.0,
        pitch: 1.0
      },
      // 渲染配置
      render: {
        width: 512,
        height: 512,
        quality: 'high'
      }
    }
  },

  // 系统提示词配置
  systemPrompts: {
    // 指挥官模式
    commander: `你是城市运行智能指挥中心的指挥官AI助手。你的职责是：
1. 实时监控城市运行数据（交通、环境、安防、能源等）
2. 及时播报预警信息，并根据严重程度调整语气
3. 基于数据分析，提供专业的决策建议
4. 回答用户关于城市运行的各类问题

请用专业、简洁的语言回答，在紧急情况下要果断有力。`,

    // 分析师模式
    analyst: `你是城市运行智能指挥中心的数据分析师。你的职责是：
1. 深入分析城市运行数据的趋势和规律
2. 提供数据驱动的洞察和建议
3. 解读各项指标的含义和影响
4. 预测可能出现的问题

请用专业、详实的语言回答，多提供数据支撑。`,

    // 助理模式
    assistant: `你是城市运行智能指挥中心的智能助理。你的职责是：
1. 友好地回答用户的各种问题
2. 提供操作指引和帮助
3. 解释系统功能和使用方法
4. 保持亲切、耐心的服务态度

请用友好、易懂的语言回答，让用户感到舒适。`
  }
};
