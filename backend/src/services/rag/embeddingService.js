const axios = require('axios');
const apiConfig = require('../../config/api.config');

/**
 * Embedding 服务
 * 负责将文本转换为向量表示
 */
class EmbeddingService {
  constructor() {
    this.baseURL = apiConfig.modelscope.baseURL;
    this.apiKey = apiConfig.modelscope.apiKey;
    // 使用较小的 embedding 向量维度
    this.dimension = 384;
  }

  /**
   * 生成文本的向量表示
   * @param {string} text - 输入文本
   * @returns {Promise<Array>} 向量表示
   */
  async generateEmbedding(text) {
    // 如果没有 API Key，使用降级方案
    if (!this.apiKey) {
      return this.generateSimpleEmbedding(text);
    }

    try {
      // 尝试调用 ModelScope 的 embedding API
      // 注意：这里使用 chat 接口生成一个伪 embedding，因为 ModelScope 可能没有专门的 embedding 端点
      // 实际项目中可以使用专门的 embedding API（如 OpenAI 的 embedding API）
      const response = await this.generateEmbeddingViaLLM(text);
      return response;
    } catch (error) {
      console.warn('[Embedding] API 调用失败，使用降级方案:', error.message);
      return this.generateSimpleEmbedding(text);
    }
  }

  /**
   * 通过 LLM 生成 embedding（伪实现）
   * 实际应该使用专门的 embedding API
   */
  async generateEmbeddingViaLLM(text) {
    // 这是一个简化的实现
    // 实际项目中应该使用专门的 embedding 模型
    // 这里我们使用降级方案
    return this.generateSimpleEmbedding(text);
  }

  /**
   * 降级方案：简单的词频/哈希向量
   * 不依赖外部 API，基于文本特征生成向量
   * @param {string} text - 输入文本
   * @returns {Array} 向量表示
   */
  generateSimpleEmbedding(text) {
    // 预处理：提取中文关键词和数字
    const words = this.extractKeywords(text);

    // 初始化向量
    const vector = new Array(this.dimension).fill(0);

    // 为每个关键词生成特征
    words.forEach(word => {
      const hash = this.simpleHash(word);
      const position = hash % this.dimension;

      // 使用不同的哈希位置和权重来表示词汇
      vector[position] += 1;

      // 二次哈希，增加特征丰富度
      const hash2 = this.simpleHash(word + '_2');
      const position2 = hash2 % this.dimension;
      vector[position2] += 0.5;
    });

    // 归一化向量
    return this.normalizeVector(vector);
  }

  /**
   * 提取关键词（中文和数字）
   * @param {string} text - 输入文本
   * @returns {Array} 关键词列表
   */
  extractKeywords(text) {
    // 简单的分词：提取中文词组、数字、英文单词
    const patterns = [
      /[\u4e00-\u9fa5]{2,4}/g,  // 2-4个汉字
      /\d+(\.\d+)?/g,            // 数字
      /[a-zA-Z]{3,}/g            // 英文单词
    ];

    const words = [];
    patterns.forEach(pattern => {
      const matches = text.match(pattern) || [];
      words.push(...matches);
    });

    return words;
  }

  /**
   * 简单哈希函数
   * @param {string} str - 输入字符串
   * @returns {number} 哈希值
   */
  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0; // 转换为 32 位整数
    }
    return Math.abs(hash);
  }

  /**
   * 向量归一化
   * @param {Array} vector - 输入向量
   * @returns {Array} 归一化后的向量
   */
  normalizeVector(vector) {
    const norm = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    if (norm === 0) return vector;
    return vector.map(val => val / norm);
  }

  /**
   * 更新 API Key
   * @param {string} apiKey - 新的 API Key
   */
  updateApiKey(apiKey) {
    this.apiKey = apiKey;
  }
}

module.exports = new EmbeddingService();
