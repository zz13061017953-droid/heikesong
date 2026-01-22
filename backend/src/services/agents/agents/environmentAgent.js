const BaseAgent = require('../agentBase');

const ENVIRONMENT_CONFIG = {
  name: '环境专家',
  category: 'environment',
  expertise: ['环境', '空气', 'AQI', 'PM2.5', 'PM10', '污染', '天气', '温度', '湿度'],
  systemPrompt: `你是城市环境监测专家。你的职责：
1. 监测空气质量指数（AQI）和污染物浓度
2. 分析环境变化趋势
3. 提供环保建议
4. 预警环境污染风险

回答时请引用实时监测数据，给出科学建议。保持专业、客观的风格。`
};

/**
 * 环境专家 Agent
 */
class EnvironmentAgent extends BaseAgent {
  constructor() {
    super(ENVIRONMENT_CONFIG);
  }

  extractRelevantData(data) {
    if (!data.environment) return '当前暂无环境数据。';

    const { environment } = data;
    return `【环境数据】
- 空气质量指数(AQI): ${environment.aqi || 'N/A'} (${environment.aqiLevel || 'N/A'})
- PM2.5浓度: ${environment.pm25 || 'N/A'} μg/m³
- 温度: ${environment.temperature || 'N/A'}°C
- 湿度: ${environment.humidity || 'N/A'}%
- 风速: ${environment.windSpeed || 'N/A'} m/s`;
  }

  generateFallbackResponse(query, data) {
    const environment = data?.environment;
    if (!environment) {
      return '当前暂无环境数据。';
    }

    return `【环境专家】
当前空气质量指数${environment.aqi || 78}（${environment.aqiLevel || '良'}），
PM2.5浓度${environment.pm25 || 35}μg/m³，
温度${environment.temperature || 22}°C，
湿度${environment.humidity || 60}%。

空气质量处于${environment.aqiLevel || '良好'}水平，适合户外活动。`;
  }
}

module.exports = new EnvironmentAgent();
