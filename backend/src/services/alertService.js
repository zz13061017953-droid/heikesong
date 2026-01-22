// 预警服务
class AlertService {
  constructor() {
    this.alerts = [];
    this.alertIdCounter = 1;
    this.acknowledgedAlerts = new Set();
  }

  // 预警规则配置
  alertRules = {
    traffic: {
      highCongestion: { threshold: 2.2, level: 3, title: '严重交通拥堵' },
      highIncidents: { threshold: 5, level: 2, title: '交通事故多发' }
    },
    environment: {
      highAQI: { threshold: 100, level: 3, title: '空气质量轻度污染' },
      veryHighAQI: { threshold: 150, level: 4, title: '空气质量中度污染' },
      highPM25: { threshold: 60, level: 2, title: 'PM2.5浓度偏高' }
    },
    security: {
      lowProcessingRate: { threshold: 95, level: 2, title: '案件处理率下降' },
      highIncidents: { threshold: 200, level: 3, title: '今日事件量激增' }
    },
    energy: {
      highPowerLoad: { threshold: 85, level: 3, title: '电力负荷过高' },
      veryHighPowerLoad: { threshold: 95, level: 4, title: '电力负荷告警' }
    }
  };

  // 检查预警
  checkAlerts(data) {
    const newAlerts = [];

    // 检查交通预警
    if (data.traffic.congestionIndex > this.alertRules.traffic.highCongestion.threshold) {
      const alert = this.createAlert('traffic', 'highCongestion', data.traffic);
      if (alert) newAlerts.push(alert);
    }
    if (data.traffic.incidents > this.alertRules.traffic.highIncidents.threshold) {
      const alert = this.createAlert('traffic', 'highIncidents', data.traffic);
      if (alert) newAlerts.push(alert);
    }

    // 检查环境预警
    if (data.environment.aqi > this.alertRules.environment.veryHighAQI.threshold) {
      const alert = this.createAlert('environment', 'veryHighAQI', data.environment);
      if (alert) newAlerts.push(alert);
    } else if (data.environment.aqi > this.alertRules.environment.highAQI.threshold) {
      const alert = this.createAlert('environment', 'highAQI', data.environment);
      if (alert) newAlerts.push(alert);
    }
    if (data.environment.pm25 > this.alertRules.environment.highPM25.threshold) {
      const alert = this.createAlert('environment', 'highPM25', data.environment);
      if (alert) newAlerts.push(alert);
    }

    // 检查安防预警
    if (data.security.processingRate < this.alertRules.security.lowProcessingRate.threshold) {
      const alert = this.createAlert('security', 'lowProcessingRate', data.security);
      if (alert) newAlerts.push(alert);
    }
    if (data.security.todayCases > this.alertRules.security.highIncidents.threshold) {
      const alert = this.createAlert('security', 'highIncidents', data.security);
      if (alert) newAlerts.push(alert);
    }

    // 检查能源预警
    if (data.energy.powerLoad > this.alertRules.energy.veryHighPowerLoad.threshold) {
      const alert = this.createAlert('energy', 'veryHighPowerLoad', data.energy);
      if (alert) newAlerts.push(alert);
    } else if (data.energy.powerLoad > this.alertRules.energy.highPowerLoad.threshold) {
      const alert = this.createAlert('energy', 'highPowerLoad', data.energy);
      if (alert) newAlerts.push(alert);
    }

    return newAlerts;
  }

  // 创建预警
  createAlert(category, ruleKey, currentData) {
    const rule = this.alertRules[category][ruleKey];
    const alertId = `${category}-${ruleKey}-${Date.now()}`;

    // 检查是否已存在相同的活跃预警
    const exists = this.alerts.some(a =>
      a.category === category &&
      a.ruleKey === ruleKey &&
      !this.acknowledgedAlerts.has(a.id)
    );
    if (exists) return null;

    const alert = {
      id: alertId,
      category,
      ruleKey,
      level: rule.level,
      title: rule.title,
      description: this.generateDescription(category, ruleKey, currentData),
      timestamp: new Date().toISOString(),
      acknowledged: false
    };

    this.alerts.push(alert);
    return alert;
  }

  // 生成预警描述
  generateDescription(category, ruleKey, data) {
    // 安全检查：确保数据存在
    if (!data) {
      return '检测到异常情况，请关注';
    }

    const descriptions = {
      traffic: {
        highCongestion: `当前拥堵指数 ${(data.congestionIndex || 0).toFixed(1)}，平均车速 ${(data.averageSpeed || 0).toFixed(0)} km/h`,
        highIncidents: `当前交通事故 ${data.incidents || 0} 起，超过正常水平`
      },
      environment: {
        highAQI: `当前AQI指数 ${data.aqi || 0}（${data.aqiLevel || '未知'}），建议减少户外活动`,
        veryHighAQI: `当前AQI指数 ${data.aqi || 0}（轻度污染），敏感人群应避免户外活动`,
        highPM25: `PM2.5浓度 ${data.pm25 || 0} μg/m³，超过标准值`
      },
      security: {
        lowProcessingRate: `当前案件处理率 ${data.processingRate || 0}%，低于标准`,
        highIncidents: `今日接警 ${data.todayCases || 0} 起，较平时显著增加`
      },
      energy: {
        highPowerLoad: `当前电力负荷 ${data.powerLoad || 0}%，接近警戒线`,
        veryHighPowerLoad: `当前电力负荷 ${data.powerLoad || 0}%，已超过警戒线，需立即关注`
      }
    };
    return descriptions[category]?.[ruleKey] || '检测到异常情况，请关注';
  }

  // 获取活跃预警
  getActiveAlerts() {
    return this.alerts.filter(alert => !this.acknowledgedAlerts.has(alert.id));
  }

  // 获取所有预警
  getAllAlerts() {
    return this.alerts;
  }

  // 确认预警
  acknowledgeAlert(alertId) {
    this.acknowledgedAlerts.add(alertId);
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
      alert.acknowledgedAt = new Date().toISOString();
    }
  }

  // 获取预警统计
  getAlertStats() {
    const activeAlerts = this.getActiveAlerts();
    return {
      total: activeAlerts.length,
      byLevel: {
        1: activeAlerts.filter(a => a.level === 1).length,
        2: activeAlerts.filter(a => a.level === 2).length,
        3: activeAlerts.filter(a => a.level === 3).length,
        4: activeAlerts.filter(a => a.level === 4).length
      },
      byCategory: {
        traffic: activeAlerts.filter(a => a.category === 'traffic').length,
        environment: activeAlerts.filter(a => a.category === 'environment').length,
        security: activeAlerts.filter(a => a.category === 'security').length,
        energy: activeAlerts.filter(a => a.category === 'energy').length
      }
    };
  }

  // 清理过期预警
  cleanupAlerts() {
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    this.alerts = this.alerts.filter(alert => {
      const alertTime = new Date(alert.timestamp).getTime();
      return alertTime > oneHourAgo || !this.acknowledgedAlerts.has(alert.id);
    });
  }
}

module.exports = new AlertService();
