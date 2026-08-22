# 中国地图热力图 · 仪表盘自定义插件说明

<span style="display:inline-block;padding:4px 10px;border-radius:9999px;border:1px solid #e5e7eb;background:#f3f4f6;font-size:13px">插件类型：自定义图表</span>
<span style="display:inline-block;padding:4px 10px;border-radius:9999px;border:1px solid #e5e7eb;background:#eff6ff;color:#2563eb;font-size:13px">地图范围：中国 · 34 个省级行政区</span>
<span style="display:inline-block;padding:4px 10px;border-radius:9999px;border:1px solid #e5e7eb;background:#fef2f2;color:#dc2626;font-size:13px">渲染引擎：ECharts 6</span>
<span style="display:inline-block;padding:4px 10px;border-radius:9999px;border:1px solid #e5e7eb;background:#f0fdf4;color:#16a34a;font-size:13px">多语言：简体中文 / English / 日本語</span>

<div style="border:1px solid #ddd;border-radius:6px;padding:12px 16px;background:#fafafa">

**一句话说明**：在飞书多维表格仪表盘中，从任意数据表读取「地区字段」（单选或文本），按字段值自动匹配中国省级行政区，统计各地区记录数并以**热力色阶**渲染到中国地图上。

</div>

## 组件简介

本组件是运行在**多维表格仪表盘**中的自定义图表插件，用于按地区维度展示数据分布。用户只需完成三步配置：

1. 选择**数据源**（数据表）
2. 按需配置**筛选条件**（支持 AND / OR 多条件）
3. 选择**地区字段**（单选或文本，字段值即地区名）

组件会读取所有满足条件的记录，将地区字段的值匹配到中国 **34 个省级行政区**，统计每个省份的记录数，绘制成热力图，并**自动跟随仪表盘数据与主题变化实时刷新**。

## 功能特性

<ul>
  <li><input type="checkbox" disabled checked/> 支持任意数据表作为数据源，字段动态加载</li>
  <li><input type="checkbox" disabled checked/> 内置筛选条件构建器：字段 + 操作符 + 值，支持「且 / 或」连接、条件增删</li>
  <li><input type="checkbox" disabled checked/> 地区字段支持**单选**与**文本**两种类型</li>
  <li><input type="checkbox" disabled checked/> 自动匹配中国 34 个省级行政区（含别名容错），仅匹配中国地图</li>
  <li><input type="checkbox" disabled checked/> 热力色阶随统计值渐变，支持缩放、拖拽、悬停提示</li>
  <li><input type="checkbox" disabled checked/> 「显示城市」「显示数值」独立开关，可隐藏地图标注</li>
  <li><input type="checkbox" disabled checked/> 跟随仪表盘浅色 / 深色主题配色</li>
  <li><input type="checkbox" disabled checked/> 数据变更（表 / 视图 / 仪表盘全局筛选）实时刷新</li>
</ul>

<blockquote>
<p>注：<mark>热力值 = 该省份「地区字段」值的出现次数（记录数）</mark>。<del>按数值字段求和加权</del>（例如按省份汇总销售额）尚未实现，属于可扩展方向。</p>
</blockquote>

## 效果预览

<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">

<div style="border:1px solid #ddd;border-radius:6px;padding:12px;background:#fafafa">

**展示态（View / 全屏）**

- 中国地图铺满图表区域，省份按记录数着色
- 左下角为图例（低 → 高）
- 右上角 `+` / `-` 可缩放，拖拽可平移
- 悬停显示省份名与记录数
- 全屏态适配深色模式与透明背景

</div>

<div style="border:1px solid #ddd;border-radius:6px;padding:12px;background:#fafafa">

**配置态（Config / 创建）**

- 左侧地图随右侧配置**实时渲染预览**
- 右侧依次为：数据源 → 筛选条件 → 地区字段 → 展示选项
- 点击「确定」保存配置后进入展示态

</div>

</div>

<div style="border:1px dashed #ccc;border-radius:6px;padding:12px;text-align:center;color:#999">

截图位：在此处插入仪表盘中的组件效果截图（`<img src="...">` 即可，支持 `align="left" / "right"` 对齐）。

</div>

## 快速开始

在仪表盘中添加本插件后，按以下步骤配置：

<ol>
  <li>在「数据源（数据表）」下拉框中选择要统计的数据表。</li>
  <li>（可选）在「筛选条件」中按需添加条件，例如 <code>状态 = 已完成</code>，多条条件可选「且 / 或」连接。</li>
  <li>在「地区字段（单选/文本）」中选择承载地区信息的字段，字段值应为省份名称（如 <code>广东省</code>、<code>广东</code>）。</li>
  <li>按需调整展示选项：标题开关、<u>显示城市</u>、<u>显示数值</u>、颜色。</li>
  <li>点击「确定」保存，组件进入展示态并渲染热力图。</li>
</ol>

## 配置说明

### 配置项一览

<table style="border-collapse:collapse;width:100%;font-size:14px">
  <thead>
    <tr style="background:#f3f4f6">
      <th style="border:1px solid #ddd;padding:8px;text-align:left">配置项</th>
      <th style="border:1px solid #ddd;padding:8px;text-align:left">类型</th>
      <th style="border:1px solid #ddd;padding:8px;text-align:left">默认值</th>
      <th style="border:1px solid #ddd;padding:8px;text-align:left">说明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="border:1px solid #ddd;padding:8px"><code>tableId</code> 数据源</td>
      <td style="border:1px solid #ddd;padding:8px">string</td>
      <td style="border:1px solid #ddd;padding:8px">—</td>
      <td style="border:1px solid #ddd;padding:8px">必填。数据表；切换后清空地区字段与筛选</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px"><code>conjunction</code> 连接方式</td>
      <td style="border:1px solid #ddd;padding:8px">and / or</td>
      <td style="border:1px solid #ddd;padding:8px">and</td>
      <td style="border:1px solid #ddd;padding:8px">多条筛选条件的组合逻辑</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px"><code>conditions</code> 筛选条件</td>
      <td style="border:1px solid #ddd;padding:8px">array</td>
      <td style="border:1px solid #ddd;padding:8px">[]</td>
      <td style="border:1px solid #ddd;padding:8px">每条为 字段 + 操作符 + 值；为空时统计全表</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px"><code>regionFieldId</code> 地区字段</td>
      <td style="border:1px solid #ddd;padding:8px">string</td>
      <td style="border:1px solid #ddd;padding:8px">—</td>
      <td style="border:1px solid #ddd;padding:8px">必填。仅列出<strong>单选 / 文本</strong>字段</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px"><code>showTitle</code> 展示标题</td>
      <td style="border:1px solid #ddd;padding:8px">boolean</td>
      <td style="border:1px solid #ddd;padding:8px">false</td>
      <td style="border:1px solid #ddd;padding:8px">是否在地图上方显示标题</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px"><code>title</code> 标题</td>
      <td style="border:1px solid #ddd;padding:8px">string</td>
      <td style="border:1px solid #ddd;padding:8px">地区分布</td>
      <td style="border:1px solid #ddd;padding:8px">地图标题文案</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px"><code>showLabels</code> 显示城市</td>
      <td style="border:1px solid #ddd;padding:8px">boolean</td>
      <td style="border:1px solid #ddd;padding:8px">true</td>
      <td style="border:1px solid #ddd;padding:8px">地图上是否标注省份名称</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px"><code>showValues</code> 显示数值</td>
      <td style="border:1px solid #ddd;padding:8px">boolean</td>
      <td style="border:1px solid #ddd;padding:8px">false</td>
      <td style="border:1px solid #ddd;padding:8px">地图上是否标注各省记录数</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px"><code>color</code> 颜色</td>
      <td style="border:1px solid #ddd;padding:8px">color</td>
      <td style="border:1px solid #ddd;padding:8px"><code>--ccm-chart-B500</code></td>
      <td style="border:1px solid #ddd;padding:8px">热力<strong>高值色</strong>，低值色随主题自动取色</td>
    </tr>
  </tbody>
</table>

### 筛选操作符

<table style="border-collapse:collapse;width:100%;font-size:14px">
  <thead>
    <tr style="background:#f3f4f6">
      <th style="border:1px solid #ddd;padding:8px;text-align:left">操作符</th>
      <th style="border:1px solid #ddd;padding:8px;text-align:left">适用字段类型</th>
      <th style="border:1px solid #ddd;padding:8px;text-align:left">说明</th>
    </tr>
  </thead>
  <tbody>
    <tr><td style="border:1px solid #ddd;padding:8px">等于 / 不等于</td><td style="border:1px solid #ddd;padding:8px">全部类型</td><td style="border:1px solid #ddd;padding:8px">值相等比较</td></tr>
    <tr><td style="border:1px solid #ddd;padding:8px">包含</td><td style="border:1px solid #ddd;padding:8px">文本、多选</td><td style="border:1px solid #ddd;padding:8px">文本是否包含指定内容</td></tr>
    <tr><td style="border:1px solid #ddd;padding:8px">大于 / 小于 / 大于等于 / 小于等于</td><td style="border:1px solid #ddd;padding:8px">数字、货币、日期</td><td style="border:1px solid #ddd;padding:8px">数值或时间比较</td></tr>
    <tr><td style="border:1px solid #ddd;padding:8px">为空 / 不为空</td><td style="border:1px solid #ddd;padding:8px">全部类型</td><td style="border:1px solid #ddd;padding:8px">单元格是否为空</td></tr>
  </tbody>
</table>

## 省份匹配规则

地区字段的值会经过归一化后匹配到省级行政区。**匹配优先级**：

1. 与规范名完全一致（如 `广东省`、`北京市`）
2. 与常用别名完全一致（如 `广东`、`北京`、`广西`）
3. 值中包含别名（如 `广东省广州市` → 广东省、`河北石家庄` → 河北省）

<details>
<summary>点击查看 34 个省级行政区规范名与别名（完整映射表）</summary>

<table style="border-collapse:collapse;width:100%;font-size:13px">
  <thead>
    <tr style="background:#f3f4f6">
      <th style="border:1px solid #ddd;padding:6px;text-align:left">规范名</th>
      <th style="border:1px solid #ddd;padding:6px;text-align:left">别名</th>
      <th style="border:1px solid #ddd;padding:6px;text-align:left">规范名</th>
      <th style="border:1px solid #ddd;padding:6px;text-align:left">别名</th>
    </tr>
  </thead>
  <tbody>
    <tr><td style="border:1px solid #ddd;padding:6px">北京市</td><td style="border:1px solid #ddd;padding:6px">北京</td><td style="border:1px solid #ddd;padding:6px">湖南省</td><td style="border:1px solid #ddd;padding:6px">湖南</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">天津市</td><td style="border:1px solid #ddd;padding:6px">天津</td><td style="border:1px solid #ddd;padding:6px">广东省</td><td style="border:1px solid #ddd;padding:6px">广东</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">河北省</td><td style="border:1px solid #ddd;padding:6px">河北</td><td style="border:1px solid #ddd;padding:6px">广西壮族自治区</td><td style="border:1px solid #ddd;padding:6px">广西</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">山西省</td><td style="border:1px solid #ddd;padding:6px">山西</td><td style="border:1px solid #ddd;padding:6px">海南省</td><td style="border:1px solid #ddd;padding:6px">海南</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">内蒙古自治区</td><td style="border:1px solid #ddd;padding:6px">内蒙古</td><td style="border:1px solid #ddd;padding:6px">重庆市</td><td style="border:1px solid #ddd;padding:6px">重庆</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">辽宁省</td><td style="border:1px solid #ddd;padding:6px">辽宁</td><td style="border:1px solid #ddd;padding:6px">四川省</td><td style="border:1px solid #ddd;padding:6px">四川</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">吉林省</td><td style="border:1px solid #ddd;padding:6px">吉林</td><td style="border:1px solid #ddd;padding:6px">贵州省</td><td style="border:1px solid #ddd;padding:6px">贵州</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">黑龙江省</td><td style="border:1px solid #ddd;padding:6px">黑龙江</td><td style="border:1px solid #ddd;padding:6px">云南省</td><td style="border:1px solid #ddd;padding:6px">云南</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">上海市</td><td style="border:1px solid #ddd;padding:6px">上海</td><td style="border:1px solid #ddd;padding:6px">西藏自治区</td><td style="border:1px solid #ddd;padding:6px">西藏</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">江苏省</td><td style="border:1px solid #ddd;padding:6px">江苏</td><td style="border:1px solid #ddd;padding:6px">陕西省</td><td style="border:1px solid #ddd;padding:6px">陕西</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">浙江省</td><td style="border:1px solid #ddd;padding:6px">浙江</td><td style="border:1px solid #ddd;padding:6px">甘肃省</td><td style="border:1px solid #ddd;padding:6px">甘肃</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">安徽省</td><td style="border:1px solid #ddd;padding:6px">安徽</td><td style="border:1px solid #ddd;padding:6px">青海省</td><td style="border:1px solid #ddd;padding:6px">青海</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">福建省</td><td style="border:1px solid #ddd;padding:6px">福建</td><td style="border:1px solid #ddd;padding:6px">宁夏回族自治区</td><td style="border:1px solid #ddd;padding:6px">宁夏</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">江西省</td><td style="border:1px solid #ddd;padding:6px">江西</td><td style="border:1px solid #ddd;padding:6px">新疆维吾尔自治区</td><td style="border:1px solid #ddd;padding:6px">新疆</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">山东省</td><td style="border:1px solid #ddd;padding:6px">山东</td><td style="border:1px solid #ddd;padding:6px">台湾省</td><td style="border:1px solid #ddd;padding:6px">台湾</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">河南省</td><td style="border:1px solid #ddd;padding:6px">河南</td><td style="border:1px solid #ddd;padding:6px">香港特别行政区</td><td style="border:1px solid #ddd;padding:6px">香港</td></tr>
    <tr><td style="border:1px solid #ddd;padding:6px">湖北省</td><td style="border:1px solid #ddd;padding:6px">湖北</td><td style="border:1px solid #ddd;padding:6px">澳门特别行政区</td><td style="border:1px solid #ddd;padding:6px">澳门</td></tr>
  </tbody>
</table>

</details>

### 匹配示例

<table style="border-collapse:collapse;width:100%;font-size:14px">
  <thead>
    <tr style="background:#f3f4f6">
      <th style="border:1px solid #ddd;padding:8px;text-align:left">字段值</th>
      <th style="border:1px solid #ddd;padding:8px;text-align:left">匹配结果</th>
      <th style="border:1px solid #ddd;padding:8px;text-align:left">说明</th>
    </tr>
  </thead>
  <tbody>
    <tr><td style="border:1px solid #ddd;padding:8px"><code>广东省</code></td><td style="border:1px solid #ddd;padding:8px">广东省</td><td style="border:1px solid #ddd;padding:8px">规范名精确匹配</td></tr>
    <tr><td style="border:1px solid #ddd;padding:8px"><code>广东</code></td><td style="border:1px solid #ddd;padding:8px">广东省</td><td style="border:1px solid #ddd;padding:8px">别名匹配</td></tr>
    <tr><td style="border:1px solid #ddd;padding:8px"><code>广东省广州市</code></td><td style="border:1px solid #ddd;padding:8px">广东省</td><td style="border:1px solid #ddd;padding:8px">值包含别名「广东」</td></tr>
    <tr><td style="border:1px solid #ddd;padding:8px"><code>河北石家庄</code></td><td style="border:1px solid #ddd;padding:8px">河北省</td><td style="border:1px solid #ddd;padding:8px">值包含别名「河北」</td></tr>
    <tr><td style="border:1px solid #ddd;padding:8px"><code>深圳市</code></td><td style="border:1px solid #ddd;padding:8px">—（不匹配）</td><td style="border:1px solid #ddd;padding:8px">市级值不参与匹配，请使用省级值</td></tr>
    <tr><td style="border:1px solid #ddd;padding:8px"><code>国外</code> / 空值</td><td style="border:1px solid #ddd;padding:8px">—（不匹配）</td><td style="border:1px solid #ddd;padding:8px">非中国地区不展示</td></tr>
  </tbody>
</table>

## 技术实现

<div style="display:grid;grid-template-columns:2fr 1fr;gap:16px">

<div>

**数据流**

1. 用户选择数据表，组件读取表内字段元信息（`getFieldMetaList`），供筛选器与地区字段选择
2. 分页读取记录（`table.getRecords`），逐条求值筛选条件（AND / OR）
3. 命中记录的「地区字段」值经 `matchProvince` 归一化匹配到省级行政区，累加计数
4. 将 `{ 省份名: 记录数 }` 序列化为 ECharts map 系列数据
5. `setOption` 渲染热力图；监听 `onDataChange` 实时刷新

</div>

<div style="border:1px solid #ddd;border-radius:6px;padding:12px;background:#fafafa">

**核心模块**

- `countByRegion` — 读记录 + 筛选 + 分组计数
- `matchesFilter` / `evalCondition` — 筛选求值
- `matchProvince` — 省份别名匹配
- `MapView` — ECharts 渲染（visualMap 热力）
- `ConfigPanel` — 数据源 / 筛选 / 地区字段 / 展示选项

</div>

</div>

**代码骨架**

```ts
import * as echarts from 'echarts/core';
import chinaGeoJSON from '../../assets/china.json';

echarts.registerMap('china', chinaGeoJSON as any); // 仅注册中国地图

// 统计：省份 -> 记录数
const counts = await countByRegion(config, fieldMetas);

// 渲染热力图
chart.setOption({
  visualMap: { inRange: { color: [lowColor, highColor] } },
  series: [{
    type: 'map',
    map: 'china',
    data: PROVINCES.map(p => ({ name: p.name, value: counts[p.name] || 0 })),
  }],
});
```

## 项目结构

```text
src/
├─ assets/
│  └─ china.json                  # 中国地图 GeoJSON（34 省级行政区）
├─ components/
│  ├─ ChinaMap/                   # 本组件
│  │  ├─ index.tsx                # 主逻辑：状态、配置面板、地图渲染
│  │  └─ style.scss               # 样式
│  ├─ Item/                       # 配置表单行组件（通用）
│  ├─ ColorPicker/                # 主题色选择器（通用）
│  └─ LoadApp/                    # 语言环境包装（通用）
├─ locales/
│  ├─ zh.json / en.json / jp.json # 多语言文案
├─ App.tsx                        # 组件入口
└─ hooks.ts                       # useTheme / useConfig
```

## 开发与构建

```bash
# 安装依赖
npm install

# 本地开发
npm run dev

# 类型检查 + 生产构建
npm run build
```

> **部署说明**：`package.json` 中的 `output` 字段指定了部署目录（`dist`），平台将直接部署该目录。**每次提交前，都需要手动执行 `npm run build` 生成最新部署产物。**

## 常见问题

<details><summary><b>Q1：地图上某些省份没有热力颜色？</b></summary>
<p>说明该省份没有匹配到任何记录，可能原因：① 该省确实无数据；② 地区字段的值为市/区一级（如“深圳市”），当前仅支持省级匹配；③ 值写法错误（如“广东省”误写为“广东市”）。</p>
</details>

<details><summary><b>Q2：只支持中国地图吗？</b></summary>
<p>是。组件内置并仅注册中国（34 个省级行政区）地图 GeoJSON，值只会匹配中国省份，不匹配其他地区。</p>
</details>

<details><summary><b>Q3：如何按销售额等数值展示，而不是记录数？</b></summary>
<p>当前热力值为该省记录数。后续可扩展：在配置中增加可选「数值字段」，将同省记录改为对该字段求和（如各省销售额）。</p>
</details>

<details><summary><b>Q4：修改颜色后地图配色没有变化？</b></summary>
<p>旧版本存在该问题——主题色变量从 <code>html</code> 读取不到（变量定义在 <code>body</code> 上）。最新版本已修复为从 <code>document.body</code> 读取并解析，换色即时生效。</p>
</details>

<details><summary><b>Q5：地图渲染后是全屏/深色适配问题？</b></summary>
<p>展示态与全屏态使用透明背景并跟随仪表盘主题；全屏态需保证 <code>html, body</code> 背景透明（默认已处理）。</p>
</details>

## 版本记录

<ul>
  <li><strong>v1.0.0</strong> — 首个版本：中国地图热力图，支持数据源 / 筛选构建器 / 地区字段（单选·文本）/ 显示城市 / 显示数值 / 主题色，修复配色不随主题变量生效的问题。</li>
</ul>

## 参考链接

- [Lark Base JSSDK Dashboard 插件 API 文档](https://bytedance.larkoffice.com/docx/IahqdOrCto2xAKxPV7Oc8gyenfg)（仪表盘插件状态机与接口说明）
- [Apache ECharts 官方文档](https://echarts.apache.org/zh/index.html)
- 中国地图 GeoJSON 来源：DataV.GeoAtlas（阿里云 DataV 地理小工具）<sup id="fnref1"><a href="#fn1">1</a></sup>

---

<section class="footnotes">

1. <span id="fn1"><a href="#fnref1">↩</a></span> <code>src/assets/china.json</code> 取自 DataV.GeoAtlas 全国省级行政区边界数据（`areas_v3/bound/100000_full.json`），包含 34 个省级行政区（含台湾、香港、澳门）。

</section>