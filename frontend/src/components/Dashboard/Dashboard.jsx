import { useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import { Activity, Droplets, Wind, Thermometer, Shield, Zap, Users, AlertTriangle } from 'lucide-react';
import './Dashboard.css';

const Dashboard = ({ data, alertStats }) => {
  // 添加调试日志
  useEffect(() => {
    console.log('[Dashboard] 数据更新:', data);
  }, [data]);

  if (!data) {
    return (
      <div className="dashboard loading">
        <div className="loading-spinner"></div>
        <p>正在加载数据...</p>
      </div>
    );
  }

  // 生成时间轴标签
  const generateTimeLabels = (count) => {
    const labels = [];
    const now = new Date();
    for (let i = count - 1; i >= 0; i--) {
      const time = new Date(now - i * 60 * 60 * 1000);
      labels.push(`${time.getHours()}:00`);
    }
    return labels;
  };

  // 交通趋势图配置 - 添加key强制重新渲染
  const trafficTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0,0,0,0.8)',
      borderColor: '#3b82f6',
      textStyle: { color: '#fff' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: generateTimeLabels(24),
      axisLine: { lineStyle: { color: '#4b5563' } },
      axisLabel: { color: '#9ca3af' }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#4b5563' } },
      axisLabel: { color: '#9ca3af' },
      splitLine: { lineStyle: { color: '#374151' } }
    },
    series: [{
      name: '平均车速',
      type: 'line',
      smooth: true,
      data: data.traffic.trends,
      lineStyle: { color: '#3b82f6', width: 3 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
            { offset: 1, color: 'rgba(59, 130, 246, 0.05)' }
          ]
        }
      },
      itemStyle: { color: '#3b82f6' }
    }]
  };

  // 环境趋势图配置
  const environmentTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0,0,0,0.8)',
      borderColor: '#10b981',
      textStyle: { color: '#fff' }
    },
    legend: {
      data: ['AQI', 'PM2.5', '温度'],
      textStyle: { color: '#9ca3af' },
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: generateTimeLabels(24),
      axisLine: { lineStyle: { color: '#4b5563' } },
      axisLabel: { color: '#9ca3af' }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#4b5563' } },
      axisLabel: { color: '#9ca3af' },
      splitLine: { lineStyle: { color: '#374151' } }
    },
    series: [
      {
        name: 'AQI',
        type: 'line',
        smooth: true,
        data: data.environment.trends.aqi,
        lineStyle: { color: '#10b981', width: 2 },
        itemStyle: { color: '#10b981' }
      },
      {
        name: 'PM2.5',
        type: 'line',
        smooth: true,
        data: data.environment.trends.pm25,
        lineStyle: { color: '#f59e0b', width: 2 },
        itemStyle: { color: '#f59e0b' }
      },
      {
        name: '温度',
        type: 'line',
        smooth: true,
        data: data.environment.trends.temperature,
        lineStyle: { color: '#ef4444', width: 2 },
        itemStyle: { color: '#ef4444' }
      }
    ]
  };

  // 安防趋势图配置
  const securityTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0,0,0,0.8)',
      borderColor: '#8b5cf6',
      textStyle: { color: '#fff' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: generateTimeLabels(24),
      axisLine: { lineStyle: { color: '#4b5563' } },
      axisLabel: { color: '#9ca3af' }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#4b5563' } },
      axisLabel: { color: '#9ca3af' },
      splitLine: { lineStyle: { color: '#374151' } }
    },
    series: [{
      name: '事件数',
      type: 'bar',
      data: data.security.trends,
      itemStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#8b5cf6' },
            { offset: 1, color: '#6d28d9' }
          ]
        }
      }
    }]
  };

  // 能源趋势图配置
  const energyTrendOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0,0,0,0.8)',
      borderColor: '#f59e0b',
      textStyle: { color: '#fff' }
    },
    legend: {
      data: ['电力负荷', '用水量'],
      textStyle: { color: '#9ca3af' },
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: generateTimeLabels(24),
      axisLine: { lineStyle: { color: '#4b5563' } },
      axisLabel: { color: '#9ca3af' }
    },
    yAxis: [
      {
        type: 'value',
        name: '电力(MW)',
        axisLine: { lineStyle: { color: '#4b5563' } },
        axisLabel: { color: '#9ca3af' },
        splitLine: { lineStyle: { color: '#374151' } }
      },
      {
        type: 'value',
        name: '用水(吨)',
        axisLine: { lineStyle: { color: '#4b5563' } },
        axisLabel: { color: '#9ca3af' },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: '电力负荷',
        type: 'line',
        smooth: true,
        data: data.energy.trends.power,
        lineStyle: { color: '#f59e0b', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(245, 158, 11, 0.3)' },
              { offset: 1, color: 'rgba(245, 158, 11, 0.05)' }
            ]
          }
        },
        itemStyle: { color: '#f59e0b' }
      },
      {
        name: '用水量',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: data.energy.trends.water.map(v => v / 1000), // 转换为千吨
        lineStyle: { color: '#06b6d4', width: 2 },
        itemStyle: { color: '#06b6d4' }
      }
    ]
  };

  // 获取AQI等级颜色
  const getAQIColor = (aqi) => {
    if (aqi <= 50) return '#10b981';
    if (aqi <= 100) return '#f59e0b';
    if (aqi <= 150) return '#f97316';
    return '#ef4444';
  };

  return (
    <div className="dashboard">
      {/* 顶部KPI卡片 */}
      <div className="kpi-cards">
        <div className="kpi-card traffic">
          <div className="kpi-icon"><Activity /></div>
          <div className="kpi-content">
            <span className="kpi-label">交通状况</span>
            <span className="kpi-value">{data.traffic.averageSpeed.toFixed(0)} km/h</span>
            <span className="kpi-sub">拥堵指数: {data.traffic.congestionIndex.toFixed(1)}</span>
          </div>
        </div>

        <div className="kpi-card environment">
          <div className="kpi-icon"><Wind /></div>
          <div className="kpi-content">
            <span className="kpi-label">空气质量</span>
            <span className="kpi-value" style={{ color: getAQIColor(data.environment.aqi) }}>
              {data.environment.aqi} - {data.environment.aqiLevel}
            </span>
            <span className="kpi-sub">PM2.5: {data.environment.pm25} μg/m³</span>
          </div>
        </div>

        <div className="kpi-card security">
          <div className="kpi-icon"><Shield /></div>
          <div className="kpi-content">
            <span className="kpi-label">安防事件</span>
            <span className="kpi-value">{data.security.todayCases}</span>
            <span className="kpi-sub">处理率: {data.security.processingRate}%</span>
          </div>
        </div>

        <div className="kpi-card energy">
          <div className="kpi-icon"><Zap /></div>
          <div className="kpi-content">
            <span className="kpi-label">电力负荷</span>
            <span className="kpi-value" style={{ color: data.energy.powerLoad > 85 ? '#ef4444' : '#10b981' }}>
              {data.energy.powerLoad}%
            </span>
            <span className="kpi-sub">{data.energy.powerUsage} MW</span>
          </div>
        </div>

        <div className="kpi-card population">
          <div className="kpi-icon"><Users /></div>
          <div className="kpi-content">
            <span className="kpi-label">实时人口</span>
            <span className="kpi-value">{(data.population.activePopulation / 10000).toFixed(0)}万</span>
            <span className="kpi-sub">净流入: {((data.population.inflow - data.population.outflow) / 1000).toFixed(0)}k</span>
          </div>
        </div>
      </div>

      {/* 图表区域 */}
      <div className="charts-grid">
        {/* 交通趋势 */}
        <div className="chart-card">
          <h3 className="chart-title">
            <Activity size={18} />
            交通流量趋势 (24小时)
          </h3>
          <ReactECharts
            option={trafficTrendOption}
            style={{ height: '200px' }}
            key={`traffic-${data?.lastUpdate || 'init'}`}
          />
          <div className="chart-info">
            <span>平均车速: {data.traffic.averageSpeed.toFixed(0)} km/h</span>
            <span>事故数: {data.traffic.incidents}</span>
          </div>
        </div>

        {/* 环境监测 */}
        <div className="chart-card">
          <h3 className="chart-title">
            <Wind size={18} />
            环境质量监测
          </h3>
          <ReactECharts
            option={environmentTrendOption}
            style={{ height: '200px' }}
            key={`env-${data?.lastUpdate || 'init'}`}
          />
          <div className="chart-info">
            <span>温度: {data.environment.temperature}°C</span>
            <span>湿度: {data.environment.humidity}%</span>
            <span>风速: {data.environment.windSpeed} m/s</span>
          </div>
        </div>

        {/* 安防态势 */}
        <div className="chart-card">
          <h3 className="chart-title">
            <Shield size={18} />
            安防事件统计
          </h3>
          <ReactECharts
            option={securityTrendOption}
            style={{ height: '200px' }}
            key={`security-${data?.lastUpdate || 'init'}`}
          />
          <div className="chart-info">
            <span>在线监控: {data.security.cameraOnline}</span>
            <span>巡逻中: {data.security.activePatrols}</span>
          </div>
        </div>

        {/* 能源消耗 */}
        <div className="chart-card">
          <h3 className="chart-title">
            <Zap size={18} />
            能源消耗趋势
          </h3>
          <ReactECharts
            option={energyTrendOption}
            style={{ height: '200px' }}
            key={`energy-${data?.lastUpdate || 'init'}`}
          />
          <div className="chart-info">
            <span>电力: {data.energy.powerUsage} MW</span>
            <span>用水: {(data.energy.waterUsage / 1000).toFixed(0)}kt</span>
          </div>
        </div>
      </div>

      {/* 事件类型分布 */}
      <div className="incidents-panel">
        <h3 className="panel-title">
          <AlertTriangle size={18} />
          今日事件分类
        </h3>
        <div className="incidents-grid">
          {data.security.incidents.map((incident, index) => (
            <div key={index} className="incident-item">
              <span className="incident-type">{incident.type}</span>
              <span className="incident-count">{incident.count}</span>
              <span className={`incident-trend ${incident.trend.startsWith('+') ? 'up' : incident.trend.startsWith('-') ? 'down' : 'stable'}`}>
                {incident.trend}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
