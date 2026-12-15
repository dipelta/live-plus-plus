/** 排行分区 mock（20/21 稿）：根分区 + 子分区；cats 为 mock 房间分类映射 */
export interface Partition {
  name: string;
  children: string[];
  /** 命中 mock 房间 category 的关键字 */
  cats: string[];
}

export const PARTITIONS: Partition[] = [
  { name: '游戏', children: ['英雄联盟', 'CS2', 'DOTA2', '王者荣耀', '和平精英', '永劫无间', '单机游戏', '网游怀旧'], cats: ['英雄联盟', 'CS2', 'DOTA2', '王者荣耀', '和平精英', '永劫无间', '单机', '棋牌'] },
  { name: '娱乐', children: ['颜值', '脱口秀', '户外', '萌宠'], cats: ['颜值', '户外'] },
  { name: '音乐', children: ['演唱', '乐器', '电台'], cats: ['音乐'] },
  { name: '学习', children: ['语言', '考试', '技能'], cats: ['学习'] },
  { name: '生活', children: ['美食', '手工', '健身'], cats: [] },
  { name: '数码', children: ['手机', '电脑', '摄影'], cats: [] },
  { name: '户外', children: ['徒步', '篮球', '骑行'], cats: ['户外'] },
  { name: '知识', children: ['科技', '历史', '心理'], cats: [] },
];

export function findPartition(name: string): Partition | undefined {
  return PARTITIONS.find((p) => p.name === name);
}
