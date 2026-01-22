/**
 * 意图识别器
 * 基于关键词匹配识别用户查询的领域意图
 */
class IntentClassifier {
  constructor() {
    // 定义各领域的关键词
    this.domainKeywords = {
      traffic: [
        '交通', '路况', '拥堵', '车速', '事故', '道路', '车流', '堵车',
        '行驶', '通行', '信号灯', '红绿灯', '路口', '高速', '高架',
        '车', '驾驶', '运输', '出行'
      ],
      environment: [
        '环境', '空气', 'AQI', 'PM2.5', 'PM10', '污染', '天气',
        '温度', '湿度', '风速', '空气质量', '废气', '排放', '环保',
        '雾霾', '扬尘', '噪音'
      ],
      security: [
        '安防', '安全', '接警', '案件', '巡逻', '监控', '治安', '警情',
        '犯罪', '报警', '派出所', '警察', '抓捕', '嫌疑', '突发事件',
        '应急处置', '消防', '救援'
      ],
      energy: [
        '能源', '电力', '负荷', '用电', '用水', '燃气', '供水',
        '供电', '停电', '能耗', '节能', '新能源', '充电', '电网',
        '水电气', '能源消耗', '功耗'
      ],
      alert: [
        '预警', '警告', '异常', '风险', '紧急', '告警', '提醒',
        '注意', '响应', '预案', '突发事件', '应急处置', '联动',
        '指挥', '调度', '协调'
      ]
    };
  }

  /**
   * 对用户查询进行意图分类
   * @param {string} query - 用户查询文本
   * @returns {Object} 各领域的匹配分数 (0-1)
   */
  classify(query) {
    const lowerQuery = query.toLowerCase();
    const scores = {};

    // 计算每个领域的匹配分数
    for (const [domain, keywords] of Object.entries(this.domainKeywords)) {
      let matchCount = 0;
      let matchScore = 0;

      keywords.forEach(keyword => {
        if (lowerQuery.includes(keyword.toLowerCase())) {
          matchCount++;
          // 完全匹配的关键词权重更高
          matchScore += 0.4;
        }
      });

      // 限制最大分数为 1.0
      scores[domain] = Math.min(matchScore, 1.0);
    }

    console.log('[IntentClassifier] 意图分类结果:', scores);
    return scores;
  }

  /**
   * 获取主要意图（得分最高的领域）
   * @param {string} query - 用户查询文本
   * @returns {string} 主要领域
   */
  getPrimaryIntent(query) {
    const scores = this.classify(query);
    let primary = 'alert'; // 默认使用预警专家
    let maxScore = 0;

    for (const [domain, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        primary = domain;
      }
    }

    return primary;
  }

  /**
   * 获取所有相关领域（分数大于阈值的领域）
   * @param {string} query - 用户查询文本
   * @param {number} threshold - 分数阈值
   * @returns {Array} 相关领域列表
   */
  getRelevantDomains(query, threshold = 0.3) {
    const scores = this.classify(query);
    const relevant = [];

    for (const [domain, score] of Object.entries(scores)) {
      if (score >= threshold) {
        relevant.push(domain);
      }
    }

    // 如果没有匹配的领域，返回默认领域
    if (relevant.length === 0) {
      relevant.push('alert');
    }

    return relevant;
  }

  /**
   * 添加自定义关键词
   * @param {string} domain - 领域
   * @param {string|Array} keywords - 关键词或关键词列表
   */
  addKeywords(domain, keywords) {
    if (!this.domainKeywords[domain]) {
      this.domainKeywords[domain] = [];
    }

    const keywordArray = Array.isArray(keywords) ? keywords : [keywords];
    this.domainKeywords[domain].push(...keywordArray);
    console.log(`[IntentClassifier] 添加关键词到 ${domain}:`, keywordArray);
  }

  /**
   * 获取所有领域
   * @returns {Array} 领域列表
   */
  getDomains() {
    return Object.keys(this.domainKeywords);
  }
}

module.exports = new IntentClassifier();
