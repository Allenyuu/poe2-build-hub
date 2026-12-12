import type { BaseClassId, BaseClassInfo } from '../../types/build'

export const baseClasses: Record<BaseClassId, BaseClassInfo> = {
  mercenary: { id: 'mercenary', name: '傭兵', en: 'Mercenary', attrs: '力／敏', color: '#c8a86b' },
  shadow: { id: 'shadow', name: '暗影', en: 'Shadow', attrs: '敏／智', color: '#a78bfa' },
  warrior: { id: 'warrior', name: '戰士', en: 'Warrior', attrs: '純力', color: '#ef4444' },
  ranger: { id: 'ranger', name: '遊俠', en: 'Ranger', attrs: '純敏', color: '#4ade80' },
  witch: { id: 'witch', name: '女巫', en: 'Witch', attrs: '純智', color: '#818cf8' },
  sorceress: { id: 'sorceress', name: '魔法使', en: 'Sorceress', attrs: '純智', color: '#38bdf8' },
  monk: { id: 'monk', name: '武僧', en: 'Monk', attrs: '敏／智', color: '#2dd4bf' },
  duelist: { id: 'duelist', name: '決鬥者', en: 'Duelist', attrs: '力／敏', color: '#fb923c' },
  huntress: { id: 'huntress', name: '狩獵者', en: 'Huntress', attrs: '純敏', color: '#84cc16' },
  druid: { id: 'druid', name: '德魯伊', en: 'Druid', attrs: '力／智', color: '#f59e0b' },
}

export const baseClassList: BaseClassInfo[] = Object.values(baseClasses)
