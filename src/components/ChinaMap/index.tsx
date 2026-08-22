import './style.scss';
import React, { useEffect, useRef, useState } from 'react';
import { dashboard, bitable, DashboardState, IConfig, FieldType, IFieldMeta, IOpenCellValue } from "@lark-base-open/js-sdk";
import { Button, Select, Input, Switch } from '@douyinfe/semi-ui';
import { useTranslation } from 'react-i18next';
import { TFunction } from 'i18next/typescript/t';
import classnames from 'classnames';
import * as echarts from 'echarts/core';
import { MapChart } from 'echarts/charts';
import { TooltipComponent, VisualMapComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import chinaGeoJSON from '../../assets/china.json';
import { ColorPicker } from '../ColorPicker';
import { Item } from '../Item';
import { useConfig } from '../../hooks';

echarts.use([MapChart, TooltipComponent, VisualMapComponent, CanvasRenderer]);
echarts.registerMap('china', chinaGeoJSON as any);

/* ---------------- 配置类型 ---------------- */

interface IFilterCondition {
  fieldId: string;
  operator: string;
  /** 值统一存字符串 */
  value: string;
}

interface IMapConfig {
  tableId?: string;
  conjunction: 'and' | 'or';
  conditions: IFilterCondition[];
  /** 地区字段：单选 / 文本 */
  regionFieldId: string;
  title: string;
  showTitle: boolean;
  /** 地图上显示省份名称 */
  showLabels: boolean;
  /** 地图上显示数值（记录数） */
  showValues: boolean;
  /** 热力高值颜色（主题色） */
  color: string;
}

const defaultConfig = (t: TFunction<"translation", undefined>): IMapConfig => ({
  tableId: undefined,
  conjunction: 'and',
  conditions: [],
  regionFieldId: '',
  title: t('map.title'),
  showTitle: false,
  showLabels: true,
  showValues: false,
  color: 'var(--ccm-chart-B500)',
})

/** 地区字段仅支持单选或文本 */
const REGION_FIELD_TYPES = [FieldType.SingleSelect, FieldType.Text]

/* ---------------- 单元格值归一化与筛选求值 ---------------- */

function cellToText(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) {
    return value.map((item) => {
      if (item == null) return ''
      if (typeof item !== 'object') return String(item)
      const o = item as any
      return String(o.text ?? o.name ?? o.id ?? JSON.stringify(o))
    }).join(' ')
  }
  if (typeof value === 'object') {
    const o = value as any
    if ('text' in o) return String(o.text ?? '')
    if ('name' in o) return String(o.name ?? '')
    return String(value)
  }
  return String(value)
}

function isEmptyCell(value: unknown): boolean {
  if (value == null) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}

function compText(op: string, a: string, b: string): boolean {
  switch (op) {
    case 'isNot': return a !== b
    case 'contains': return a.includes(b)
    default: return a === b
  }
}

function compNum(op: string, a: number, b: number): boolean {
  switch (op) {
    case 'isNot': return a !== b
    case 'isGreater': return a > b
    case 'isGreaterEqual': return a >= b
    case 'isLess': return a < b
    case 'isLessEqual': return a <= b
    default: return a === b
  }
}

function evalCondition(recordFields: Record<string, IOpenCellValue>, cond: IFilterCondition, meta: IFieldMeta | undefined): boolean {
  const raw = cond.fieldId ? recordFields[cond.fieldId] : undefined
  const op = cond.operator
  if (op === 'isEmpty') return isEmptyCell(raw)
  if (op === 'isNotEmpty') return !isEmptyCell(raw)
  if (!meta) return compText(op, cellToText(raw), cond.value)

  switch (meta.type) {
    case FieldType.Checkbox: {
      const cv = raw === true || raw === 1 || raw === '1'
      const tgt = cond.value === '1' || cond.value === 'true'
      return cv === tgt
    }
    case FieldType.DateTime: {
      const o = raw as any
      const cell = typeof raw === 'number' ? raw : (o && 'timestamp' in o ? Number(o.timestamp) || NaN : NaN)
      return compNum(op, cell, new Date(cond.value).getTime())
    }
    case FieldType.Number:
    case FieldType.Currency:
      return compNum(op, Number(raw), Number(cond.value))
    default:
      return compText(op, cellToText(raw), cond.value)
  }
}

function matchesFilter(
  recordFields: Record<string, IOpenCellValue>,
  conditions: IFilterCondition[],
  conjunction: 'and' | 'or',
  metadatas: IFieldMeta[],
): boolean {
  const valid = conditions.filter((c) => c.fieldId)
  if (!valid.length) return true
  const results = valid.map((c) => evalCondition(recordFields, c, metadatas.find((m) => m.id === c.fieldId)))
  return conjunction === 'or' ? results.some(Boolean) : results.every(Boolean)
}

/** 读取记录（应用筛选），按地区字段值分组计数 */
async function countByRegion(metric: Pick<IMapConfig, 'tableId' | 'conjunction' | 'conditions' | 'regionFieldId'>, metadatas: IFieldMeta[]): Promise<Record<string, number>> {
  const counts: Record<string, number> = {}
  if (!metric.tableId || !metric.regionFieldId) return counts
  let pageToken: string | undefined
  let hasMore = false
  try {
    const table = await bitable.base.getTable(metric.tableId)
    do {
      const res = await table.getRecords({ pageSize: 200, pageToken })
      for (const rec of res.records) {
        if (!matchesFilter(rec.fields, metric.conditions, metric.conjunction, metadatas)) continue
        const raw = cellToText(rec.fields[metric.regionFieldId])
        const province = matchProvince(raw)
        if (province) {
          counts[province] = (counts[province] || 0) + 1
        }
      }
      pageToken = res.pageToken
      hasMore = res.hasMore
    } while (hasMore)
  } catch (e) {
    console.error('count by region failed', e)
  }
  return counts
}

/* ---------------- 省份匹配 ---------------- */

/** 省级行政区：规范名（与 china.json 一致）+ 常用别名 */
const PROVINCES: { name: string, aliases: string[] }[] = [
  { name: '北京市', aliases: ['北京'] },
  { name: '天津市', aliases: ['天津'] },
  { name: '河北省', aliases: ['河北'] },
  { name: '山西省', aliases: ['山西'] },
  { name: '内蒙古自治区', aliases: ['内蒙古'] },
  { name: '辽宁省', aliases: ['辽宁'] },
  { name: '吉林省', aliases: ['吉林'] },
  { name: '黑龙江省', aliases: ['黑龙江'] },
  { name: '上海市', aliases: ['上海'] },
  { name: '江苏省', aliases: ['江苏'] },
  { name: '浙江省', aliases: ['浙江'] },
  { name: '安徽省', aliases: ['安徽'] },
  { name: '福建省', aliases: ['福建'] },
  { name: '江西省', aliases: ['江西'] },
  { name: '山东省', aliases: ['山东'] },
  { name: '河南省', aliases: ['河南'] },
  { name: '湖北省', aliases: ['湖北'] },
  { name: '湖南省', aliases: ['湖南'] },
  { name: '广东省', aliases: ['广东'] },
  { name: '广西壮族自治区', aliases: ['广西'] },
  { name: '海南省', aliases: ['海南'] },
  { name: '重庆市', aliases: ['重庆'] },
  { name: '四川省', aliases: ['四川'] },
  { name: '贵州省', aliases: ['贵州'] },
  { name: '云南省', aliases: ['云南'] },
  { name: '西藏自治区', aliases: ['西藏'] },
  { name: '陕西省', aliases: ['陕西'] },
  { name: '甘肃省', aliases: ['甘肃'] },
  { name: '青海省', aliases: ['青海'] },
  { name: '宁夏回族自治区', aliases: ['宁夏'] },
  { name: '新疆维吾尔自治区', aliases: ['新疆'] },
  { name: '台湾省', aliases: ['台湾'] },
  { name: '香港特别行政区', aliases: ['香港'] },
  { name: '澳门特别行政区', aliases: ['澳门'] },
]

/** 把记录中的地区值匹配到省级行政区规范名；匹配失败返回 null */
function matchProvince(raw: string): string | null {
  const s = raw.trim().replace(/\s+/g, '')
  if (!s) return null
  for (const p of PROVINCES) {
    if (s === p.name) return p.name
    for (const alias of p.aliases) {
      if (s === alias) return p.name
    }
  }
  // 容错：值包含省别名（如“广东省广州市”“广东-深圳”）也命中
  for (const p of PROVINCES) {
    for (const alias of p.aliases) {
      if (alias.length >= 2 && s.includes(alias)) return p.name
    }
  }
  return null
}

/* ---------------- 样式变量（跟随主题） ---------------- */

function cssVar(name: string, fallback: string): string {
  // 主题色变量定义在 body[theme-mode] 上，需从 body 读取
  const v = getComputedStyle(document.body).getPropertyValue(name).trim()
  return v || fallback
}

/** 解析配置里的 CSS 变量颜色为实际色值（跟随当前主题） */
function resolveColor(color: string, fallback: string): string {
  if (color.startsWith('var(') && color.endsWith(')')) {
    const name = color.slice(4, -1).trim()
    return cssVar(name, fallback)
  }
  return color
}

/* ---------------- 主组件 ---------------- */

export default function ChinaMap(props: { bgColor: string }) {
  const { t, i18n } = useTranslation()

  const [config, setConfig] = useState<IMapConfig>(() => defaultConfig(t))
  const [tables, setTables] = useState<{ id: string, name: string }[]>([])
  const [fieldMetas, setFieldMetas] = useState<Record<string, IFieldMeta[]>>({})
  const [counts, setCounts] = useState<Record<string, number>>({})

  const isCreate = dashboard.state === DashboardState.Create
  const isConfig = isCreate || dashboard.state === DashboardState.Config
  const timer = useRef<any>()

  useEffect(() => {
    if (isCreate) setConfig(defaultConfig(t))
  }, [i18n.language, isCreate])

  // 所有数据表
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const metas = await bitable.base.getTableMetaList()
        if (!cancelled) setTables(metas.map((m) => ({ id: m.id, name: m.name })))
      } catch (e) { console.error('load tables failed', e) }
    })()
    return () => { cancelled = true }
  }, [])

  // 数据源字段元信息（供筛选器与地区字段选择）
  useEffect(() => {
    const tableId = config.tableId
    if (!tableId) {
      setFieldMetas({})
      setCounts({})
      return
    }
    if (fieldMetas[tableId]) return
    let cancelled = false
    ;(async () => {
      try {
        const table = await bitable.base.getTable(tableId)
        const metas = await table.getFieldMetaList()
        if (!cancelled) setFieldMetas((prev) => ({ ...prev, [tableId]: metas }))
      } catch (e) { console.error('load field metas failed', e) }
    })()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.tableId])

  // 按配置分组计数（数据与筛选变化时更新）
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const metas = config.tableId ? fieldMetas[config.tableId] || [] : []
      const res = await countByRegion(config, metas)
      if (!cancelled) setCounts(res)
    })()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, fieldMetas])

  // 实时刷新
  useEffect(() => {
    const off = dashboard.onDataChange(() => {
      const metas = config.tableId ? fieldMetas[config.tableId] || [] : []
      countByRegion(config, metas).then(setCounts).catch(console.error)
    })
    return off
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, fieldMetas])

  const updateConfig = (res: IConfig) => {
    if (timer.current) clearTimeout(timer.current)
    const { customConfig } = res
    if (customConfig) {
      setConfig(customConfig as any)
      timer.current = setTimeout(() => { dashboard.setRendered() }, 3000)
    }
  }
  useConfig(updateConfig)

  const needConfig = !config.tableId || !config.regionFieldId

  return (
    <main style={{ backgroundColor: props.bgColor }} className={classnames('main', { 'main-config': isConfig })}>
      <div className='content'>
        <MapView
          t={t}
          config={config}
          counts={counts}
          isConfig={isConfig}
          needConfig={needConfig}
        />
      </div>
      {isConfig && (
        <ConfigPanel
          t={t}
          config={config}
          setConfig={setConfig}
          tables={tables}
          fieldMetas={fieldMetas[config.tableId || ''] || []}
        />
      )}
    </main>
  )
}

/* ---------------- 地图视图 ---------------- */

function MapView(props: {
  t: TFunction<"translation", undefined>
  config: IMapConfig
  counts: Record<string, number>
  isConfig: boolean
  needConfig: boolean
}) {
  const { t, config, counts, isConfig, needConfig } = props
  const { showTitle, title } = config

  const domRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)
  const [themeVersion, setThemeVersion] = useState(0)

  // 初始化 / 更新地图
  useEffect(() => {
    if (needConfig || !domRef.current) return
    if (!chartRef.current) {
      chartRef.current = echarts.init(domRef.current)
    }
    const dark = document.body.getAttribute('theme-mode')?.toLowerCase() === 'dark'
    const highColor = resolveColor(config.color, '#3370ff')
    const lowColor = cssVar(dark ? '--ccm-chart-B200' : '--ccm-chart-B50', dark ? '#203e78' : '#e1eaff')
    const borderColor = cssVar(dark ? '--ccm-chart-N300' : '--ccm-chart-N200', '#434343')
    const labelColor = cssVar('--ccm-chart-N700', '#373c43')

    const values = Object.values(counts)
    const total = values.length ? Math.max(...values) : 0
    const data = PROVINCES.map((p) => ({
      name: p.name,
      value: counts[p.name] || 0,
    }))

    /** label 内容：显示城市名称 / 显示数值，独立开关 */
    const showLabel = config.showLabels || config.showValues
    const labelFormatter = (p: any) => {
      if (!p.name) return ''
      const name = config.showLabels ? p.name : ''
      const value = config.showValues ? String(p.value ?? 0) : ''
      if (name && value) return `${name}\n${value}`
      return name || value
    }

    chartRef.current.setOption({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        formatter: (p: any) => p.name ? `${p.name}<br/>${t('map.count')}: ${p.value ?? 0}` : '',
      },
      visualMap: {
        min: 0,
        max: total || 1,
        left: 'left',
        bottom: 'bottom',
        itemWidth: 14,
        itemHeight: 110,
        calculable: true,
        text: [t('map.high'), t('map.low')],
        textStyle: { color: labelColor },
        inRange: { color: [lowColor, highColor] },
      },
      series: [{
        name: t('map.title'),
        type: 'map',
        map: 'china',
        roam: true,
        zoom: 1.0,
        label: {
          show: showLabel,
          fontSize: 10,
          color: labelColor,
          formatter: labelFormatter,
        },
        itemStyle: {
          areaColor: lowColor,
          borderColor,
          borderWidth: 0.6,
        },
        emphasis: {
          label: { show: showLabel, color: '#fff' },
          itemStyle: { areaColor: highColor },
        },
        select: { disabled: true },
        data,
      }],
    }, true)
  }, [needConfig, counts, config.color, t, isConfig, themeVersion, config.showLabels, config.showValues])

  // 主题变化时重绘（颜色重新解析后 setOption）
  useEffect(() => {
    const off = dashboard.onThemeChange(() => {
      setThemeVersion((v) => v + 1)
      chartRef.current?.resize()
    })
    return off
  }, [])

  // 尺寸自适应
  useEffect(() => {
    const dom = domRef.current
    if (!dom) return
    const ro = new ResizeObserver(() => { chartRef.current?.resize() })
    ro.observe(dom)
    return () => { ro.disconnect() }
  }, [])

  useEffect(() => {
    return () => { chartRef.current?.dispose(); chartRef.current = null }
  }, [])

  if (needConfig) {
    return (
      <div className='map-placeholder'>
        <span>{t('please.config.map')}</span>
      </div>
    )
  }

  return (
    <div className='map-wrap'>
      {showTitle && <p className={classnames('map-title', { 'map-title-config': isConfig })}>{title}</p>}
      <div ref={domRef} className={classnames('map-container', { 'map-container-config': isConfig })} />
    </div>
  )
}

/* ---------------- 配置面板 ---------------- */

function ConfigPanel(props: {
  config: IMapConfig
  setConfig: React.Dispatch<React.SetStateAction<IMapConfig>>
  tables: { id: string, name: string }[]
  fieldMetas: IFieldMeta[]
  t: TFunction<"translation", undefined>
}) {
  const { config, setConfig, tables, fieldMetas, t } = props

  const onSaveConfig = () => {
    dashboard.saveConfig({
      customConfig: config,
      dataConditions: config.tableId ? [{ tableId: config.tableId }] : [],
    } as any)
  }

  const updateCondition = (index: number, patch: Partial<IFilterCondition>) => {
    const conditions = config.conditions.slice()
    conditions[index] = { ...conditions[index], ...patch }
    setConfig({ ...config, conditions })
  }
  const removeCondition = (index: number) => {
    const conditions = config.conditions.slice()
    conditions.splice(index, 1)
    setConfig({ ...config, conditions })
  }
  const addCondition = () => {
    const firstField = fieldMetas[0]
    setConfig({
      ...config,
      conditions: config.conditions.concat({ fieldId: firstField ? firstField.id : '', operator: 'is', value: '' }),
    })
  }

  const onTableChange = (tableId: string) => {
    setConfig({ ...config, tableId: tableId || undefined, regionFieldId: '', conditions: [] })
  }

  const regionFields = fieldMetas.filter((m) => REGION_FIELD_TYPES.includes(m.type))

  return (
    <div className='config-panel'>
      <div className='form'>
        <Item label={t('label.data.source')}>
          <Select value={config.tableId || undefined} placeholder={t('please.select')} style={{ width: '100%' }} onChange={(v) => onTableChange((v as string) ?? '')}>
            {tables.map((tb) => <Select.Option value={tb.id} key={tb.id}>{tb.name}</Select.Option>)}
          </Select>
        </Item>

        <Item label={t('label.filter')}>
          <div className='filter-builder'>
            <div className='filter-head'>
              <span className='filter-conjunction-label'>{t('label.conjunction')}</span>
              <Select size='small' value={config.conjunction} style={{ width: 90 }} onChange={(v) => setConfig({ ...config, conjunction: v as 'and' | 'or' })}>
                <Select.Option value='and'>{t('conjunction.and')}</Select.Option>
                <Select.Option value='or'>{t('conjunction.or')}</Select.Option>
              </Select>
            </div>
            {config.conditions.map((cond, index) => (
              <ConditionRow
                key={`${index}-${cond.fieldId}`}
                condition={cond}
                fieldMetas={fieldMetas}
                onFieldChange={(id) => {
                  const meta = fieldMetas.find((m) => m.id === id)
                  const ops = getOperators(meta?.type)
                  const operator = ops.some((o) => o.value === cond.operator) ? cond.operator : ops[0].value
                  updateCondition(index, { fieldId: id, operator, value: '' })
                }}
                onOperatorChange={(op) => updateCondition(index, { operator: op, value: '' })}
                onValueChange={(value) => updateCondition(index, { value })}
                onRemove={() => removeCondition(index)}
                t={t}
              />
            ))}
            <Button size='small' theme='borderless' onClick={addCondition}>+ {t('filter.add')}</Button>
          </div>
        </Item>

        <Item label={t('label.region.field')}>
          <Select value={config.regionFieldId || undefined} placeholder={t('please.select')} style={{ width: '100%' }} onChange={(v) => setConfig({ ...config, regionFieldId: (v as string) ?? '' })}>
            {regionFields.map((f) => <Select.Option value={f.id} key={f.id}>{f.name}</Select.Option>)}
          </Select>
        </Item>

        <Item label={
          <div className='label-switch'>
            {t('label.display.title')}
            <Switch checked={config.showTitle} onChange={(e) => setConfig({ ...config, showTitle: !!e })} />
          </div>
        }>
          <Input disabled={!config.showTitle} value={config.title} onChange={(v) => setConfig({ ...config, title: v })} placeholder={t('map.title')} />
        </Item>

        <Item label={
          <div className='label-switch'>
            {t('label.display.labels')}
            <Switch checked={config.showLabels} onChange={(e) => setConfig({ ...config, showLabels: !!e })} />
          </div>
        } />

        <Item label={
          <div className='label-switch'>
            {t('label.display.values')}
            <Switch checked={config.showValues} onChange={(e) => setConfig({ ...config, showValues: !!e })} />
          </div>
        } />

        <Item label={t('label.color')}>
          <ColorPicker value={config.color} onChange={(v) => setConfig({ ...config, color: v })} />
        </Item>
      </div>

      <Button className='btn' theme='solid' onClick={onSaveConfig}>
        {t('confirm')}
      </Button>
    </div>
  )
}

/* ---------------- 筛选条件行（复用） ---------------- */

const ALL_EMPTY_OPS: { value: string, label: string }[] = [
  { value: 'isEmpty', label: 'op.isEmpty' },
  { value: 'isNotEmpty', label: 'op.isNotEmpty' },
]
const TEXT_OPS = ['is', 'isNot', 'contains']
const NUM_OPS = ['is', 'isNot', 'isGreater', 'isGreaterEqual', 'isLess', 'isLessEqual']
const SELECT_OPS = ['is', 'isNot']
const CHECKBOX_OPS = ['is']
const DATE_OPS = ['is', 'isNot', 'isGreater', 'isLess']

function getOperators(fieldType: FieldType | undefined): { value: string, label: string }[] {
  let main: string[] = []
  if (!fieldType) main = TEXT_OPS
  else {
    switch (fieldType) {
      case FieldType.Number:
      case FieldType.Currency: main = NUM_OPS; break
      case FieldType.SingleSelect:
      case FieldType.MultiSelect: main = SELECT_OPS; break
      case FieldType.Checkbox: main = CHECKBOX_OPS; break
      case FieldType.DateTime: main = DATE_OPS; break
      default: main = TEXT_OPS
    }
  }
  return main.map((v) => ({ value: v, label: `op.${v}` })).concat(ALL_EMPTY_OPS)
}

function ConditionRow(props: {
  condition: IFilterCondition
  fieldMetas: IFieldMeta[]
  onFieldChange: (id: string) => void
  onOperatorChange: (op: string) => void
  onValueChange: (value: string) => void
  onRemove: () => void
  t: TFunction<"translation", undefined>
}) {
  const { condition, fieldMetas, onFieldChange, onOperatorChange, onValueChange, onRemove, t } = props
  const meta = fieldMetas.find((m) => m.id === condition.fieldId)
  const ops = getOperators(meta?.type)
  const op = ops.some((o) => o.value === condition.operator) ? condition.operator : ops[0].value
  const needsValue = op !== 'isEmpty' && op !== 'isNotEmpty'

  return (
    <div className='filter-row'>
      <Select size='small' value={condition.fieldId || undefined} placeholder={t('label.field')} style={{ flex: 1, minWidth: 80 }} onChange={(v) => onFieldChange((v as string) ?? '')}>
        {fieldMetas.map((m) => <Select.Option value={m.id} key={m.id}>{m.name}</Select.Option>)}
      </Select>
      <Select size='small' value={op} style={{ width: 110 }} onChange={(v) => onOperatorChange(v as string)}>
        {ops.map((o) => <Select.Option value={o.value} key={o.value}>{t(o.label)}</Select.Option>)}
      </Select>
      {needsValue && (
        <div style={{ flex: 1, minWidth: 80 }}>
          <ConditionValue meta={meta} value={condition.value} onChange={onValueChange} t={t} />
        </div>
      )}
      <Button size='small' theme='borderless' className='filter-remove' onClick={onRemove}>{t('filter.remove')}</Button>
    </div>
  )
}

function ConditionValue(props: {
  meta: IFieldMeta | undefined
  value: string
  onChange: (v: string) => void
  t: TFunction<"translation", undefined>
}) {
  const { meta, value, onChange, t } = props
  if (!meta) {
    return <Input size='small' value={value} onChange={onChange} placeholder={t('label.value')} style={{ width: '100%' }} />
  }
  switch (meta.type) {
    case FieldType.Checkbox:
      return (
        <div className='checkbox-value'>
          <Switch checked={value === '1'} onChange={(v) => onChange(v ? '1' : '0')} />
          <span>{value === '1' ? t('value.yes') : t('value.no')}</span>
        </div>
      )
    case FieldType.SingleSelect:
    case FieldType.MultiSelect: {
      const options = ((meta as any).property?.options) || []
      return (
        <Select size='small' value={value || undefined} placeholder={t('please.select')} style={{ width: '100%' }} onChange={(v) => onChange((v as string) ?? '')}>
          {options.map((o: any) => <Select.Option value={o.name} key={o.id}>{o.name}</Select.Option>)}
        </Select>
      )
    }
    case FieldType.DateTime:
      return <Input size='small' value={value} onChange={onChange} placeholder="YYYY-MM-DD HH:mm:ss" style={{ width: '100%' }} />
    default:
      return <Input size='small' value={value} onChange={onChange} placeholder={t('label.value')} style={{ width: '100%' }} />
  }
}