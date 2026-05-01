# Simple Wails IoT 使用与技术手册

欢迎使用 **Simple Wails IoT** —— 一个基于 Wails v2 框架、结合 Go 后端与 React 前端的高性能、专业级物联网桌面控制中心。

本手册旨在帮助开发者、用户以及硬件工程师快速了解项目的整体架构、运行机制、功能特性以及如何接入真实的物理设备（如 ESP32）。

---

## 一、 项目架构 (System Architecture)

本应用采用了现代化的“混合式桌面应用”架构，将原生系统的稳定性和 Web 技术的灵活性完美结合。

### 1. 技术栈 (Tech Stack)
*   **后端 (Go 1.23)**:
    *   **框架**: [Wails v2](https://wails.io/) (原生系统桥接)。
    *   **通信**: [Paho MQTT](https://github.com/eclipse/paho.mqtt.golang) (高性能异步通信)。
    *   **存储**: [SQLite](https://sqlite.org/) + [GORM](https://gorm.io/) (DB-First 持久化方案，开启 WAL 模式)。
    *   **配置**: [Viper](https://github.com/spf13/viper) (YAML 配置文件管理)。
*   **前端 (React 19)**:
    *   **状态管理**: [Zustand v5](https://zustand-demo.pmnd.rs/) (全局响应式 Store)。
    *   **样式**: [Tailwind CSS v4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) (Catppuccin 主题色系)。
    *   **可视化**: [Recharts](https://recharts.org/) (专业级时间序列折线图)。

### 2. 核心架构图
```text
[物理设备 (ESP32)] <--- MQTT (Topic: cmd/state) ---> [EMQX Broker]
                                                          |
                                                          v
                                               [Simple Wails Backend (Go)]
                                               /          |          \
                                       [SQLite DB]  [Viper Config]  [Wails Bridge]
                                                                          |
                                                                          v
                                                             [React Frontend (Zustand)]
                                                                          |
                                                                   [UI Dashboard]
```

---

## 二、 工作原理 (How It Works)

### 1. 动态设备发现 (Auto-Discovery)
系统无需手动添加设备。后端实时监听通配符话题 `{system}/+/+/+/state`。当有符合规范的新话题消息到达时，Go 后端会自动解析该话题中的位置、类型、ID 信息，并在 SQLite 中静默创建设备档案，同时通过 Wails 事件瞬间推送到前端生成卡片。

### 2. 数据流转与持久化
*   **DB-First 策略**：应用启动时，UI 会在毫秒内从本地 SQLite 加载各设备的“最后已知状态”，确保无白屏等待。随后，MQTT 消息会对数值进行实时修正。
*   **数据自动清理**：系统内置了后台清理工人 (Pruning Worker)，每 5 分钟自动执行一次 SQLite 窗口函数清理，确保每个传感器仅保留最近 **120 条** 最有价值的历史数据，防止数据库膨胀。

---

## 三、 运行与部署 (Getting Started)

### 1. 环境要求
*   [Go](https://go.dev/) 1.21+
*   [Node.js](https://nodejs.org/) 18+ (推荐 pnpm)
*   [Wails CLI](https://wails.io/docs/gettingstarted/installation) (`go install github.com/wailsapp/wails/v2/cmd/wails@latest`)

### 2. 快速启动 (开发模式)
```bash
# 进入项目根目录
wails dev
```

### 3. 构建发布版
```bash
# 编译为当前平台的原生二进制文件
wails build
```
编译产物位于 `build/bin/` 目录下。

### 4. 配置文件说明
首次启动后，程序目录下会生成 `config.yaml`。
*   `system`: 物联网系统的根话题（默认 `smart_home`）。
*   `address/port`: MQTT Broker 的地址和端口。
*   `cert_path`: 如果使用 SSL，证书文件会自动备份到应用根目录的 `certs/` 文件夹。

---

## 四、 功能特性 (Feature Walkthrough)

### 1. 全维度仪表盘
*   **状态概览**：侧边栏实时统计在线设备总数与活跃告警。
*   **响应式布局**：自动适配桌面窗口大小，支持设备卡片的网格布局。
*   **多维搜索与过滤**：支持通过搜索框模糊匹配“名称、ID、房间”，或通过侧边栏一键切换“分类”与“房间”。

### 2. 交互式控制
*   **BulbCard (灯光)**：支持二进制开关控制，具备 Catppuccin Yellow 发光效果反馈。
*   **Temp/HumidityCard (环境)**：
    *   **实时趋势**：展示数据是上升还是下降。
    *   **动态告警**：数值超过阈值（如温度 > 30℃）时，卡片会自动变红并显示告警标签。
    *   **点击洞察**：点击卡片右上角的图表图标，可弹出该传感器最近 120 次记录的**渐变面积折线图**。

### 3. 别名与本地化
*   **设备别名**：点击卡片上的编辑图标，可为 `esp32_sensor_01` 这种枯燥的 ID 设置“客厅主灯”这样的中文别名。
*   **房间别名**：侧边栏支持对原始话题中的房间名（如 `living_room`）进行中文化映射（如 `客厅`）。

---

## 五、 物联网设备接入指南 (IoT Device Integration)

要让您的硬件设备出现在本应用中，请确保设备的消息发布遵循以下规范。

### 1. 话题命名规范 (Topics)
应用采用 5 层分级命名法：`{System}/{Location}/{Type}/{DeviceID}/{Category}`

| 层级 | 示例值 | 说明 |
| :--- | :--- | :--- |
| **System** | `smart_home` | 必须与 config.yaml 中的配置一致 |
| **Location** | `living_room` | 房间名称，建议用英文小写 |
| **Type** | `light` / `temp` | 设备类型（决定了 UI 的图标和逻辑） |
| **DeviceID** | `esp32_01` | 设备的物理唯一 ID |
| **Category** | `state` / `cmd` | `state` 为设备上报，`cmd` 为应用下发 |

### 2. 消息 Payload (JSON)
*   **上报状态 (Publish to `.../state`)**:
    *   灯光：`{"isOn": true}`
    *   传感器：`{"value": 24.5}`
*   **接收指令 (Subscribe to `.../cmd`)**:
    *   应用下发格式：`{"isOn": false}`

### 3. ESP32 (Arduino) 代码片段示例
```cpp
// 建议在 PubSubClient 的回调函数中处理
void callback(char* topic, byte* payload, unsigned int length) {
  StaticJsonDocument<200> doc;
  deserializeJson(doc, payload, length);
  
  if (doc.containsKey("isOn")) {
    digitalWrite(LED_PIN, doc["isOn"] ? HIGH : LOW);
    // 立即反馈新状态，确保 UI 同步
    reportState(doc["isOn"]); 
  }
}

void reportState(bool state) {
  char buf[256];
  StaticJsonDocument<100> doc;
  doc["isOn"] = state;
  serializeJson(doc, buf);
  // 重要：设置 Retained = true
  mqttClient.publish("smart_home/living_room/light/esp32_01/state", buf, true);
}
```

---

## 六、 维护与进阶 (Advanced)

*   **数据库文件**: 位于项目根目录的 `iot.db`。您可以使用 SQLite 浏览器（如 DB Browser for SQLite）直接查看历史记录。
*   **操作记录**: 侧边栏的“操作记录”可以追溯每一条指令的来源（是物理开关触发，还是由本应用 APP 下发）。
*   **自动重连**: 应用内置了指数退避的自动重连机制。如需手动干预，可查看 Header 的状态指示灯并点击刷新按钮。

---
*Simple Wails IoT - 让您的家居逻辑更清晰、更直观、更稳健。*
