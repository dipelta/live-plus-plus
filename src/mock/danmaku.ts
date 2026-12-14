/** 弹幕 mock（FR-06 显示）：双栏播放页弹幕列表演示数据 */
export interface DanmakuItem {
  user: string;
  text: string;
  color: string;
}

export const MOCK_DANMAKU: DanmakuItem[] = [
  { user: '风铃', text: '这波操作可以啊', color: '#FF8A65' },
  { user: '老陈', text: '66666666', color: '#347ED3' },
  { user: '小雅', text: '主播今天状态不错', color: '#FF8A65' },
  { user: '阿土', text: '求个房管', color: '#347ED3' },
  { user: 'Luna', text: '来了来了', color: '#FF8A65' },
  { user: 'Kira', text: '前排围观', color: '#347ED3' },
  { user: '晚安', text: '声音有点小', color: '#FF8A65' },
  { user: '教官', text: '这枪法没谁了', color: '#347ED3' },
  { user: '赛事君', text: '回放什么时候更新', color: '#FF8A65' },
  { user: '阿吉', text: '打卡打卡', color: '#347ED3' },
  { user: '熊猫', text: '这也太秀了吧', color: '#FF8A65' },
  { user: '夜猫', text: '刚进来，发生什么了', color: '#347ED3' },
];
