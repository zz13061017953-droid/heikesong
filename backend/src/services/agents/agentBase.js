const modelscopeService = require('../../services/modelscopeService');

/**
 * Agent 基类
 * 定义所有 Agent 的通用行为和处理流程
 */
class BaseAgent {
  constructor(config) {
    this.name = config.name;
    this.category = config.category;
    this.expertise = config.expertise || [];
    this.systemPrompt = config.systemPrompt || '';
  }

  /**
   * 处理查询
   * @param {string} query - 用户查询
   * @param {Object} context - 上下文数据
   * @param {Array} knowledge - 相关知识
   * @returns {Promise<Object>} 处理结果
   */
  async process(query, context = {}, knowledge = []) {
    console.log(`[${this.name}] 处理查询:`, query);

    try {
      // 构建 RAG 增强提示
      const enhancedPrompt = this.buildEnhancedPrompt(query, context, knowledge);

      // 调用 LLM
      const response = await this.callLLM(enhancedPrompt);

      return {
        text: response,
        confidence: this.calculateConfidence(response, knowledge),
        usedKnowledge: knowledge.length > 0
      };
    } catch (error) {
      console.error(`[${this.name}] 处理失败:`, error.message);
      return this.getFallbackResponse(query, context);
    }
  }

  /**
   * 构建 RAG 增强提示
   * @param {string} query - 用户查询
   * @param {Object} context - 上下文数据
   * @param {Array} knowledge - 相关知识
   * @returns {string} 增强后的提示
   */
  buildEnhancedPrompt(query, context, knowledge) {
    let prompt = this.systemPrompt + '\n\n';

    // 添加实时数据
    if (context.data) {
      prompt += '【实时数据】\n';
      prompt += this.extractRelevantData(context.data) + '\n\n';
    }

    // 添加知识库内容
    if (knowledge && knowledge.length > 0) {
      prompt += '【相关知识】\n';
      knowledge.forEach((doc, i) => {
        prompt += `${i + 1}. ${doc.text}\n`;
        if (doc.metadata.source) {
          prompt += `   来源: ${doc.metadata.source}\n`;
        }
      });
      prompt += '\n';
    }

    prompt += `【用户问题】\n${query}\n\n`;
    prompt += '请基于以上实时数据和专业知识，给出准确的回答。';

    return prompt;
  }

  /**
   * 提取相关的实时数据
   * 子类可以重写此方法以提取特定领域的数据
   * @param {Object} data - 完整数据
   * @returns {string} 格式化的相关数据
   */
  extractRelevantData(data) {
    // 默认返回所有数据
    return JSON.stringify(data, null, 2);
  }

  /**
   * 调用 LLM
   * @param {string} prompt - 提示文本
   * @returns {Promise<string>} LLM 响应
   */
  async callLLM(prompt) {
    const messages = [
      { role: 'system', content: this.systemPrompt },
      { role: 'user', content: prompt }
    ];

    try {
      const response = await modelscopeService.chat(messages, {
        temperature: 0.7,
        maxTokens: 1500
      });
      return response.choices[0].message.content;
    } catch (error) {
      console.error(`[${this.name}] LLM 调用失败:`, error.message);
      throw error;
    }
  }

  /**
   * 计算置信度
   * @param {string} response - 响应文本
   * @param {Array} knowledge - 使用的知识
   * @returns {number} 置信度 (0-1)
   */
  calculateConfidence(response, knowledge) {
    let confidence = 0.5;

    // 如果使用了知识库，提高置信度
    if (knowledge.length > 0) {
      confidence += 0.2;
    }

    // 根据响应长度调整
    if (response.length > 50) {
      confidence += 0.1;
    }

    // 根据响应质量调整
    const qualityIndicators = ['建议', '分析', '根据', '数据显示', '趋势'];
    const hasQualityIndicator = qualityIndicators.some(indicator =>
      response.includes(indicator)
    );
    if (hasQualityIndicator) {
      confidence += 0.2;
    }

    return Math.min(confidence, 1.0);
  }

  /**
   * 获取降级响应
   * 当 LLM 不可用时使用
   * @param {string} query - 用户查询
   * @param {Object} context - 上下文数据
   * @returns {Object} 降级响应
   */
  getFallbackResponse(query, context) {
    const data = context.data;
    const fallbackText = this.generateFallbackResponse(query, data);

    return {
      text: fallbackText,
      confidence: 0.5,
      usedKnowledge: false
    };
  }

  /**
   * 生成降级响应
   * 子类应该重写此方法
   * @param {string} query - 用户查询
   * @param {Object} data - 实时数据
   * @returns {string} 降级响应文本
   */
  generateFallbackResponse(query, data) {
    return `抱歉，我暂时无法处理这个问题。请稍后再试。`;
  }

  /**
   * 检查查询是否匹配该 Agent 的专业领域
   * @param {string} query - 用户查询
   * @returns {boolean} 是否匹配
   */
  matchesExpertise(query) {
    const lowerQuery = query.toLowerCase();
    return this.expertise.some(keyword =>
      lowerQuery.includes(keyword.toLowerCase())
    );
  }
}

module.exports = BaseAgent;
