import { PokemonId } from './types';

export type Lang = 'zh' | 'en';

export interface LevelI18n {
  pokemonName: string;
  elementName: string;
  title: string;
  missionText: string;
  hintText: string;
  skillName: string;
}

export const LEVEL_I18N: Record<Lang, Record<number, LevelI18n>> = {
  zh: {
    1: {
      pokemonName: '小火龙',
      elementName: '火属性',
      title: '火山熔岩谷',
      missionText: '帮小火龙用 🔥喷射火焰 融化挡路的冰块，收集火焰星并拿到精灵球！',
      hintText: '试试这样拼：向右(1) → 🔥喷射火焰 → 向右(2) → 向上(2) → 向右(2)',
      skillName: '喷射火焰',
    },
    2: {
      pokemonName: '皮卡丘',
      elementName: '电属性',
      title: '雷电发电站',
      missionText: '让皮卡丘 🦘跳过 高压电沟，用 ⚡十万伏特 给蓄电池充能打开激光门！',
      hintText: '试试这样拼：向右(1) → 🦘跳跃 → ⚡十万伏特 → 向右(4)',
      skillName: '十万伏特',
    },
    3: {
      pokemonName: '伊布',
      elementName: '一般 / 进化属性',
      title: '奇幻微风草原',
      missionText: '用 🔁重复积木 搭配 ✨高速星星，点亮魔法水晶搭出彩虹桥，到达进化祭坛！',
      hintText: '小窍门：把「向右(1) → 向上(1) → ✨高速星星 → 向右(2)」放进 🔁重复(2次) 里！',
      skillName: '高速星星',
    },
  },
  en: {
    1: {
      pokemonName: 'Charmander',
      elementName: 'Fire Type',
      title: 'Volcano Valley',
      missionText: 'Use 🔥Ember to melt the blocking ice, collect stars, and reach the Pokéball!',
      hintText: 'Try this: Right(1) → 🔥Ember → Right(2) → Up(2) → Right(2)',
      skillName: 'Ember',
    },
    2: {
      pokemonName: 'Pikachu',
      elementName: 'Electric Type',
      title: 'Thunder Plant',
      missionText: '🦘Jump over the electric trench, then use ⚡Thunderbolt to charge the battery and open the laser gate!',
      hintText: 'Try this: Right(1) → 🦘Jump → ⚡Thunderbolt → Right(4)',
      skillName: 'Thunderbolt',
    },
    3: {
      pokemonName: 'Eevee',
      elementName: 'Normal Type',
      title: 'Breeze Meadow',
      missionText: 'Use a 🔁Repeat loop with ✨Swift to bloom magic crystals into flower bridges and reach the Pokéball!',
      hintText: 'Tip: Put "Right(1) → Up(1) → ✨Swift → Right(2)" inside a 🔁Repeat(×2) block!',
      skillName: 'Swift',
    },
  },
};

export const UI_TEXT = {
  zh: {
    appTitle: '宝可梦编程乐园',
    appSub: 'PokéScratch · iPad 少儿编程',
    hint: '提示',
    hintTooltip: '查看过关提示',
    gridTooltip: '显示网格坐标',
    soundOnTooltip: '关闭音效',
    soundOffTooltip: '开启音效',
    resetTooltip: '重置舞台',
    run: '运行',
    stop: '停止',
    totalStarsTooltip: '已获得总星数',
    profHintPrefix: '💡 博士小提示：',
    gotIt: '知道了',
    // Stage labels
    jumpLabel: '跳过去',
    batteryCharged: '已满电',
    batteryNeed: '需充能',
    gateLabel: '电门',
    // Workspace
    paletteIdle: '点击积木拼程序',
    paletteInLoop: '点击积木放入循环',
    exitLoop: '完成循环 ✓',
    clear: '清空',
    clearTooltip: '清空所有积木',
    start: '开始',
    emptyScript: '👆 点上面的彩色积木，把指令拼在绿旗后面，再点右上角「▶ 运行」！',
    repeatLabel: '重复',
    repeatPlaceholder: '点上方积木放进来',
    blocks: {
      right: '向右',
      left: '向左',
      up: '向上',
      down: '向下',
      jump: '跳跃',
      repeat: '重复',
    },
    jumpDirLabel: {
      right: '向右跳',
      left: '向左跳',
      up: '向上跳',
      down: '向下跳',
    },
    tapToTurn: '点击改方向',
    // Runtime messages
    msgEmpty: '请先在下方拼上积木，再点击运行哦！',
    msgGo: (name: string) => `${name}出发啦！`,
    msgBlocked: '哎呀，前面走不通啦！试试换个方向吧～',
    msgBlockedIce: '冰块挡路了！试试用 🔥喷射火焰 融化它！',
    msgBlockedHazard: '前面是高压电沟！试试用 🦘跳跃 跳过去！',
    msgBlockedGate: '激光门关着呢！先用 ⚡十万伏特 给蓄电池充能！',
    msgBlockedCrystal: '先用 ✨高速星星 点亮水晶，变成彩虹花桥！',
    msgJumpFail: '落脚点被挡住了，调整一下起跳位置吧！',
    msgJumpOk: '漂亮的一跳！',
    msgIceMelted: '🔥 冰块融化啦，道路畅通！',
    msgBatteryCharged: '⚡ 蓄电池充满电，激光门打开啦！',
    msgCrystalBloomed: '✨ 魔法水晶盛开，彩虹花桥出现啦！',
    msgSkillNoTarget: (skill: string) => `${skill}！（身边暂时没有可互动的机关）`,
    msgWin: (name: string) => `太棒了！${name}拿到精灵球啦！🎉`,
    msgIncomplete: '指令执行完啦，但还没走到精灵球哦，再加几块积木试试！',
    // Victory modal
    victoryTitle: (id: number) => `关卡 ${id} 挑战成功！`,
    victorySub: (name: string, title: string) => `${name}在「${title}」顺利拿到了精灵球！`,
    victory3Star: '🌟 满分三星！你真是一位小小宝可梦编程大师！',
    victoryMoreStar: '试着收集所有星星，并用更少的积木拿满 3 颗星吧！',
    replay: '再玩一次',
    nextLevel: (name: string) => `下一关：${name} →`,
    allClear: '🎉 全部通关！回到第 1 关',
  },
  en: {
    appTitle: 'PokéScratch',
    appSub: 'Kids Coding for iPad',
    hint: 'Hint',
    hintTooltip: 'Show level hint',
    gridTooltip: 'Toggle grid coordinates',
    soundOnTooltip: 'Mute sound',
    soundOffTooltip: 'Unmute sound',
    resetTooltip: 'Reset stage',
    run: 'Run',
    stop: 'Stop',
    totalStarsTooltip: 'Total stars earned',
    profHintPrefix: '💡 Hint: ',
    gotIt: 'Got it',
    // Stage labels
    jumpLabel: 'Jump',
    batteryCharged: 'Charged',
    batteryNeed: 'Charge',
    gateLabel: 'Gate',
    // Workspace
    paletteIdle: 'Tap blocks to code',
    paletteInLoop: 'Tap blocks into loop',
    exitLoop: 'Done Loop ✓',
    clear: 'Clear',
    clearTooltip: 'Clear all blocks',
    start: 'Start',
    emptyScript: '👆 Tap colorful blocks above to snap them after the green flag, then tap ▶ Run!',
    repeatLabel: 'Repeat',
    repeatPlaceholder: 'Tap blocks above',
    blocks: {
      right: 'Right',
      left: 'Left',
      up: 'Up',
      down: 'Down',
      jump: 'Jump',
      repeat: 'Repeat',
    },
    jumpDirLabel: {
      right: 'Jump →',
      left: 'Jump ←',
      up: 'Jump ↑',
      down: 'Jump ↓',
    },
    tapToTurn: 'Tap to change direction',
    // Runtime messages
    msgEmpty: 'Tap some blocks below to build a program first!',
    msgGo: (name: string) => `${name}, let's go!`,
    msgBlocked: 'Oops, path blocked! Try another direction.',
    msgBlockedIce: 'Ice is in the way! Use 🔥Ember to melt it!',
    msgBlockedHazard: 'Electric trench ahead! Use 🦘Jump to leap over!',
    msgBlockedGate: 'Laser gate is locked! Use ⚡Thunderbolt on the battery first!',
    msgBlockedCrystal: 'Use ✨Swift to bloom the crystal into a flower bridge!',
    msgJumpFail: 'Landing spot is blocked! Adjust your jump position.',
    msgJumpOk: 'Nice jump!',
    msgIceMelted: '🔥 Ice melted! The path is clear!',
    msgBatteryCharged: '⚡ Battery charged! Laser gate opened!',
    msgCrystalBloomed: '✨ Crystal bloomed into a rainbow bridge!',
    msgSkillNoTarget: (skill: string) => `${skill}! (No nearby object to activate)`,
    msgWin: (name: string) => `Awesome! ${name} got the Pokéball! 🎉`,
    msgIncomplete: 'Program finished, but not at the Pokéball yet. Add more blocks!',
    // Victory modal
    victoryTitle: (id: number) => `Level ${id} Complete!`,
    victorySub: (name: string, title: string) => `${name} reached the Pokéball in ${title}!`,
    victory3Star: '🌟 Perfect 3 Stars! You are a Pokémon Coding Master!',
    victoryMoreStar: 'Collect all stars with fewer blocks to earn 3 stars!',
    replay: 'Replay',
    nextLevel: (name: string) => `Next: ${name} →`,
    allClear: '🎉 All Clear! Back to Level 1',
  },
} as const;

export const POKEMON_ALT: Record<Lang, Record<PokemonId, string>> = {
  zh: { charmander: '小火龙', pikachu: '皮卡丘', eevee: '伊布' },
  en: { charmander: 'Charmander', pikachu: 'Pikachu', eevee: 'Eevee' },
};
