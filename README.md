# 虚拟钢琴应用 (Pinao App)

一个功能丰富的虚拟钢琴Web应用，支持MIDI播放、多种乐器选择和音频可视化效果。

## 项目预览

![应用预览](./public/preview.jpeg)

## 功能特点

- 🎹 **虚拟钢琴键盘**：支持鼠标点击和键盘输入
- 🎼 **MIDI文件播放**：内置多种MIDI曲目可供选择播放
- 🎻 **多乐器支持**：包含钢琴、吉他、小提琴等多种乐器音色
- 📊 **音频可视化**：实时显示音频波形和频谱
- 🌧️ **音符雨效果**：播放时展示动感的音符下落动画

## 技术栈

- **前端框架**：React + TypeScript
- **音频处理**：Tone.js
- **样式处理**：Tailwind CSS
- **构建工具**：Vite
- **MIDI解析**：@tonejs/midi

## 开始使用

### 安装依赖

```bash
# 使用npm
npm install

# 或者使用yarn
yarn install

# 或者使用pnpm
pnpm install
```

### 开发模式

```bash
# 启动开发服务器
npm run dev

# 或者使用yarn
yarn dev

# 或者使用pnpm
pnpm dev
```

### 构建生产版本

```bash
# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## 项目结构

```
├── public/             # 静态资源
│   ├── assets/         # 图片等资源
│   ├── mid/            # MIDI文件
│   └── samples/        # 音频采样文件
├── src/                # 源代码
│   ├── components/     # React组件
│   ├── hooks/          # 自定义Hooks
│   ├── App.tsx         # 应用入口组件
│   └── main.tsx        # 应用入口文件
├── index.html          # HTML模板
└── vite.config.ts      # Vite配置文件
```

## 主要功能模块

### 钢琴键盘
- 支持完整的88键钢琴键盘
- 提供黑白键区分和音符标识
- 支持鼠标点击和键盘快捷键

### MIDI播放器
- 支持播放、暂停、停止控制
- 显示当前播放进度和总时长
- 支持选择不同MIDI曲目

### 乐器选择器
- 提供多种乐器音色选项
- 实时切换乐器音效
- 支持音量调节

### 音频可视化
- 动态展示音频波形
- 提供频谱分析显示
- 响应式设计适配不同设备

## 浏览器兼容性

- Chrome (最新版本)
- Firefox (最新版本)
- Safari (最新版本)
- Edge (最新版本)

## 许可证

MIT License

## 贡献指南

欢迎提交Issue和Pull Request来帮助改进这个项目！