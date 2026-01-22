# 城市运行智能指挥中心

魔珐星云黑客松 - AI创意灵感交互赛道项目

## 项目简介

基于魔珐星云平台的城市运行智能指挥中心，通过具身智能数字人实现：
- 实时数据监控与可视化展示
- 智能预警播报与异常提醒
- 数据分析与决策建议
- 自然语言交互问答

## 技术栈

### 前端
- React 18 + Vite
- ECharts 数据可视化
- WebSocket 实时通信
- Web Speech API 语音交互

### 后端
- Node.js + Express
- WebSocket 服务器
- 模拟数据服务

## 项目结构

```
hackathon-command-center/
├── frontend/              # 前端项目
│   ├── src/
│   │   ├── components/    # 组件
│   │   │   ├── Dashboard/     # 数据大屏
│   │   │   ├── DigitalHuman/  # 数字人组件
│   │   │   ├── AlertPanel/    # 预警面板
│   │   │   └── ControlPanel/  # 控制面板
│   │   ├── hooks/         # 自定义Hooks
│   │   └── App.jsx        # 主应用
│   └── package.json
├── backend/               # 后端项目
│   ├── src/
│   │   ├── index.js       # 服务器入口
│   │   └── services/      # 业务服务
│   └── package.json
└── README.md
```

## 快速开始

### 1. 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 2. 启动后端服务

```bash
cd backend
npm start
```

后端服务将运行在 http://localhost:3001

### 3. 启动前端服务

```bash
cd frontend
npm run dev
```

前端服务将运行在 http://localhost:5173

## 功能说明

### 1. 数据大屏
- 实时交通数据监控
- 环境质量监测
- 安防事件统计
- 能源消耗趋势
- 人口流动分析

### 2. 数字人交互
- 三种角色模式：指挥官、分析师、助理
- 语音输入识别
- 文字播报（TTS）
- 快捷指令按钮

### 3. 预警系统
- 四级预警：信息、预警、紧急、严重
- 自动预警播报
- 预警确认处理
- 分类统计展示

### 4. 控制面板
- 角色切换
- 快捷操作
- 系统状态监控

## 魔珐星云SDK集成（待实现）

当前项目使用浏览器内置的Web Speech API作为语音服务临时方案。

正式集成需要：
1. 申请魔珐星云开发者账号
2. 获取API密钥
3. 安装官方SDK
4. 配置数字人形象
5. 集成语音服务

## 开发计划

- [x] 基础项目搭建
- [x] 数据可视化大屏
- [x] 预警系统
- [x] 基础数字人界面
- [x] WebSocket实时通信
- [ ] 魔珐星云SDK集成
- [ ] 高级数据分析
- [ ] 决策建议系统

## 注意事项

1. 需要使用Chrome浏览器以获得最佳语音识别体验
2. 后端服务需要先启动，前端才能正常连接
3. 数据为模拟数据，实际应用需接入真实数据源

## 提交材料

- [x] 项目源代码
- [ ] Demo视频（待制作）
- [ ] 安装包（如需）

## 许可证

MIT License
