# Simple Wails IoT — 技术手册

**版本：v1.4 — Device Cleanup**
**最后更新：2026-05-01**

---

## 目录

1. [项目概述](#一项目概述)
2. [技术架构](#二技术架构)
3. [数据库设计](#三数据库设计)
4. [功能清单](#四功能清单)
5. [MQTT 设备接入指南](#五mqtt-设备接入指南)
6. [Go 后端 API 参考](#六go-后端-api-参考)
7. [前端架构](#七前端架构)
8. [环境搭建与运行](#八环境搭建与运行)
9. [配置文件说明](#九配置文件说明)
10. [故障排查](#十故障排查)

---

## 一、项目概述

Simple Wails IoT 是一个基于 [Wails v2](https://wails.io/) 的跨平台桌面物联网控制中心，Go 后端 + React 前端，通过 MQTT 协议与真实硬件设备双向通信。

**核心能力：**
- 通过 MQTT 通配符订阅自动发现设备，无需手动录入
- 实时控制灯光、监控温湿度传感器
- 历史数据折线图可视化（最近 120 条记录）
- 设备别名、房间别名本地化管理
- 设备删除 + 黑名单持久化管理
- SQLite 数据库持久化所有设备状态和历史
- SSL/TLS 加密 MQTT 连接

---

## 二、技术架构

### 2.1 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 桌面框架 | Wails v2 | Go ↔ WebView IPC 桥 |
| 后端语言 | Go 1.23 | 业务逻辑、MQTT、数据库 |
| 前端框架 | React 19 | UI 渲染 |
| 类型系统 | TypeScript 6 | 严格模式 |
| 构建工具 | Vite 8 | 前端打包 |
| CSS | Tailwind CSS v4 | 原子化样式 |
| UI 组件 | shadcn/ui + Radix UI | radix-nova 风格 |
| 图标 | Lucide icons | SVG 图标 |
| 状态管理 | Zustand v5 | 全局响应式 store |
| 路由 | react-router-dom v7 | 客户端路由 |
| 数据库 | SQLite (WAL 模式) | GORM ORM |
| MQTT 客户端 | Paho MQTT (eclipse) | Go 原生 |
| 配置管理 | Viper | YAML 配置文件 |
| 图表 | Recharts | 面积折线图 |
| 主题 | Catppuccin 四风格 | Latte / Frappé / Macchiato / Mocha |
| 字体 | Geist Variable + Nunito | Google Fonts + 本地 woff2 |

### 2.2 系统架构图

```
┌──────────────────────────────────────────────────────────────────┐
│                        桌面应用层                                  │
│  ┌─────────────┐   Wails Bridge   ┌───────────────────────────┐  │
│  │  Go Backend  │ ◄──────────────► │  React Frontend           │  │
│  │  app.go      │                  │  Zustand Store            │  │
│  │              │                  │  shadcn/ui Components     │  │
│  │  MQTT Client │                  │  Tailwind CSS v4          │  │
│  │  GORM DB     │                  │  Recharts                 │  │
│  └──┬──────┬────┘                  └───────────────────────────┘  │
│     │      │                                                       │
│     │   ┌──┴──────────┐                                           │
│     │   │  SQLite DB   │                                           │
│     │   │  (iot.db)    │                                           │
│     │   └─────────────┘                                           │
└─────┼──────────────────────────────────────────────────────────────┘
      │
      │  TLS/SSL (port 8883)
      ▼
┌──────────────┐
│  MQTT Broker  │  例：EMQX / Mosquitto
│  (通配符订阅)  │
└──────┬───────┘
       │
       │  MQTT (WiFi)
       ▼
┌──────────────┐
│  物理设备      │  ESP32 / ESP8266 / 树莓派
│  (传感器/灯)  │
└──────────────┘
```

### 2.3 数据流

```
设备发布 MQTT 消息
  │
  ▼
Go 后端 handleMqttMessage 接收
  │
  ├─→ ParseTopic 解析话题结构
  │    {system}/{location}/{type}/{id}/{category}
  │
  ├─→ 查 SQLite 数据库（设备是否存在）
  │
  ├─→ [新设备] ─→ DB 创建设备 ─→ EventsEmit("device_discovered") ─→ 前端 upsert 卡片
  │
  ├─→ [已有设备] ─→ DB 更新状态 ─→ EventsEmit("device_update") ─→ 前端更新卡片
  │
  ├─→ [黑名单设备] ─→ 跳过，不创建
  │
  └─→ 写入 SensorLog / OperationLog
```

### 2.4 路径约定

所有运行时文件（数据库、配置、证书）相对于可执行文件目录（`build/bin/`）：

```
build/bin/
├── simple_wails      ← 可执行文件
├── config.yaml       ← MQTT 配置文件
├── iot.db            ← SQLite 数据库
├── iot.db-shm        ← WAL 共享内存
├── iot.db-wal        ← WAL 日志
└── certs/            ← TLS 证书目录
    └── ca.crt
```

---

## 三、数据库设计

### 3.1 表结构

#### devices — 设备表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT PK | 设备唯一 ID（来自 MQTT 话题） |
| name | TEXT | 设备别名（可修改） |
| room | TEXT | 房间位置 |
| type | TEXT | `light` / `temp` / `hum` 等 |
| last_value | REAL | 最新传感器数值 |
| is_on | BOOL | 灯光开关状态 |
| unit | TEXT | 数值单位（℃ / %） |
| trend | TEXT | 趋势：`up` / `down` / `stable` |
| updated_at | DATETIME | 最后更新时间 |

#### sensor_logs — 传感器历史

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT PK | 自增主键 |
| device_id | TEXT INDEX | 关联设备 ID |
| value | REAL | 传感器数值 |
| created_at | DATETIME INDEX | 记录时间 |

自动清理：每个设备最多保留 **120 条**历史记录。

#### operation_logs — 操作记录

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT PK | 自增主键 |
| device_id | TEXT | 关联设备 ID |
| action | TEXT | 操作类型：`Toggle` / `Connect` / `StateChange` |
| source | TEXT | 来源：`APP` / `DEVICE` / `SYSTEM` |
| detail | TEXT | 操作详情 |
| created_at | DATETIME | 操作时间 |

自动清理：全局最多保留 **1000 条**。

#### rooms — 房间别名

| 字段 | 类型 | 说明 |
|------|------|------|
| location | TEXT PK | 原始房间名（来自 MQTT 话题） |
| alias | TEXT | 中文别名 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

#### blacklist — 黑名单（Phase 23）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | TEXT PK | 设备 ID |
| name | TEXT | 删除时的设备名称 |
| room | TEXT | 删除时的房间 |
| type | TEXT | 设备类型 |
| deleted_at | DATETIME | 删除时间 |

---

## 四、功能清单

### 4.1 仪表盘 (v1.1)

- 侧边栏实时统计在线设备总数
- 分类过滤：全部 / 灯光 / 传感器 / 安防
- 房间过滤：根据设备位置自动分组
- 搜索框模糊匹配：设备名、ID、房间名
- 响应式卡片网格布局

### 4.2 灯光控制 (v1.1)

- BulbCard 显示开关状态
- 点击开关即时下发 MQTT 指令 `{system}/{room}/light/{id}/cmd`
- 开关状态通过 MQTT `state` 消息实时同步
- Catppuccin Yellow 发光效果反馈

### 4.3 传感器监控 (v1.2)

- TempCard（温度）、HumidityCard（湿度）
- 实时数值显示 + 趋势箭头（↑/↓/→）
- 动态阈值告警：超过预设值自动变红
- 单位显示：温度 ℃、湿度 %

### 4.4 历史数据可视化 (v1.3)

- 点击卡片图表图标弹出 SensorHistoryDialog
- Recharts 渐变面积折线图，展示最近 120 条记录
- 颜色动态继承卡片告警色
- 按需加载（弹窗打开时才请求数据）

### 4.5 设备别名管理 (v1.2)

- 点击编辑图标设置设备中文别名
- 房间别名映射（如 `living_room` → `客厅`）
- 别名持久化到 SQLite

### 4.6 MQTT 连接管理 (v1.2)

- 首次启动自动弹出 MQTT 配置 Modal
- 支持 SSL/TLS 证书连接
- 证书文件自动复制到 `certs/` 目录
- 连接状态实时显示（已连接 / 连接中 / 已断开）
- 支持手动重连

### 4.7 设备删除 (v1.4)

- 卡片悬浮显示红色垃圾桶图标
- 点击弹出 AlertDialog 二次确认："确定删除设备 [名称]？"
- Go 后端级联删除：sensor_logs → operation_logs → device（同一事务）
- 删除后清除 MQTT 保留消息
- 删除后前端 store 即时移除卡片（无需刷新）

### 4.8 黑名单管理 (v1.4)

- 删除的设备自动加入黑名单
- 黑名单持久化到 SQLite（重启不丢失）
- 黑名单设备不会被 MQTT 消息重新发现
- 侧边栏"黑名单"按钮 → 弹出管理 Dialog
- Dialog 展示：设备名、ID、房间、类型、删除时间
- "移出"按钮 + AlertDialog 确认 → 设备恢复可发现
- "全部清空"功能

### 4.9 主题切换

- Catppuccin 四风格主题
- CSS 变量驱动，Tailwind v4 `@theme inline` 映射
- `.dark` class 切换模式兼容 shadcn/ui

---

## 五、MQTT 设备接入指南

### 5.1 话题命名规范

所有设备必须遵循 5 层分级命名法：

```
{System}/{Location}/{Type}/{DeviceID}/{Category}
```

| 层级 | 示例值 | 必填 | 说明 |
|------|--------|------|------|
| System | `smart_home` | ✓ | 必须与 `config.yaml` 中 `system` 字段一致 |
| Location | `living_room` | ✓ | 房间名，建议英文小写+下划线 |
| Type | `light` / `temp` / `hum` | ✓ | 决定卡片类型和图标 |
| DeviceID | `esp32_01` | ✓ | 设备物理唯一标识 |
| Category | `state` / `cmd` | ✓ | `state`=上报，`cmd`=指令 |

**示例：**

```
smart_home/living_room/light/esp32_01/state    ← 客厅灯状态上报
smart_home/living_room/light/esp32_01/cmd      ← 客厅灯控制指令
smart_home/bedroom/temp/sensor_01/state        ← 卧室温度上报
smart_home/kitchen/hum/sensor_02/state         ← 厨房湿度上报
```

### 5.2 消息 Payload（JSON）

**灯光设备：**

```json
// 上报状态 (Publish 到 .../state)
{"isOn": true}

// 接收指令 (Subscribe .../cmd)
{"isOn": false}
```

**传感器设备：**

```json
// 上报数值 (Publish 到 .../state)
{"value": 24.5}
```

### 5.3 ESP32 代码示例

```cpp
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

const char* ssid = "YOUR_WIFI";
const char* password = "YOUR_PASSWORD";
const char* mqtt_server = "broker.emqx.io";
const int mqtt_port = 1883;

WiFiClient espClient;
PubSubClient client(espClient);

#define LED_PIN 2

// 设备信息——决定了软件中显示的卡片位置和类型
const char* DEVICE_ID  = "esp32_01";
const char* DEVICE_TYPE = "light";     // light / temp / hum
const char* DEVICE_ROOM = "living_room";
const char* MQTT_SYSTEM = "smart_home";

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { delay(500); }

  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);
}

void loop() {
  if (!client.connected()) reconnect();
  client.loop();
}

void reconnect() {
  while (!client.connected()) {
    if (client.connect(DEVICE_ID)) {
      // 订阅控制指令话题
      String cmdTopic = String(MQTT_SYSTEM) + "/" + DEVICE_ROOM +
                        "/" + DEVICE_TYPE + "/" + DEVICE_ID + "/cmd";
      client.subscribe(cmdTopic.c_str());
    }
    delay(5000);
  }
}

// 接收控制指令
void callback(char* topic, byte* payload, unsigned int length) {
  StaticJsonDocument<200> doc;
  deserializeJson(doc, payload, length);

  if (doc.containsKey("isOn")) {
    bool state = doc["isOn"];
    digitalWrite(LED_PIN, state ? HIGH : LOW);
    reportState(state);  // 立即反馈新状态
  }
}

// 上报设备状态（保留消息实现首次连接即发现）
void reportState(bool isOn) {
  String stateTopic = String(MQTT_SYSTEM) + "/" + DEVICE_ROOM +
                      "/" + DEVICE_TYPE + "/" + DEVICE_ID + "/state";

  StaticJsonDocument<100> doc;
  char buf[256];
  doc["isOn"] = isOn;
  serializeJson(doc, buf);

  // retain=true 确保软件启动时收到最后状态
  client.publish(stateTopic.c_str(), buf, true);
}
```

### 5.4 设备重发现机制

- **首次连接**：设备发布 retained 消息 → 软件订阅通配符 `{system}/+/+/+/state` → 自动发现并创建卡片
- **删除后重发现**：从黑名单移除设备 → 设备发布下一条 MQTT 消息 → 软件重新发现
- **黑名单阻止**：黑名单中的设备即使发布消息也不会被重发现

---

## 六、Go 后端 API 参考

以下方法通过 Wails Bridge 自动暴露给前端（`window.go.main.App.*`）：

### 6.1 设备查询

| 方法 | 签名 | 说明 |
|------|------|------|
| `GetInitialState` | `() AppState` | 获取所有设备和房间的初始状态 |
| `GetMqttStatus` | `() string` | 返回 `"connected"` / `"disconnected"` |

### 6.2 设备控制

| 方法 | 签名 | 说明 |
|------|------|------|
| `ToggleDevice` | `(id string, state bool)` | 下发灯光开关指令 |

### 6.3 设备管理

| 方法 | 签名 | 说明 |
|------|------|------|
| `UpdateDeviceName` | `(id string, name string) error` | 修改设备别名 |
| `UpdateRoomAlias` | `(location string, alias string) error` | 修改房间别名 |
| `DeleteDevice` | `(id string) error` | 级联删除设备及日志 |

### 6.4 数据查询

| 方法 | 签名 | 说明 |
|------|------|------|
| `FetchSensorHistory` | `(deviceID string) []SensorLog` | 获取设备最近 120 条传感器记录 |
| `FetchOperationLogs` | `() []OperationLog` | 获取最近 1000 条操作日志 |

### 6.5 黑名单管理

| 方法 | 签名 | 说明 |
|------|------|------|
| `GetBlacklist` | `() []BlacklistEntry` | 返回黑名单中所有条目 |
| `RemoveFromBlacklist` | `(id string)` | 移除指定设备 |
| `RemoveAllFromBlacklist` | `()` | 清空黑名单 |

### 6.6 MQTT 配置

| 方法 | 签名 | 说明 |
|------|------|------|
| `GetConfig` | `() *MqttConfig` | 获取当前 MQTT 配置 |
| `SaveAndConnect` | `(cfg MqttConfig) (string, error)` | 保存配置并连接 |
| `SelectCertificate` | `() (string, error)` | 打开文件选择器选择证书 |
| `ManualReconnect` | `() (string, error)` | 手动重连 MQTT Broker |
| `ConnectMQTT` | `() string` | 使用已有配置连接 |

### 6.7 Wails 事件（后端 → 前端推送）

| 事件名 | Payload | 触发时机 |
|--------|---------|---------|
| `device_discovered` | `{type, data}` | 新设备首次发现 |
| `device_update` | `{type, data}` | 设备状态更新 |
| `device_deleted` | `id` (string) | 设备删除成功 |
| `mqtt_status_changed` | `"connected"` / `"connecting"` / `"disconnected"` | MQTT 连接状态变化 |
| `config_missing` | `true` | 配置文件不存在 |

---

## 七、前端架构

### 7.1 目录结构

```
frontend/src/
├── App.tsx                        # 根组件，全局状态初始化
├── main.tsx                       # 入口
├── index.css                      # Tailwind v4 + Catppuccin 主题
├── assets/fonts/                  # 本地字体
├── components/
│   ├── ui/                        # shadcn/ui 基础组件
│   │   ├── alert-dialog.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── input.tsx
│   │   ├── switch.tsx
│   │   ├── badge.tsx
│   │   ├── progress.tsx
│   │   ├── scroll-area.tsx
│   │   └── ...
│   ├── features/                  # 业务组件
│   │   ├── bulb-card.tsx          # 灯光卡片
│   │   ├── temp-card.tsx          # 温度卡片
│   │   ├── humidity-card.tsx      # 湿度卡片
│   │   ├── delete-device-dialog.tsx  # 删除确认弹窗
│   │   ├── device-settings-dialog.tsx # 设备别名设置
│   │   ├── room-settings-dialog.tsx   # 房间别名设置
│   │   ├── sensor-history-dialog.tsx  # 传感器历史图表
│   │   ├── blacklist-dialog.tsx   # 黑名单管理弹窗
│   │   ├── activity-log-drawer.tsx    # 操作记录抽屉
│   │   └── sensor-chart.tsx       # Recharts 折线图组件
│   └── layout/
│       ├── dashboard-layout.tsx   # 仪表盘布局
│       ├── sidebar.tsx            # 侧边栏
│       └── header.tsx             # 顶部栏
├── stores/
│   └── device-store.ts            # Zustand 全局状态
├── types/
│   └── device.ts                  # TypeScript 类型定义
├── lib/
│   └── utils.ts                   # cn() 工具函数
└── hooks/                         # 自定义 hooks
```

### 7.2 Zustand Store (device-store)

```typescript
interface DeviceStore {
  // 数据
  lights: LightDevice[]
  sensors: SensorDevice[]
  rooms: Room[]

  // 过滤
  searchQuery: string
  activeCategory: string
  activeRoom: string | null

  // 连接状态
  mqttStatus: 'connected' | 'disconnected' | 'connecting'

  // Actions
  setInitialState(state: AppState): void
  upsertLight(light: LightDevice): void
  upsertSensor(sensor: SensorDevice): void
  updateLight(light: LightDevice): void
  updateSensor(sensor: SensorDevice): void
  removeDevice(id: string): void
  updateDeviceNameLocal(id: string, newName: string): void
  updateRoomAliasLocal(location: string, newAlias: string): void
  setMqttStatus(status: MqttStatus): void
  setSearchQuery(query: string): void
  setActiveCategory(category: string): void
  setActiveRoom(room: string | null): void
}
```

### 7.3 主题系统

Catppuccin 四风格通过 CSS 自定义属性实现：

```css
:root {                    /* Latte (亮色) */
  --background: #eff1f5;
  --foreground: #4c4f69;
  /* ... */
}

.dark {                    /* Mocha (暗色) */
  --background: #1e1e2e;
  --foreground: #cdd6f4;
  /* ... */
}
```

Tailwind v4 `@theme inline` 将 CSS 变量映射为 Tailwind 工具类，如 `bg-background`、`text-foreground`。

---

## 八、环境搭建与运行

### 8.1 环境要求

| 工具 | 版本 | 安装 |
|------|------|------|
| Go | 1.21+ | https://go.dev/dl/ |
| Node.js | 18+ | https://nodejs.org/ |
| pnpm | 最新 | `npm install -g pnpm` |
| Wails CLI | v2 | `go install github.com/wailsapp/wails/v2/cmd/wails@latest` |

**Linux 额外依赖：**
```bash
sudo apt install libgtk-3-dev libwebkit2gtk-4.0-dev
```

### 8.2 开发模式

```bash
# 安装前端依赖
cd frontend && pnpm install && cd ..

# 启动开发模式（前端热更新 + Go 后端）
wails dev
```

### 8.3 生产构建

```bash
wails build
# 产物：build/bin/simple_wails

# 首次运行前，将 config.yaml 复制到构建目录
cp config.yaml build/bin/
```

### 8.4 构建产物结构

```
build/bin/
├── simple_wails       ← 可执行文件
├── config.yaml        ← MQTT 配置（需手动放置或首次运行后配置）
├── iot.db             ← SQLite 数据库（自动创建）
└── certs/             ← TLS 证书（自动复制）
```

---

## 九、配置文件说明

### 9.1 config.yaml 示例

```yaml
address: broker.emqx.io        # MQTT Broker 地址
port: 1883                     # 端口（TLS 用 8883）
client_id: wails-iot           # MQTT Client ID
username: ""                   # MQTT 用户名（可选）
password: ""                   # MQTT 密码（可选）
cert_path: ""                  # TLS 证书路径（可选，如 certs/ca.crt）
auto_connect: true             # 启动时自动连接
system: smart_home             # 系统根话题（决定订阅的话题前缀）
```

### 9.2 TLS/SSL 配置

如果使用 TLS 加密连接：

```yaml
address: xxx.emqxsl.cn
port: 8883
cert_path: certs/ca.crt        # CA 证书文件
```

证书通过应用内文件选择器导入，自动复制到 `build/bin/certs/` 目录。

---

## 十、故障排查

### 10.1 MQTT 连接失败

- **状态显示"已断开"**：检查 Broker 地址和端口
- **TLS 连接失败**：确认 `cert_path` 指向正确的 CA 证书，确保证书在 `build/bin/certs/` 下
- **自动连接不生效**：检查 `config.yaml` 中 `auto_connect: true`

### 10.2 设备不出现

- 检查 MQTT 话题格式：必须为 `{system}/{room}/{type}/{id}/state` 五层
- 检查 `system` 是否与 `config.yaml` 一致
- 检查设备是否在黑名单中（侧边栏"黑名单"查看）
- 确保消息设置了 `retained: true`

### 10.3 删除后设备又出现

- **删除后立即出现**：设备在持续发布 MQTT 消息，黑名单会自动阻止（10 秒窗口期后清退）
- **重启后出现**：MQTT 保留消息未被清除。检查删除时 Broker 连接是否正常
- **手动清除保留消息**：用 MQTT 工具向设备 topic 发布空 retained 消息

### 10.4 数据库文件位置

数据库文件位于可执行文件同级目录：`build/bin/iot.db`。可用 SQLite 浏览器直接查看。

### 10.5 前端白屏

```bash
cd frontend && pnpm build   # 检查 TypeScript 编译错误
```

常见原因：Wails bridge 未更新。运行 `wails dev` 或 `wails build` 重新生成。

---

*Simple Wails IoT v1.4 — Device Cleanup*
*让物联网设备管理更直观、更稳健*
