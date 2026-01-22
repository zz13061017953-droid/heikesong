const embeddingService = require('./embeddingService');

/**
 * 简单向量存储实现
 * 使用内存存储，无需外部向量数据库
 */
class SimpleVectorStore {
  constructor() {
    this.documents = [];
    this.indexed = false;
  }

  /**
   * 初始化知识库
   * @param {Object} knowledgeData - 知识库数据 { category: [{ text, metadata }] }
   */
  async initialize(knowledgeData) {
    console.log('[VectorStore] 开始初始化知识库...');

    const startTime = Date.now();
    let count = 0;

    for (const [category, docs] of Object.entries(knowledgeData)) {
      if (Array.isArray(docs)) {
        for (const doc of docs) {
          if (doc.text) {
            await this.addDocument(doc.text, {
              category,
              ...doc.metadata
            });
            count++;
          }
        }
      }
    }

    this.indexed = true;
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`[VectorStore] 知识库初始化完成，共 ${count} 条文档，耗时 ${duration}s`);
  }

  /**
   * 添加文档到向量存储
   * @param {string} text - 文档文本
   * @param {Object} metadata - 元数据
   */
  async addDocument(text, metadata = {}) {
    try {
      const embedding = await embeddingService.generateEmbedding(text);
      this.documents.push({
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        text,
        embedding,
        metadata
      });
    } catch (error) {
      console.error('[VectorStore] 添加文档失败:', error.message);
    }
  }

  /**
   * 检索相关文档
   * @param {string} query - 查询文本
   * @param {number} topK - 返回前 K 个结果
   * @param {number} threshold - 相似度阈值
   * @returns {Array} 相关文档列表
   */
  async retrieve(query, topK = 3, threshold = 0.3) {
    if (!this.indexed) {
      console.warn('[VectorStore] 知识库未初始化');
      return [];
    }

    try {
      const queryEmbedding = await embeddingService.generateEmbedding(query);

      // 计算相似度
      const results = this.documents.map(doc => ({
        ...doc,
        score: this.cosineSimilarity(queryEmbedding, doc.embedding)
      }));

      // 过滤和排序
      return results
        .filter(r => r.score >= threshold)
        .sort((a, b) => b.score - a.score)
        .slice(0, topK);
    } catch (error) {
      console.error('[VectorStore] 检索失败:', error.message);
      return [];
    }
  }

  /**
   * 余弦相似度计算
   * @param {Array} vecA - 向量 A
   * @param {Array} vecB - 向量 B
   * @returns {number} 相似度 (0-1)
   */
  cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * 获取统计信息
   * @returns {Object} 统计信息
   */
  getStats() {
    return {
      totalDocuments: this.documents.length,
      indexed: this.indexed,
      categories: [...new Set(this.documents.map(d => d.metadata.category))]
    };
  }

  /**
   * 清空向量存储
   */
  clear() {
    this.documents = [];
    this.indexed = false;
    console.log('[VectorStore] 向量存储已清空');
  }
}

module.exports = new SimpleVectorStore();
