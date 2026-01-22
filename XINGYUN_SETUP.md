# 魔珐星云3D数字人集成说明

## 📌 功能概述

智能指挥中心现已完整集成魔珐星云3D数字人SDK，在**分析师模式**下可以使用真实的3D数字人进行播报和交互。

## ✅ 已完成的功能

### 1. 前端集成
- ✅ 创建 `XingyunAvatar.jsx` 组件
- ✅ 自动加载魔珐星云SDK
- ✅ 动态初始化3D数字人
- ✅ 语音驱动播报
- ✅ 加载状态和错误处理
- ✅ 播报状态同步

### 2. 后端API
- ✅ `GET /api/config/xingyun` - 获取配置状态
- ✅ `POST /api/config/xingyun` - 保存配置
- ✅ `GET /api/xingyun/config` - 获取完整配置
- ✅ 配置持久化到 `config/api-keys.json`

### 3. UI集成
- ✅ API配置面板支持魔珐星云配置
- ✅ 分析师模式自动切换到3D数字人
- ✅ 优雅的加载动画
- ✅ 友好的错误提示

## 🚀 使用步骤

### 第一步：获取魔珐星云凭证

1. 访问 [魔珐星云开发者平台](https://xingyun3d.com/developers/52-183)
2. 注册/登录账号
3. 创建应用获取：
   - **API Key** (应用密钥)
   - **数字人ID** (avatarId) - 在平台创建数字人后获得

### 第二步：配置应用

1. 打开应用：http://localhost:5174
2. 点击右上角 **"API 配置"** 按钮
3. 找到 **"魔珐星云 Xingyun"** 部分
4. 填写信息：
   - 输入 **API Key**
   - 输入 **数字人 ID**
5. 点击 **"保存配置"** 按钮

### 第三步：使用3D数字人

1. 点击右侧控制面板的 **"分析师"** 按钮
2. 中间区域会显示3D数字人容器
3. 自动加载SDK和数字人（首次可能需要几秒钟）
4. 加载成功后，数字人会显示在容器中
5. 点击快捷指令或使用语音输入，数字人会播报响应

## 📋 技术细节

### 组件结构

```
DigitalHuman/
├── DigitalHuman.jsx          # 主组件（包含切换逻辑）
├── XingyunAvatar.jsx         # 3D数字人专用组件
└── DigitalHuman.css          # 样式文件
```

### SDK加载流程

1. 组件挂载时检查 `window.XmovAvatar`
2. 如果未加载，动态插入 script 标签加载SDK
3. SDK加载完成后初始化数字人实例

### 数字人初始化参数

```javascript
{
  appId: 'your-api-key',           // API Key
  avatarId: 'your-avatar-id',       // 数字人ID
  width: 400,                        // 渲染宽度
  height: 400,                       // 渲染高度
  quality: 'high',                   // 渲染质量
  voice: {
    voiceId: 'default',              // 语音ID
    speed: 1.0,                      // 语速
    pitch: 1.0                       // 音调
  }
}
```

### 播报触发

```javascript
// DigitalHuman.jsx 自动检测角色
if (roleConfig?.style === 'professional') {
  // 使用3D数字人播报
  setAvatarSpeakText(text);
} else {
  // 使用浏览器Web Speech API
  window.speechSynthesis.speak(utterance);
}
```

## 🔍 调试日志

打开浏览器控制台（F12）可以看到详细日志：

```
[XingyunAvatar] 开始加载SDK...
[XingyunAvatar] ✓ SDK加载成功
[XingyunAvatar] 配置状态: { configured: true, avatarConfigured: true }
[XingyunAvatar] 开始初始化数字人...
[XingyunAvatar] ✓ 数字人加载成功
[DigitalHuman] 角色: professional 是否3D模式: true
[DigitalHuman] 使用3D数字人播报
```

## ❗ 常见问题

### Q1: 显示"请先在API配置中设置魔珐星云参数"
**A**: 需要先在API配置面板中填写API Key和数字人ID

### Q2: 显示"SDK加载失败"
**A**: 检查网络连接，确保能访问 `media.xingyun3d.com`

### Q3: 数字人加载失败
**A**: 检查API Key和数字人ID是否正确，联系魔珐星云技术支持

### Q4: 语音没有播报
**A**: 检查浏览器是否允许自动播放音频，点击页面任意位置后重试

### Q5: 其他模式（指挥官、助理）如何切换回3D数字人？
**A**: 再次点击"分析师"按钮即可切换

## 🎯 角色对比

| 角色 | 显示方式 | 播报方式 | 适用场景 |
|------|---------|---------|---------|
| 指挥官 | Emoji表情 | Web Speech API | 紧急播报、快速响应 |
| **分析师** | **3D数字人** | **魔珐星云SDK** | **专业分析、数据解读** |
| 助理 | Emoji表情 | Web Speech API | 日常问答、操作指引 |

## 📞 技术支持

- 魔珐星云文档: https://xingyun3d.com/developers/52-183
- 魔珐星云社群: CSDN社区讨论

## 🎉 完成！

现在你可以在黑客松演示中展示真实的3D数字人功能了！

切换到分析师模式，输入问题或点击快捷指令，3D数字人会实时播报响应。
