const IntentClassifier = require('./intentClassifier');
const TrafficAgent = require('./agents/trafficAgent');
const EnvironmentAgent = require('./agents/environmentAgent');
const SecurityAgent = require('./agents/securityAgent');
const EnergyAgent = require('./agents/energyAgent');
const AlertAgent = require('./agents/alertAgent');
const knowledgeBase = require('../rag/knowledgeBase');

/**
 * Agent 编排器
 * 负责协调多个 Agent 的协作，处理用户查询
 */
class AgentOrchestrator {
  constructor() {
    this.agents = {
      traffic: TrafficAgent,
      environment: EnvironmentAgent,
      security: SecurityAgent,
      energy: EnergyAgent,
      alert: AlertAgent
    };
    this.intentClassifier = IntentClassifier;
    this.initialized = false;
  }

  /**
   * 初始化编排器
   */
  async initialize() {
    if (this.initialized) return;

    console.log('[Orchestrator] 初始化 Agent 编排器...');
    await knowledgeBase.initialize();
    this.initialized = true;
    console.log('[Orchestrator] Agent 编排器初始化完成');
  }

  /**
   * 处理用户查询
   * @param {string} query - 用户查询文本
   * @param {Object} context - 上下文数据
   * @returns {Promise<Object>} 处理结果
   */
  async processQuery(query, context = {}) {
    // 确保已初始化
    if (!this.initialized) {
      await this.initialize();
    }

    console.log('[Orchestrator] 处理查询:', query);

    try {
      // 1. 意图识别
      const intents = this.intentClassifier.classify(query);
      console.log('[Orchestrator] 意图分类:', intents);

      // 2. 检索相关知识
      const relevantDocs = await knowledgeBase.retrieve(query, intents);
      console.log('[Orchestrator] 检索到', relevantDocs.length, '条相关知识');

      // 3. Agent 分发和执行
      const agentResponses = await this.dispatchToAgents(
        query,
        intents,
        context,
        relevantDocs
      );

      // 4. 结果聚合
      const finalResponse = this.aggregateResponses(agentResponses);

      return {
        response: finalResponse.text,
        agents: finalResponse.agents,
        sources: relevantDocs.map(d => d.metadata),
        confidence: finalResponse.confidence,
        usedKnowledge: relevantDocs.length > 0
      };
    } catch (error) {
      console.error('[Orchestrator] 处理查询失败:', error);
      // 返回错误响应
      return {
        response: '抱歉，处理您的请求时出现了错误。请稍后再试。',
        agents: ['alert'],
        sources: [],
        confidence: 0,
        usedKnowledge: false,
        error: error.message
      };
    }
  }

  /**
   * 将查询分发到相关 Agent
   * @param {string} query - 用户查询
   * @param {Object} intents - 意图分类
   * @param {Object} context - 上下文
   * @param {Array} knowledge - 相关知识
   * @returns {Promise<Array>} Agent 响应列表
   */
  async dispatchToAgents(query, intents, context, knowledge) {
    // 获取相关领域（分数 > 0.3）
    const relevantDomains = Object.keys(intents).filter(
      domain => intents[domain] > 0.3
    );

    console.log('[Orchestrator] 相关领域:', relevantDomains);

    // 如果没有匹配的领域，使用默认 Agent（预警专家）
    const domains = relevantDomains.length > 0 ? relevantDomains : ['alert'];

    // 单领域：直接处理
    if (domains.length === 1) {
      const domain = domains[0];
      const response = await this.agents[domain].process(
        query,
        context,
        knowledge
      );
      return [{ agent: domain, ...response }];
    }

    // 多领域：并行处理
    const promises = domains.map(domain =>
      this.agents[domain].process(query, context, knowledge)
    );

    const results = await Promise.all(promises);
    return results.map((r, i) => ({ agent: domains[i], ...r }));
  }

  /**
   * 聚合多个 Agent 的响应
   * @param {Array} responses - Agent 响应列表
   * @returns {Object} 聚合后的响应
   */
  aggregateResponses(responses) {
    if (!responses || responses.length === 0) {
      return {
        text: '抱歉，我暂时无法回答这个问题。',
        agents: [],
        confidence: 0
      };
    }

    // 单个 Agent 响应
    if (responses.length === 1) {
      return {
        text: responses[0].text,
        agents: [responses[0].agent],
        confidence: responses[0].confidence
      };
    }

    // 多 Agent 协作响应
    const agentNames = {
      traffic: '交通',
      environment: '环境',
      security: '安防',
      energy: '能源',
      alert: '预警'
    };

    const aggregatedText = responses.map(r => {
      const agentName = agentNames[r.agent] || r.agent;
      return `【${agentName}专家】\n${r.text}`;
    }).join('\n\n');

    return {
      text: aggregatedText,
      agents: responses.map(r => r.agent),
      confidence: Math.max(...responses.map(r => r.confidence))
    };
  }

  /**
   * 获取编排器状态
   * @returns {Object} 状态信息
   */
  getStatus() {
    return {
      initialized: this.initialized,
      agents: Object.keys(this.agents),
      knowledgeBase: knowledgeBase.getStats()
    };
  }

  /**
   * 重新初始化
   */
  async reload() {
    this.initialized = false;
    await knowledgeBase.reload();
    await this.initialize();
  }
}

module.exports = new AgentOrchestrator();
