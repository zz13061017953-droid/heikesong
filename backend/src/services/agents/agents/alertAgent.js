const BaseAgent = require('../agentBase');

const ALERT_CONFIG = {
  name: '预警专家',
  category: 'alert',
  expertise: ['预警', '警告', '异常', '风险', '紧急', '告警', '提醒', '注意'],
  systemPrompt: `你是城市运行预警专家。你的职责：
1. 综合分析各类预警信息
2. 评估预警严重程度和影响范围
3. 提供应急响应建议
4. 协调多部门联动

回答时请考虑预警的紧急程度，给出明确的行动指南。保持严肃、果断的风格。`
};

/**
 * 预警专家 Agent
 */
class AlertAgent extends BaseAgent {
  constructor() {
    super(ALERT_CONFIG);
  }

  extractRelevantData(data) {
    const parts = [];

    // 预警统计
    if (data.alertStats) {
      const { alertStats } = data;
      parts.push(`【预警统计】
- 总预警数: ${alertStats.total || 0} 条
- 待处理: ${alertStats.pending || 0} 条
- 已确认: ${alertStats.acknowledged || 0} 条`);
    }

    // 当前活跃预警
    if (data.alerts && data.alerts.length > 0) {
      const levelText = { 1: '提示', 2: '预警', 3: '警告', 4: '严重' };
      parts.push(`\n【活跃预警】`);
      data.alerts.slice(0, 5).forEach((alert, i) => {
        parts.push(`${i + 1}. [${levelText[alert.level]}] ${alert.title}: ${alert.description}`);
      });
    }

    return parts.join('\n') || '当前无活跃预警。';
  }

  generateFallbackResponse(query, data) {
    const alerts = data?.alerts || [];
    const alertStats = data?.alertStats || {};

    if (alerts.length === 0) {
      return '【预警专家】当前无活跃预警，城市运行正常。';
    }

    const levelText = { 1: '提示', 2: '预警', 3: '警告', 4: '严重' };
    const highAlerts = alerts.filter(a => a.level >= 3);

    let response = `【预警专家】当前有 ${alerts.length} 条活跃预警。`;

    if (highAlerts.length > 0) {
      response += `\n\n⚠️ 高优先级预警：`;
      highAlerts.slice(0, 3).forEach((alert, i) => {
        response += `\n${i + 1}. [${levelText[alert.level]}] ${alert.title}`;
        response += `\n   ${alert.description}`;
      });
    }

    return response;
  }
}

module.exports = new AlertAgent();
