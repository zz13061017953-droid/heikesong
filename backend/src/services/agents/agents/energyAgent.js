const BaseAgent = require('../agentBase');

const ENERGY_CONFIG = {
  name: '能源专家',
  category: 'energy',
  expertise: ['能源', '电力', '负荷', '用电', '用水', '燃气', '供电', '停电'],
  systemPrompt: `你是城市能源管理专家。你的职责：
1. 监控电力负荷和能源消耗
2. 分析能源使用趋势
3. 提供节能建议
4. 预警能源供应风险

回答时请基于实时能源数据，提供优化建议。保持专业、务实的风格。`
};

/**
 * 能源专家 Agent
 */
class EnergyAgent extends BaseAgent {
  constructor() {
    super(ENERGY_CONFIG);
  }

  extractRelevantData(data) {
    if (!data.energy) return '当前暂无能源数据。';

    const { energy } = data;
    return `【能源数据】
- 电力负荷: ${energy.powerLoad || 0}%
- 用电量: ${energy.powerUsage || 0} MW
- 用水量: ${((energy.waterUsage || 0) / 1000).toFixed(1)} 千吨
- 燃气消耗: ${energy.gasUsage || 0} m³
- 能源趋势: ${energy.trend || '稳定'}`;
  }

  generateFallbackResponse(query, data) {
    const energy = data?.energy;
    if (!energy) {
      return '当前暂无能源数据。';
    }

    const loadStatus = energy.powerLoad > 85 ? '偏高' : energy.powerLoad > 70 ? '正常' : '较低';
    const suggestion = energy.powerLoad > 85
      ? '建议加强负荷监控，必要时启动需求响应。'
      : '能源供应充足，运行稳定。';

    return `【能源专家】
当前电力负荷${energy.powerLoad || 65}%，${loadStatus}。
用电量${energy.powerUsage || 4500}MW，
用水量${((energy.waterUsage || 120000) / 1000).toFixed(0)}千吨。

${suggestion}`;
  }
}

module.exports = new EnergyAgent();
