// 城市运行数据服务
class DataService {
  constructor() {
    this.data = this.getInitialData();
  }

  // 四舍五入到小数点后两位
  roundToTwo(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  getInitialData() {
    return {
      // 交通数据
      traffic: {
        averageSpeed: 42,
        congestionIndex: 1.8,
        incidents: 3,
        roadStatus: {
          smooth: 85,
          slow: 10,
          congested: 5
        },
        hotspots: [
          { name: '中山路-建设大道', status: 'congested', speed: 15, delay: 12 },
          { name: '解放大道-武珞路', status: 'slow', speed: 25, delay: 5 },
          { name: '长江大桥', status: 'smooth', speed: 55, delay: 0 }
        ],
        trends: this.generateTrend(24, 30, 55)
      },

      // 环境数据
      environment: {
        aqi: 78,
        aqiLevel: '良',
        pm25: 35,
        pm10: 58,
        temperature: 26,
        humidity: 65,
        windSpeed: 3.2,
        windDirection: '东北风',
        noise: 58,
        trends: {
          aqi: this.generateTrend(24, 40, 120),
          pm25: this.generateTrend(24, 20, 80),
          temperature: this.generateTrend(24, 22, 30)
        }
      },

      // 安防数据
      security: {
        todayCases: 156,
        processedCases: 153,
        processingRate: 98,
        activePatrols: 42,
        cameraOnline: 1258,
        cameraOffline: 15,
        incidents: [
          { type: '交通事故', count: 23, trend: '+5%' },
          { type: '治安事件', count: 45, trend: '-2%' },
          { type: '消防报警', count: 8, trend: '0%' },
          { type: '市民求助', count: 80, trend: '+12%' }
        ],
        trends: this.generateTrend(24, 5, 20)
      },

      // 能源数据
      energy: {
        powerUsage: 4580,
        powerLoad: 78,
        waterUsage: 125000,
        gasUsage: 89000,
        trends: {
          power: this.generateTrend(24, 3000, 6000),
          water: this.generateTrend(24, 80000, 150000)
        }
      },

      // 人口流动数据
      population: {
        totalPopulation: 11200000,
        activePopulation: 7200000,
        inflow: 125000,
        outflow: 98000,
        hotAreas: [
          { name: '江汉路', density: 'high', trend: '+15%' },
          { name: '光谷广场', density: 'high', trend: '+8%' },
          { name: '武昌火车站', density: 'medium', trend: '+3%' }
        ]
      },

      // 更新时间
      lastUpdate: new Date().toISOString()
    };
  }

  // 生成趋势数据 - 四舍五入到两位小数
  generateTrend(count, min, max) {
    const data = [];
    let value = (min + max) / 2;
    for (let i = 0; i < count; i++) {
      value += (Math.random() - 0.5) * (max - min) * 0.2;
      value = Math.max(min, Math.min(max, value));
      data.push(this.roundToTwo(value));
    }
    return data;
  }

  getCurrentData() {
    return this.data;
  }

  updateData() {
    // 模拟实时数据变化 - 所有数值四舍五入到两位小数
    this.data.traffic.averageSpeed = this.roundToTwo(this.vary(this.data.traffic.averageSpeed, 35, 55));
    this.data.traffic.congestionIndex = this.roundToTwo(this.vary(this.data.traffic.congestionIndex, 1.2, 2.5));
    this.data.environment.aqi = this.roundToTwo(this.vary(this.data.environment.aqi, 40, 120));
    this.data.environment.pm25 = this.roundToTwo(this.vary(this.data.environment.pm25, 20, 80));
    this.data.environment.temperature = this.roundToTwo(this.vary(this.data.environment.temperature, 22, 30));
    this.data.security.todayCases += Math.random() > 0.7 ? 1 : 0;
    this.data.security.processedCases = Math.min(
      this.data.security.todayCases,
      this.data.security.processedCases + (Math.random() > 0.5 ? 1 : 0)
    );
    this.data.security.processingRate = this.roundToTwo(
      (this.data.security.processedCases / this.data.security.todayCases) * 100
    );
    this.data.energy.powerUsage = this.roundToTwo(this.vary(this.data.energy.powerUsage, 3000, 6000));
    this.data.energy.powerLoad = this.roundToTwo((this.data.energy.powerUsage / 6000) * 100);

    // 更新趋势数据
    this.updateTrends();
    this.data.lastUpdate = new Date().toISOString();
  }

  vary(value, min, max) {
    const change = (Math.random() - 0.5) * (max - min) * 0.1;
    return Math.max(min, Math.min(max, value + change));
  }

  updateTrends() {
    // 移除旧数据，添加新数据 - 四舍五入到两位小数
    const updateTrend = (trend) => {
      trend.shift();
      const newValue = trend[trend.length - 1] + (Math.random() - 0.5) * 10;
      trend.push(this.roundToTwo(newValue));
    };

    updateTrend(this.data.traffic.trends);
    updateTrend(this.data.environment.trends.aqi);
    updateTrend(this.data.environment.trends.pm25);
    updateTrend(this.data.environment.trends.temperature);
    updateTrend(this.data.security.trends);
    updateTrend(this.data.energy.trends.power);
    updateTrend(this.data.energy.trends.water);
  }
}

module.exports = new DataService();
