# 世界名画虚拟展厅 | World Famous Paintings VR Gallery

基于 Three.js 的 Web VR 交互式虚拟展厅体验项目，展示世界著名画作。

## How to Run

### Docker 方式（推荐）

```bash
# 构建并启动（会自动下载素材）
docker-compose up --build -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 本地开发

```bash
# 进入前端目录
cd frontend-vr

# 安装依赖并下载素材
npm run setup

# 或分步执行：
# npm install
# npm run download-assets

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## Services

| 服务 | 端口 | 说明 |
|------|------|------|
| frontend-vr | 8081 | 世界名画虚拟展厅 VR |

## 测试账号

本项目为纯前端 VR 体验，无需登录账号。

## 访问地址

- 本地开发: http://localhost:8081
- Docker 部署: http://localhost:8081

## 题目内容

独立设计并开发一个Web VR交互式项目，主题不限（例如：虚拟展厅、VR教学实训场景、虚拟旅游目的地、VR游戏Demo、产品虚拟展示系统、校园VR导览、公益宣传VR场景等），具体制作要求如下：

1. 主题鲜明，内容积极健康，具备明确的应用场景与实用价值，创意独特且具有辨识度；
2. 项目需基于Three.js库开发，完整实现Web VR核心交互功能，支持主流浏览器（Chrome、Firefox等）访问；
3. 所有代码、三维模型、交互逻辑需亲自设计开发，可参考开源项目的技术实现思路，但严禁抄袭源代码、完整模型或整体项目架构；
4. 素材规范：三维模型（.glb、.gltf等格式）、纹理图片、音频等素材，优先自主制作（可使用Blender等工具）；若使用网络素材，需去除版权标识并确保合规使用，所有素材统一分类存放；

---

## 项目介绍

### 主题：世界名画虚拟展厅 (World Famous Paintings VR Gallery)

一个博物馆风格的虚拟展厅，展示世界著名画作。用户可以在精心设计的展厅中漫步，欣赏来自梵高、达芬奇、维米尔等大师的真实名画，以及程序化生成的现代雕塑和全息艺术。

### 核心功能

- **VR 模式支持**：支持 WebXR API，可在 VR 头显中获得沉浸式体验
- **桌面模式**：支持键盘鼠标控制，在普通浏览器中也能体验
- **真实名画展示**：
  - 星夜 (梵高)、神奈川冲浪里 (葛饰北斋)
  - 戴珍珠耳环的少女 (维米尔)、蒙娜丽莎 (达芬奇)
  - 维纳斯的诞生 (波提切利)、呐喊 (蒙克)
- **程序化艺术品**：
  - 雕塑：时间晶体、DNA 螺旋、莫比乌斯环（Three.js 几何体）
  - 全息艺术：粒子宇宙（动态粒子系统）
- **博物馆环境**：大理石地板、金色画框、射灯照明
- **交互系统**：点击查看作品详情、准星悬停反馈
- **背景音乐**：本地 bg.mp3 文件（博物馆氛围音乐）

### 操作说明

| 操作 | 桌面模式 | VR 模式 |
|------|----------|---------|
| 移动 | WASD 键 | 手柄摇杆 |
| 视角 | 鼠标移动 | 头部转动 |
| 交互 | 鼠标点击 | 手柄扳机 |
| 静音 | M 键 | - |
| 关闭面板 | ESC 键 | - |

### 技术栈

- Three.js r158+
- WebXR API
- Web Audio API
- Vite 5
- SCSS
- Docker + Nginx

### 项目结构

```
frontend-vr/
├── src/
│   ├── core/                # 核心引擎
│   │   ├── SceneManager.js  # 场景管理
│   │   ├── VRController.js  # VR 控制
│   │   └── AudioManager.js  # 音频管理
│   ├── objects/             # 场景对象
│   │   ├── Gallery.js       # 展厅建筑
│   │   ├── Environment.js   # 太空环境
│   │   ├── Artwork.js       # 艺术品类
│   │   └── ArtworkManager.js # 艺术品管理
│   ├── ui/                  # 界面组件
│   │   ├── LoadingScreen.js
│   │   ├── ArtworkPanel.js
│   │   └── Toast.js
│   ├── App.js               # 主应用
│   ├── main.js              # 入口
│   └── style.scss           # 全局样式
├── index.html
├── vite.config.js
├── package.json
├── Dockerfile
└── nginx.conf
```

### 展品清单

| 展品 | 类型 | 艺术家 | 年代 |
|------|------|--------|------|
| 星夜 | 画作 | 梵高 | 1889 |
| 神奈川冲浪里 | 画作 | 葛饰北斋 | 1831 |
| 戴珍珠耳环的少女 | 画作 | 维米尔 | 1665 |
| 呐喊 | 画作 | 蒙克 | 1893 |
| 蒙娜丽莎 | 画作 | 达芬奇 | 1503-1519 |
| 维纳斯的诞生 | 画作 | 波提切利 | 1485 |
| 时间晶体 | 雕塑 | 程序化生成 | 2024 |
| 生命螺旋 | 雕塑 | 程序化生成 | 2024 |
| 莫比乌斯环 | 雕塑 | 程序化生成 | 2024 |
| 粒子宇宙 | 全息 | 程序化生成 | 2024 |

### 素材说明

所有素材统一存放在 `public/assets/` 目录下：

```
public/assets/
├── images/                    # 画作图片
│   ├── starry-night.jpg       # 星夜 - 梵高
│   ├── great-wave.jpg         # 神奈川冲浪里 - 葛饰北斋
│   ├── girl-pearl-earring.jpg # 戴珍珠耳环的少女 - 维米尔
│   ├── mona-lisa.jpg          # 蒙娜丽莎 - 达芬奇
│   ├── birth-of-venus.jpg     # 维纳斯的诞生 - 波提切利
│   └── the-scream.jpg         # 呐喊 - 蒙克
└── audio/                     # 音频文件
    ├── bg.mp3                 # 背景音乐
    └── README.md              # 音频素材说明
```

**素材来源：**
- 画作图片：Wikipedia Commons (CC0/公共领域)，已下载到本地
- 背景音乐：本地 bg.mp3 文件
- 3D 模型：Three.js 几何体 API 程序化构建
- 音效：Web Audio API 合成

**素材下载：**
```bash
cd frontend-vr
npm run download-assets  # 下载画作图片
```

### 浏览器兼容性

- Chrome 79+
- Firefox 72+
- Edge 79+
- Safari 15+

### VR 模式说明

本项目为模拟 VR 虚拟展厅体验：
- 点击"进入 VR 模式"按钮可进入沉浸式全屏体验
- 如有真实 VR 设备且支持 WebXR，将自动使用真实 VR 模式
- 桌面模式下使用 WASD + 鼠标控制，体验流畅的第一人称漫游

### 许可证

MIT License
