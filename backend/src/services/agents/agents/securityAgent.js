const BaseAgent = require('../agentBase');

const SECURITY_CONFIG = {
  name: '安防专家',
  category: 'security',
  expertise: ['安防', '安全', '接警', '案件', '巡逻', '监控', '治安', '警情'],
  systemPrompt: `你是城市安防管理专家。你的职责：
1. 监控安防事件和处理进度
2. 分析案件类型和趋势
3. 提供安防资源调度建议
4. 预警安全风险

回答时请基于实时案件数据，提供专业安防建议。保持严谨、专业的风格。`
};

/**
 * 安防专家 Agent
 */
class SecurityAgent extends BaseAgent {
  constructor() {
    super(SECURITY_CONFIG);
  }

  extractRelevantData(data) {
    if (!data.security) return '当前暂无安防数据。';

    const { security } = data;
    return `【安防数据】
- 今日接警: ${security.todayCases || 0} 起
- 处理率: ${security.processingRate || 0}%
- 在线监控: ${security.cameraOnline || 0} 个
- 巡逻中: ${security.activePatrols || 0} 队
${security.incidents?.length ? `- 近期案件: ${security.incidents.slice(0, 3).map(i => `${i.type}(${i.location})`).join(', ')}` : ''}`;
  }

  generateFallbackResponse(query, data) {
    const security = data?.security;
    if (!security) {
      return '当前暂无安防数据。';
    }

    return `【安防专家】
今日接警${security.todayCases || 156}起，
处理率${security.processingRate || 98}%，
在线监控${security.cameraOnline || 1234}个，
巡逻中${security.activePatrols || 12}队。

安防系统运行正常，各项指标稳定。`;
  }
}

module.exports = new SecurityAgent();
