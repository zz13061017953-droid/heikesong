const vectorStore = require('./vectorStore');
const path = require('path');

/**
 * 知识库管理器
 * 负责加载和管理知识库数据
 */
class KnowledgeBase {
  constructor() {
    this.initialized = false;
    this.knowledgeData = {};
  }

  /**
   * 初始化知识库
   * 加载所有知识库文件并建立向量索引
   */
  async initialize() {
    if (this.initialized) {
      console.log('[KnowledgeBase] 已经初始化，跳过');
      return;
    }

    console.log('[KnowledgeBase] 开始加载知识库...');

    try {
      // 加载所有知识库文件
      this.knowledgeData = {
        traffic: this.loadKnowledgeFile('traffic.json'),
        environment: this.loadKnowledgeFile('environment.json'),
        security: this.loadKnowledgeFile('security.json'),
        energy: this.loadKnowledgeFile('energy.json'),
        emergency: this.loadKnowledgeFile('emergency.json')
      };

      // 初始化向量存储
      await vectorStore.initialize(this.knowledgeData);

      this.initialized = true;
      console.log('[KnowledgeBase] 知识库初始化完成');
    } catch (error) {
      console.error('[KnowledgeBase] 初始化失败:', error.message);
      // 即使失败也标记为已初始化，避免重复尝试
      this.initialized = true;
    }
  }

  /**
   * 加载单个知识库文件
   * @param {string} filename - 文件名
   * @returns {Array} 知识库数据
   */
  loadKnowledgeFile(filename) {
    try {
      const filePath = path.join(__dirname, `../../data/knowledge/${filename}`);
      const fs = require('fs');

      if (fs.existsSync(filePath)) {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        console.log(`[KnowledgeBase] 加载 ${filename}: ${data.length} 条`);
        return data;
      } else {
        console.warn(`[KnowledgeBase] 文件不存在: ${filename}`);
        return [];
      }
    } catch (error) {
      console.error(`[KnowledgeBase] 加载 ${filename} 失败:`, error.message);
      return [];
    }
  }

  /**
   * 检索相关知识
   * @param {string} query - 查询文本
   * @param {Object} intents - 意图分类结果
   * @param {number} topK - 返回前 K 个结果
   * @returns {Promise<Array>} 相关文档列表
   */
  async retrieve(query, intents = {}, topK = 3) {
    if (!this.initialized) {
      await this.initialize();
    }

    // 根据意图过滤相关领域
    const categories = this.getRelevantCategories(intents);

    // 如果有特定意图，优先检索相关领域
    if (categories.length > 0) {
      return await this.retrieveByCategories(query, categories, topK);
    }

    // 否则检索所有知识
    return await vectorStore.retrieve(query, topK);
  }

  /**
   * 根据意图获取相关领域
   * @param {Object} intents - 意图分类结果
   * @returns {Array} 相关领域列表
   */
  getRelevantCategories(intents) {
    const categoryMap = {
      traffic: 'traffic',
      environment: 'environment',
      security: 'security',
      energy: 'energy',
      alert: 'emergency'
    };

    const categories = [];
    for (const [intent, score] of Object.entries(intents)) {
      if (score > 0.3 && categoryMap[intent]) {
        categories.push(categoryMap[intent]);
      }
    }

    return categories;
  }

  /**
   * 按类别检索
   * @param {string} query - 查询文本
   * @param {Array} categories - 类别列表
   * @param {number} topK - 返回前 K 个结果
   * @returns {Promise<Array>} 相关文档列表
   */
  async retrieveByCategories(query, categories, topK) {
    // 这里简化处理，直接从向量存储检索
    // 实际可以优化为只检索特定类别的文档
    const results = await vectorStore.retrieve(query, topK * 2);

    // 优先返回匹配类别的结果
    const categoryResults = results.filter(r =>
      categories.includes(r.metadata.category)
    );

    if (categoryResults.length >= topK) {
      return categoryResults.slice(0, topK);
    }

    // 如果匹配的结果不够，补充其他结果
    return [...categoryResults, ...results.filter(r =>
      !categoryResults.includes(r)
    )].slice(0, topK);
  }

  /**
   * 添加新的知识文档
   * @param {string} text - 文档文本
   * @param {Object} metadata - 元数据
   */
  async addDocument(text, metadata) {
    await vectorStore.addDocument(text, metadata);
  }

  /**
   * 重新加载知识库
   */
  async reload() {
    this.initialized = false;
    vectorStore.clear();
    await this.initialize();
  }

  /**
   * 获取知识库统计信息
   * @returns {Object} 统计信息
   */
  getStats() {
    return {
      initialized: this.initialized,
      vectorStore: vectorStore.getStats(),
      categories: Object.keys(this.knowledgeData).reduce((acc, cat) => {
        acc[cat] = this.knowledgeData[cat]?.length || 0;
        return acc;
      }, {})
    };
  }
}

module.exports = new KnowledgeBase();
