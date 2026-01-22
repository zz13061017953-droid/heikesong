const BaseAgent = require('../agentBase');

const TRAFFIC_CONFIG = {
  name: '交通专家',
  category: 'traffic',
  expertise: ['交通', '路况', '拥堵', '车速', '事故', '道路', '车流', '堵车'],
  systemPrompt: `你是城市交通指挥专家。你的职责：
1. 分析实时交通数据和拥堵状况
2. 提供交通疏导建议
3. 预测交通趋势
4. 处理交通事故相关问题

回答时请引用实时数据，提供具体可行的建议。保持专业、简洁的风格。`
};

/**
 * 交通专家 Agent
 */
class TrafficAgent extends BaseAgent {
  constructor() {
    super(TRAFFIC_CONFIG);
  }

  extractRelevantData(data) {
    if (!data.traffic) return '当前暂无交通数据。';

    const { traffic } = data;
    return `【交通数据】
- 平均车速: ${traffic.averageSpeed?.toFixed(0) || 'N/A'} km/h
- 拥堵指数: ${traffic.congestionIndex?.toFixed(1) || 'N/A'}
- 当前事故: ${traffic.incidents || 0} 起
- 路网状况: 平通${traffic.roadStatus?.smooth || 0}%, 缓行${traffic.roadStatus?.slow || 0}%, 拥堵${traffic.roadStatus?.congested || 0}%
${traffic.hotspots?.length ? `- 拥堵热点: ${traffic.hotspots.map(h => `${h.name}(${h.speed}km/h)`).join(', ')}` : ''}`;
  }

  generateFallbackResponse(query, data) {
    const traffic = data?.traffic;
    if (!traffic) {
      return '当前暂无交通数据。';
    }

    const response = `【交通专家】
当前城市交通状况：主干道平均车速${traffic.averageSpeed?.toFixed(0) || 42}km/h，
拥堵指数${traffic.congestionIndex?.toFixed(1) || 1.8}，
活跃事故${traffic.incidents || 0}起。`;

    if (traffic.hotspots && traffic.hotspots.length > 0) {
      return `${response}建议重点关注 ${traffic.hotspots[0].name} 的拥堵情况。`;
    }

    return response;
  }
}

module.exports = new TrafficAgent();
