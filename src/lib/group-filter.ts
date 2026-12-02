/**
 * 分组展示过滤。
 *
 * 主站 /api/pricing 的 group_ratio 与模型 enable_groups 会带上两类文档站不展示
 * 的分组：
 *
 * - `default`：用户默认分组，属于控制台语义；
 * - 名称含「下游对接」的分组：只对下游渠道开放的对接分组。
 *
 * 接口返回的分组列表、计数、筛选、搜索以及由分组推导的最低价都先经过这里，
 * 避免隐藏分组从其他入口泄漏。独立成模块是为了不让 group-baseline.ts 的九语言
 * 分组说明被模型目录、状态页等只需要判断函数的客户端 chunk 引入。
 */

/** 该分组是否在文档站展示 */
export function isDisplayGroup(name: string): boolean {
  return name !== 'default' && !name.includes('下游对接');
}

/** 过滤一组分组名，保留原顺序；接口缺字段时返回空数组 */
export function filterDisplayGroups(groups: ReadonlyArray<string> | undefined): string[] {
  return groups?.filter(isDisplayGroup) ?? [];
}

/** 过滤「分组名 → 倍率」映射，只保留可展示分组 */
export function filterGroupRatio(ratios: Record<string, number>): Record<string, number> {
  return Object.fromEntries(Object.entries(ratios).filter(([name]) => isDisplayGroup(name)));
}
