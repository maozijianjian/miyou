/* =========================================================
   米游 DPS 实验室 · 武器 / 光锥 / 音擎 & 套装词条装配库
   支持：
   1. 按角色武器类型 / 命途 / 特性自动适配筛选；
   2. 现版本优先武器（原神 7.2 星烁·月曜 / 星铁 4.2-4.7 欢愉·记忆 /
      绝区零 3.3-3.4 乱流·命破·锋御挽昼）自动置顶与角色专属推荐；
   3. 「替换默认配装（避免词条重复虚高）」与「纯叠加」双模式，
      并随精炼 / 叠影 / 星级阶数(1-5)自动缩放。
   ========================================================= */
(function (root) {
  'use strict';

  var GENSHIN_WEAPON_MAP = {
    // 单手剑 (sword)
    kazuha: 'sword', bennett: 'sword', xingqiu: 'sword', furina: 'sword',
    gx_roster_001: 'sword', gx_roster_002: 'sword', gx_roster_005: 'sword', gx_roster_006: 'sword',
    gx_roster_009: 'sword', gx_roster_011: 'sword', gx_roster_016: 'sword', gx_roster_024: 'sword',
    gx_roster_025: 'sword', gx_roster_041: 'sword', gx_roster_043: 'sword', gx_roster_047: 'sword',
    gx_roster_049: 'sword', gx_roster_050: 'sword', gx_roster_051: 'sword', gx_roster_052: 'sword',
    gx_roster_053: 'sword', gx_roster_054: 'sword', gx_roster_055: 'sword', gx_roster_065: 'sword',
    gx_roster_069: 'sword', gx_roster_080: 'sword', gx_roster_094: 'sword', gx_roster_096: 'sword',
    gx_roster_097: 'sword', gx_roster_099: 'sword', gx_roster_101: 'sword', gx_roster_113: 'sword',
    // 双手剑 (claymore)
    gx_roster_014: 'claymore', gx_roster_015: 'claymore', gx_roster_019: 'claymore', gx_roster_023: 'claymore',
    gx_roster_026: 'claymore', gx_roster_033: 'claymore', gx_roster_038: 'claymore', gx_roster_057: 'claymore',
    gx_roster_070: 'claymore', gx_roster_074: 'claymore', gx_roster_078: 'claymore', gx_roster_082: 'claymore',
    gx_roster_085: 'claymore', gx_roster_086: 'claymore', gx_roster_095: 'claymore', gx_roster_104: 'claymore',
    gx_roster_107: 'claymore', gx_roster_109: 'claymore', gx_roster_114: 'claymore',
    // 长柄武器 (polearm)
    raiden: 'polearm', hutao: 'polearm', zhongli: 'polearm', xiangling: 'polearm',
    gx_roster_004: 'polearm', gx_roster_013: 'polearm', gx_roster_017: 'polearm', gx_roster_018: 'polearm',
    gx_roster_020: 'polearm', gx_roster_022: 'polearm', gx_roster_045: 'polearm', gx_roster_064: 'polearm',
    gx_roster_075: 'polearm', gx_roster_077: 'polearm', gx_roster_089: 'polearm', gx_roster_091: 'polearm',
    gx_roster_093: 'polearm', gx_roster_102: 'polearm', gx_roster_108: 'polearm', gx_roster_112: 'polearm',
    gx_roster_116: 'polearm', gx_roster_117: 'polearm',
    // 法器 (catalyst)
    neuvillette: 'catalyst',
    gx_roster_007: 'catalyst', gx_roster_010: 'catalyst', gx_roster_012: 'catalyst', gx_roster_027: 'catalyst',
    gx_roster_028: 'catalyst', gx_roster_029: 'catalyst', gx_roster_034: 'catalyst', gx_roster_035: 'catalyst',
    gx_roster_036: 'catalyst', gx_roster_037: 'catalyst', gx_roster_039: 'catalyst', gx_roster_040: 'catalyst',
    gx_roster_042: 'catalyst', gx_roster_044: 'catalyst', gx_roster_056: 'catalyst', gx_roster_061: 'catalyst',
    gx_roster_062: 'catalyst', gx_roster_063: 'catalyst', gx_roster_066: 'catalyst', gx_roster_068: 'catalyst',
    gx_roster_073: 'catalyst', gx_roster_076: 'catalyst', gx_roster_088: 'catalyst', gx_roster_090: 'catalyst',
    gx_roster_098: 'catalyst', gx_roster_100: 'catalyst', gx_roster_103: 'catalyst', gx_roster_111: 'catalyst',
    gx_roster_115: 'catalyst',
    // 弓 (bow)
    sara: 'bow', yelan: 'bow', tartaglia: 'bow',
    gx_roster_003: 'bow', gx_roster_008: 'bow', gx_roster_021: 'bow', gx_roster_030: 'bow',
    gx_roster_032: 'bow', gx_roster_046: 'bow', gx_roster_048: 'bow', gx_roster_058: 'bow',
    gx_roster_067: 'bow', gx_roster_072: 'bow', gx_roster_079: 'bow', gx_roster_081: 'bow',
    gx_roster_083: 'bow', gx_roster_084: 'bow', gx_roster_087: 'bow', gx_roster_092: 'bow',
    gx_roster_105: 'bow', gx_roster_110: 'bow'
  };

  var HSR_PATH_MAP = {
    acheron: 'nihility', pela: 'nihility',
    sparkle: 'harmony', robin: 'harmony', bronya: 'harmony', tingyun: 'harmony',
    fuxuan: 'preservation', aventurine: 'preservation',
    feixiao: 'hunt', topaz: 'hunt',
    jingliu: 'destruction', 'danheng-il': 'destruction',
    luocha: 'abundance', huohuo: 'abundance'
  };

  var CATEGORY_LABELS = {
    genshin: {
      sword: '单手剑',
      claymore: '双手剑',
      polearm: '长柄武器',
      catalyst: '法器',
      bow: '弓'
    },
    hsr: {
      nihility: '虚无',
      hunt: '巡猎',
      destruction: '毁灭',
      erudition: '智识',
      harmony: '同谐',
      preservation: '存护',
      abundance: '丰饶',
      remembrance: '记忆',
      elation: '欢愉'
    },
    zzz: {
      attack: '强攻',
      stun: '击破',
      anomaly: '异常',
      support: '支援',
      defense: '防护',
      rupture: '命破',
      ruin: '锋御'
    }
  };

  // 默认配装基准（在「替换默认配装」模式下先扣除角色初始面板中自带的常规武器/套装估算值，避免词条双重虚高）
  var BASELINE_WEAPON = {
    genshin: { baseAtk: 542, stats: { critRate: 8, critDmg: 30, dmgBonus: 18, atk: 180 } },
    hsr: { baseAtk: 560, stats: { critRate: 8, critDmg: 22, dmgBonus: 20, atk: 200 } },
    zzz: { baseAtk: 624, stats: { critRate: 10, critDmg: 24, dmgBonus: 16, atk: 220 } }
  };

  var BASELINE_SET = {
    genshin: { critRate: 8, dmgBonus: 20 },
    hsr: { critRate: 6, dmgBonus: 15 },
    zzz: { critRate: 8, dmgBonus: 15 }
  };

  var EQUIPMENT = {
    genshin: {
      weaponLabel: '武器',
      refineLabel: '精炼',
      setLabel: '圣遗物 4 件套',
      categoryName: '武器类型',
      weapons: [
        { id: 'none', category: 'all', name: '不额外装配武器', baseAtkAdd: 0, stats: {} },

        // 法器 (catalyst) — 现版本 7.2 星烁/月曜优先
        { id: 'star_orbit_codex', category: 'catalyst', metaTier: 'current', bestFor: ['gx_roster_034', 'gx_roster_042', 'gx_roster_044'], name: '星轨律典（暴击+33.1% / 星烁增伤+36% / 攻击）', baseAtkAdd: 608, stats: { critRate: 33.1, starBonus: 36, atk: 280, dmgBonus: 18 }, perRefine: { starBonus: 9, atk: 70 } },
        { id: 'lunar_dew', category: 'catalyst', metaTier: 'current', bestFor: ['gx_roster_012'], name: '月华垂露（暴伤+88.2% / 月曜增伤+32% / 生命）', baseAtkAdd: 542, stats: { critDmg: 88.2, lunarBonus: 32, hp: 2600, dmgBonus: 20 }, perRefine: { lunarBonus: 8, hp: 600 } },
        { id: 'lunar_loom', category: 'catalyst', metaTier: 'current', bestFor: ['gx_roster_039', 'gx_roster_029'], name: '纺月织梦（精通+265 / 月曜增伤+28% / 绽放增幅）', baseAtkAdd: 542, stats: { em: 265, lunarBonus: 28, dmgBonus: 24 }, perRefine: { em: 30, lunarBonus: 7 } },
        { id: 'tome', category: 'catalyst', metaTier: 'current', bestFor: ['neuvillette'], name: '万世流涌大典（暴伤+88.2% / 重击增伤+生命）', baseAtkAdd: 542, stats: { critDmg: 88.2, hp: 2400, dmgBonus: 42 }, perRefine: { dmgBonus: 10, hp: 500 } },
        { id: 'surfs_up', category: 'catalyst', metaTier: 'current', bestFor: ['gx_roster_036'], name: '冲浪时光（暴伤+88.2% / 生命+20% / 普攻增伤）', baseAtkAdd: 542, stats: { critDmg: 88.2, hp: 2800, dmgBonus: 48 }, perRefine: { hp: 700, dmgBonus: 12 } },
        { id: 'vivid_notions', category: 'catalyst', metaTier: 'current', bestFor: ['gx_roster_056'], name: '溢彩心念（暴伤+44.1% / 攻击+28% / 下落暴伤+40%）', baseAtkAdd: 674, stats: { critDmg: 84.1, atk: 320, dmgBonus: 24 }, perRefine: { critDmg: 10, atk: 80 } },
        { id: 'thousand_dreams', category: 'catalyst', bestFor: ['gx_roster_037', 'gx_roster_111'], name: '千夜浮梦（精通+265 / 元素增伤+30%）', baseAtkAdd: 542, stats: { em: 265, dmgBonus: 30 }, perRefine: { em: 16, dmgBonus: 6 } },
        { id: 'cranes_echo', category: 'catalyst', bestFor: ['gx_roster_063'], name: '鹤鸣余音（高白值 / 下落攻击增伤+28%）', baseAtkAdd: 741, stats: { atk: 300, dmgBonus: 28 }, perRefine: { dmgBonus: 13 } },
        { id: 'widsith', category: 'catalyst', name: '流浪乐章 四星（暴伤+55.1% / 随机增幅折算）', baseAtkAdd: 510, stats: { critDmg: 55.1, dmgBonus: 24, atk: 180 }, perRefine: { dmgBonus: 6, atk: 45 } },

        // 长柄武器 (polearm) — 现版本月感电/爱可菲/仆人优先
        { id: 'blood_ruins', category: 'polearm', metaTier: 'current', bestFor: ['gx_roster_020'], name: '血染荒城（暴击+22.1% / 月感电增伤+36% / 暴伤+28%）', baseAtkAdd: 674, stats: { critRate: 22.1, critDmg: 28, lunarBonus: 36 }, perRefine: { critDmg: 7, lunarBonus: 12 } },
        { id: 'fractured_halo', category: 'polearm', metaTier: 'current', bestFor: ['gx_roster_022', 'gx_roster_091'], name: '支离轮光（暴伤+66.2% / 攻击+24% / 月曜增伤+40%）', baseAtkAdd: 608, stats: { critDmg: 66.2, atk: 240, lunarBonus: 40 }, perRefine: { atk: 60, lunarBonus: 10 } },
        { id: 'symphonist', category: 'polearm', metaTier: 'current', bestFor: ['gx_roster_018'], name: '香韵奏者（暴伤+66.2% / 后台攻击+全队加攻）', baseAtkAdd: 608, stats: { critDmg: 66.2, atk: 420, dmgBonus: 16 }, perRefine: { atk: 105, dmgBonus: 4 } },
        { id: 'crimson_moon', category: 'polearm', metaTier: 'current', bestFor: ['gx_roster_004'], name: '赤月之形（暴击+22.1% / 生命之契增伤+36%）', baseAtkAdd: 674, stats: { critRate: 22.1, dmgBonus: 36 }, perRefine: { dmgBonus: 12 } },
        { id: 'homa', category: 'polearm', bestFor: ['hutao', 'zhongli'], name: '护摩之杖（暴伤+66.2% / 生命转攻）', baseAtkAdd: 608, stats: { critDmg: 66.2, hp: 3200, atk: 420 }, perRefine: { atk: 95, hp: 650 } },
        { id: 'engulf', category: 'polearm', bestFor: ['raiden', 'xiangling'], name: '薙草之稻光（充能+55.1% / 充能转攻）', baseAtkAdd: 608, stats: { energyRecharge: 55.1, atk: 460 }, perRefine: { atk: 110, energyRecharge: 5 } },
        { id: 'pjws', category: 'polearm', bestFor: ['gx_roster_064'], name: '和璞鸢（暴击+22.1% / 叠层加攻增伤）', baseAtkAdd: 674, stats: { critRate: 22.1, atk: 320, dmgBonus: 12 }, perRefine: { atk: 80, dmgBonus: 3 } },
        { id: 'catch', category: 'polearm', name: '「渔获」四星（充能+45.9% / 爆发双暴增伤）', baseAtkAdd: 510, stats: { energyRecharge: 45.9, critRate: 6, dmgBonus: 16 }, perRefine: { critRate: 1.5, dmgBonus: 4 } },
        { id: 'fav_lance', category: 'polearm', name: '西风长枪（充能+30.6% / 全队产球）', baseAtkAdd: 565, stats: { energyRecharge: 30.6 }, perRefine: { energyRecharge: 4 } },

        // 单手剑 (sword) — 现版本丝柯克/希诺宁/兹白/芙宁娜优先
        { id: 'azurelight', category: 'sword', metaTier: 'current', bestFor: ['gx_roster_047', 'gx_roster_113'], name: '苍耀（暴击+22.1% / 攻击+24% / 暴伤+40%）', baseAtkAdd: 674, stats: { critRate: 22.1, critDmg: 40, atk: 300 }, perRefine: { critDmg: 10, atk: 75 } },
        { id: 'lunar_frost_blade', category: 'sword', metaTier: 'current', bestFor: ['gx_roster_069'], name: '月魄霜华（暴伤+88.2% / 月结晶增伤+30% / 岩伤）', baseAtkAdd: 542, stats: { critDmg: 88.2, lunarBonus: 30, dmgBonus: 22 }, perRefine: { lunarBonus: 7.5, dmgBonus: 5.5 } },
        { id: 'peak_patrol', category: 'sword', metaTier: 'current', bestFor: ['gx_roster_065', 'gx_roster_001', 'gx_roster_009'], name: '岩峰巡歌（防御+82.7% / 全队元素增伤+25.6%）', baseAtkAdd: 542, stats: { def: 680, dmgBonus: 25.6 }, perRefine: { def: 120, dmgBonus: 6.4 } },
        { id: 'splendor', category: 'sword', metaTier: 'current', bestFor: ['furina'], name: '静水流涌之辉（暴伤+88.2% / 战技增伤+生命）', baseAtkAdd: 542, stats: { critDmg: 88.2, dmgBonus: 24, hp: 2800 }, perRefine: { dmgBonus: 6, hp: 700 } },
        { id: 'mistsplitter', category: 'sword', bestFor: ['gx_roster_005', 'gx_roster_011', 'gx_roster_025'], name: '雾切之回光（暴伤+44.1% / 元素增伤+40%）', baseAtkAdd: 674, stats: { critDmg: 44.1, dmgBonus: 40 }, perRefine: { dmgBonus: 10 } },
        { id: 'freedom', category: 'sword', bestFor: ['kazuha'], name: '苍古自由之誓（精通+198 / 增伤加攻）', baseAtkAdd: 608, stats: { em: 198, dmgBonus: 16, atk: 180 }, perRefine: { dmgBonus: 4, atk: 45 } },
        { id: 'jade_cutter', category: 'sword', bestFor: ['xingqiu', 'gx_roster_006'], name: '磐岩结绿（暴击+44.1% / 生命转攻）', baseAtkAdd: 542, stats: { critRate: 44.1, hp: 2600, atk: 280 }, perRefine: { hp: 650, atk: 70 } },
        { id: 'lofi', category: 'sword', bestFor: ['gx_roster_002'], name: '裁叶萃光（暴伤+88.2% / 精通转伤）', baseAtkAdd: 542, stats: { critDmg: 88.2, critRate: 4, dmgBonus: 24 }, perRefine: { critRate: 1, dmgBonus: 6 } },
        { id: 'fav_sword', category: 'sword', bestFor: ['bennett'], name: '西风剑（充能+61.3% / 全队产球）', baseAtkAdd: 454, stats: { energyRecharge: 61.3 }, perRefine: { energyRecharge: 4 } },

        // 双手剑 (claymore) — 现版本玛薇卡/基尼奇/法尔伽优先
        { id: 'thousand_blazing_suns', category: 'claymore', metaTier: 'current', bestFor: ['gx_roster_033', 'gx_roster_057'], name: '焚曜千阳（暴击+11% / 暴伤+20% / 攻击+28%）', baseAtkAdd: 741, stats: { critRate: 11, critDmg: 20, atk: 360, dmgBonus: 14 }, perRefine: { critDmg: 5, atk: 90, dmgBonus: 4 } },
        { id: 'fang_mountain_king', category: 'claymore', metaTier: 'current', bestFor: ['gx_roster_026'], name: '山王长牙（暴击+11% / 燃烧与战技爆发增伤+60%）', baseAtkAdd: 741, stats: { critRate: 11, dmgBonus: 60 }, perRefine: { dmgBonus: 15 } },
        { id: 'redhorn', category: 'claymore', metaTier: 'current', bestFor: ['gx_roster_104', 'gx_roster_023'], name: '赤角石溃杵（暴伤+88.2% / 防御转伤）', baseAtkAdd: 542, stats: { critDmg: 88.2, def: 420, dmgBonus: 22 }, perRefine: { def: 105, dmgBonus: 5.5 } },
        { id: 'verdict', category: 'claymore', bestFor: ['gx_roster_038'], name: '裁断（暴击+22.1% / 战技增伤+36%）', baseAtkAdd: 674, stats: { critRate: 22.1, atk: 240, dmgBonus: 36 }, perRefine: { atk: 60, dmgBonus: 9 } },
        { id: 'beacon', category: 'claymore', bestFor: ['gx_roster_014', 'gx_roster_015', 'gx_roster_019'], name: '苇海信标（暴击+33.1% / 受击加攻+生命）', baseAtkAdd: 608, stats: { critRate: 33.1, atk: 380, hp: 2400 }, perRefine: { atk: 95, hp: 600 } },
        { id: 'serpent_spine', category: 'claymore', name: '螭骨剑 四星（暴击+27.6% / 叠层增伤+30%）', baseAtkAdd: 510, stats: { critRate: 27.6, dmgBonus: 30 }, perRefine: { dmgBonus: 5 } },

        // 弓 (bow) — 现版本恰斯卡/莉奈娅/夜兰优先
        { id: 'astral_vulture', category: 'bow', metaTier: 'current', bestFor: ['gx_roster_008', 'gx_roster_030'], name: '星鹫赤羽（暴伤+66.2% / 扩散加攻+重击爆发增伤）', baseAtkAdd: 608, stats: { critDmg: 66.2, atk: 260, dmgBonus: 38, lunarBonus: 16 }, perRefine: { atk: 65, dmgBonus: 9.5 } },
        { id: 'aqua', category: 'bow', metaTier: 'current', bestFor: ['yelan', 'gx_roster_021'], name: '若水（暴伤+88.2% / 生命+全增伤+20%）', baseAtkAdd: 542, stats: { critDmg: 88.2, hp: 2300, dmgBonus: 20 }, perRefine: { dmgBonus: 5, hp: 550 } },
        { id: 'first_magic', category: 'bow', bestFor: ['gx_roster_032'], name: '最初的大魔术（暴伤+66.2% / 重击与同色加攻）', baseAtkAdd: 608, stats: { critDmg: 66.2, dmgBonus: 16, atk: 340 }, perRefine: { dmgBonus: 4, atk: 85 } },
        { id: 'polar_star', category: 'bow', bestFor: ['tartaglia'], name: '冬极白星（暴击+33.1% / 战技爆发增伤+叠攻）', baseAtkAdd: 608, stats: { critRate: 33.1, dmgBonus: 12, atk: 380 }, perRefine: { dmgBonus: 3, atk: 95 } },
        { id: 'thundering_pulse', category: 'bow', bestFor: ['gx_roster_067'], name: '飞雷之弦振（暴伤+66.2% / 普攻增伤+40%）', baseAtkAdd: 608, stats: { critDmg: 66.2, atk: 240, dmgBonus: 40 }, perRefine: { atk: 60, dmgBonus: 10 } },
        { id: 'elegy', category: 'bow', bestFor: ['sara', 'gx_roster_058'], name: '终末嗟叹之诗（充能+55.1% / 团队精通+加攻）', baseAtkAdd: 608, stats: { energyRecharge: 55.1, em: 160, atk: 200 }, perRefine: { em: 40, atk: 50 } },
        { id: 'stringless', category: 'bow', name: '绝弦 四星（精通+165 / 战技爆发增伤+24%）', baseAtkAdd: 510, stats: { em: 165, dmgBonus: 24 }, perRefine: { dmgBonus: 6 } }
      ],
      sets: [
        { id: 'none', name: '不额外装配套装', stats: {} },
        { id: 'lunar_serenade', name: '纺月夜歌 4 件套（精通+120 / 月曜增伤+30%）', stats: { em: 120, lunarBonus: 30 } },
        { id: 'star_chronicle', name: '星轨纪元 4 件套（暴击+20% / 星烁增伤+32%）', stats: { critRate: 20, starBonus: 32 } },
        { id: 'codex', name: '黑曜秘典 4 件套（暴击+40% / 增伤+15%）', stats: { critRate: 40, dmgBonus: 15 } },
        { id: 'mh', name: '逐影猎人 4 件套（暴击+36% / 重击增伤+15%）', stats: { critRate: 36, dmgBonus: 15 } },
        { id: 'emblem', name: '绝缘之旗印 4 件套（充能+20% / 爆发增伤+50%）', stats: { energyRecharge: 20, dmgBonus: 50 } },
        { id: 'gt', name: '黄金剧团 4 件套（战技增伤+70%）', stats: { dmgBonus: 70 } },
        { id: 'whimsy', name: '谐律异想断章 4 件套（攻击+18% / 生命之契增伤+54%）', stats: { atk: 170, dmgBonus: 54 } },
        { id: 'cw', name: '炽烈的炎之魔女 4 件套（火伤+22.5% / 反应+15%）', stats: { dmgBonus: 22.5, reactionBonus: 15 } },
        { id: 'gilded', name: '饰金之梦 4 件套（精通+180 / 攻击+14%）', stats: { em: 180, atk: 130 } },
        { id: 'husk', name: '华馆梦醒形骸记 4 件套（防御+54% / 岩伤+24%）', stats: { def: 480, dmgBonus: 24 } }
      ]
    },

    hsr: {
      weaponLabel: '光锥',
      refineLabel: '叠影',
      setLabel: '遗器套装',
      categoryName: '命途',
      weapons: [
        { id: 'none', category: 'all', name: '不额外装配光锥', baseAtkAdd: 0, stats: {} },

        // 欢愉 (elation) — 4.2/4.7 T0 体系优先
        { id: 'aha_crown', category: 'elation', metaTier: 'current', bestFor: ['hsr_roster_080'], name: '戏神之冠（暴击+20% / 暴伤+44% / 全队欢愉增伤+36%）', baseAtkAdd: 635, stats: { critRate: 20, critDmg: 44, dmgBonus: 36 }, perRefine: { critRate: 3.5, critDmg: 7.5, dmgBonus: 6 } },
        { id: 'overclock_999', category: 'elation', metaTier: 'current', bestFor: ['hsr_roster_071'], name: '超频骇客·999（暴伤+40% / 速度+12 / 欢愉增伤+42%）', baseAtkAdd: 635, stats: { critDmg: 40, speed: 12, dmgBonus: 42 }, perRefine: { critDmg: 6.5, dmgBonus: 7 } },
        { id: 'crimson_chord', category: 'elation', metaTier: 'current', bestFor: ['hsr_roster_072', 'hsr_roster_068'], name: '绯色弦音（暴击+18% / 终结与追击增伤+48%）', baseAtkAdd: 582, stats: { critRate: 18, dmgBonus: 48, atk: 240 }, perRefine: { critRate: 3, dmgBonus: 8 } },
        { id: 'yaoguang_axis', category: 'elation', metaTier: 'current', bestFor: ['hsr_roster_067', 'hsr_roster_079', 'hsr_roster_070'], name: '爻光星枢（速度+10 / 攻击+36% / 欢愉辅助增伤+28%）', baseAtkAdd: 582, stats: { speed: 10, atk: 360, dmgBonus: 28 }, perRefine: { atk: 60, dmgBonus: 5 } },
        { id: 'elation_neon_farce', category: 'elation', name: '霓虹笑剧 四星（暴击+12% / 追击与欢愉增伤+24%）', baseAtkAdd: 476, stats: { critRate: 12, dmgBonus: 24 }, perRefine: { critRate: 2, dmgBonus: 5 } },

        // 记忆 (remembrance) — 3.x-4.x 主流优先
        { id: 'make_farewells', category: 'remembrance', metaTier: 'current', bestFor: ['hsr_roster_054'], name: '让告别，更美一些（生命+30% / 忆灵无视防御折算）', baseAtkAdd: 529, stats: { hp: 2200, dmgBonus: 36, critDmg: 24 }, perRefine: { hp: 350, dmgBonus: 6 } },
        { id: 'time_woven_gold', category: 'remembrance', metaTier: 'current', bestFor: ['hsr_roster_051'], name: '将光阴织成黄金（基础速度+12 / 暴伤+54% / 普攻增伤）', baseAtkAdd: 635, stats: { speed: 12, critDmg: 54, dmgBonus: 28 }, perRefine: { speed: 2, critDmg: 9, dmgBonus: 5 } },
        { id: 'may_rainbows', category: 'remembrance', metaTier: 'current', bestFor: ['hsr_roster_056', 'hsr_roster_065'], name: '愿虹光永驻天空（速度+18% / 烧血增伤与易伤）', baseAtkAdd: 476, stats: { speed: 16, hp: 1600, dmgBonus: 24 }, perRefine: { speed: 3, dmgBonus: 4 } },
        { id: 'memorys_curtain', category: 'remembrance', bestFor: ['hsr_roster_050'], name: '记忆永不落幕（速度+6% / 战技全队增伤+8%）', baseAtkAdd: 529, stats: { speed: 8, dmgBonus: 16 }, perRefine: { speed: 1.5, dmgBonus: 3 } },

        // 虚无 (nihility)
        { id: 'along_shore', category: 'nihility', metaTier: 'current', bestFor: ['acheron'], name: '行于流逝的岸（暴伤+36% / 增伤+48%）', baseAtkAdd: 635, stats: { critDmg: 36, dmgBonus: 48 }, perRefine: { critDmg: 6, dmgBonus: 8 } },
        { id: 'lies_in_breeze', category: 'nihility', metaTier: 'current', bestFor: ['hsr_roster_057', 'hsr_roster_061', 'hsr_roster_066'], name: '谎言在风中飘扬（速度+18% / 高覆盖减防折算）', baseAtkAdd: 582, stats: { speed: 18, dmgBonus: 34, critRate: 12 }, perRefine: { speed: 3, dmgBonus: 6 } },
        { id: 'patience', category: 'nihility', bestFor: ['hsr_roster_025', 'hsr_roster_035'], name: '只需等待（增伤+24% / 速度+游丝持续伤）', baseAtkAdd: 582, stats: { dmgBonus: 24, speed: 14, atk: 240 }, perRefine: { dmgBonus: 4, speed: 2.5 } },
        { id: 'gnsw', category: 'nihility', name: '晚安与睡颜 四星（3 层负面增伤+36%）', baseAtkAdd: 476, stats: { dmgBonus: 36 }, perRefine: { dmgBonus: 9 } },

        // 智识 (erudition)
        { id: 'into_unreachable', category: 'erudition', metaTier: 'current', bestFor: ['hsr_roster_049'], name: '向着不可追问处（暴击+12% / 战技爆发增伤+60%）', baseAtkAdd: 635, stats: { critRate: 12, dmgBonus: 60 }, perRefine: { critRate: 2, dmgBonus: 10 } },
        { id: 'life_cast_flames', category: 'erudition', metaTier: 'current', bestFor: ['hsr_roster_055', 'hsr_roster_074'], name: '生命当付之一炬（回能 / 弱点增伤+60% / 减防折算）', baseAtkAdd: 582, stats: { dmgBonus: 54, critRate: 10, atk: 220 }, perRefine: { dmgBonus: 9 } },
        { id: 'before_dawn', category: 'erudition', bestFor: ['hsr_roster_021', 'hsr_roster_004'], name: '拂晓之前（暴伤+36% / 战技爆发与追击增伤）', baseAtkAdd: 582, stats: { critDmg: 36, dmgBonus: 34 }, perRefine: { critDmg: 6, dmgBonus: 6 } },
        { id: 'milky_way', category: 'erudition', name: '银河铁道之夜（对群加攻 / 弱点击破增伤+30%）', baseAtkAdd: 582, stats: { atk: 320, dmgBonus: 30 }, perRefine: { atk: 55, dmgBonus: 5 } },
        { id: 'breakfast', category: 'erudition', name: '早餐的仪式感 四星（增伤+12% / 击杀叠攻）', baseAtkAdd: 476, stats: { dmgBonus: 12, atk: 160 }, perRefine: { dmgBonus: 3, atk: 40 } },

        // 毁灭 (destruction)
        { id: 'thus_burns_dawn', category: 'destruction', metaTier: 'current', bestFor: ['hsr_roster_058', 'hsr_roster_060'], name: '黎明恰如此燃烧（基础速度+12 / 终结增伤+60% / 无视防御）', baseAtkAdd: 687, stats: { speed: 12, dmgBonus: 60, atk: 320 }, perRefine: { dmgBonus: 10, atk: 55 } },
        { id: 'flame_of_blood', category: 'destruction', metaTier: 'current', bestFor: ['hsr_roster_053', 'hsr_roster_024'], name: '血火啊，燃烧前路（生命+18% / 耗血战技爆发增伤+60%）', baseAtkAdd: 476, stats: { hp: 2000, dmgBonus: 60 }, perRefine: { hp: 350, dmgBonus: 10 } },
        { id: 'brighter_sun', category: 'destruction', metaTier: 'current', bestFor: ['danheng-il'], name: '比阳光更明亮的（暴击+18% / 攻击+36%）', baseAtkAdd: 635, stats: { critRate: 18, atk: 440 }, perRefine: { critRate: 3, atk: 75 } },
        { id: 'this_sword', category: 'destruction', bestFor: ['jingliu'], name: '此身为剑（暴伤+20% / 增伤+42%）', baseAtkAdd: 582, stats: { critDmg: 20, dmgBonus: 42 }, perRefine: { critDmg: 3.5, dmgBonus: 7 } },
        { id: 'dreams_rest', category: 'destruction', bestFor: ['hsr_roster_039'], name: '梦应归于何处（击破特攻+60% / 击破易伤折算）', baseAtkAdd: 476, stats: { em: 60, dmgBonus: 24 }, perRefine: { em: 10, dmgBonus: 4 } },
        { id: 'aeon_fall', category: 'destruction', name: '记一位星神的陨落（叠层攻击+击破增伤）', baseAtkAdd: 529, stats: { atk: 380, dmgBonus: 12 }, perRefine: { atk: 95, dmgBonus: 3 } },

        // 巡猎 (hunt)
        { id: 'venture_forth', category: 'hunt', metaTier: 'current', bestFor: ['feixiao', 'hsr_roster_059'], name: '我将，巡征追猎（暴击+15% / 爆发增伤折算）', baseAtkAdd: 635, stats: { critRate: 15, dmgBonus: 38 }, perRefine: { critRate: 2.5, dmgBonus: 9 } },
        { id: 'worrisome', category: 'hunt', bestFor: ['topaz'], name: '烦恼着，幸福着（暴击+18% / 追击增伤+暴伤）', baseAtkAdd: 582, stats: { critRate: 18, dmgBonus: 30, critDmg: 24 }, perRefine: { critRate: 3, dmgBonus: 5, critDmg: 4 } },
        { id: 'cruising', category: 'hunt', name: '星海巡航（暴击+16% / 击杀增攻）', baseAtkAdd: 529, stats: { critRate: 16, atk: 240 }, perRefine: { critRate: 4, atk: 60 } },

        // 同谐 (harmony)
        { id: 'if_time_flower', category: 'harmony', metaTier: 'current', bestFor: ['hsr_roster_052'], name: '如果时间是一朵花（暴伤+36% / 全队暴伤+48%）', baseAtkAdd: 476, stats: { critDmg: 48, hp: 1400, dmgBonus: 18 }, perRefine: { critDmg: 8, dmgBonus: 3 } },
        { id: 'grounded_ascent', category: 'harmony', metaTier: 'current', bestFor: ['hsr_roster_047', 'bronya'], name: '回到大地的飞行（回能 / 单体叠层增伤+45%）', baseAtkAdd: 476, stats: { dmgBonus: 45, atk: 180 }, perRefine: { dmgBonus: 7.5 } },
        { id: 'flowing_nightglow', category: 'harmony', metaTier: 'current', bestFor: ['robin'], name: '夜色流光溢彩（攻击+48% / 全队增伤+24%）', baseAtkAdd: 635, stats: { atk: 520, dmgBonus: 24 }, perRefine: { atk: 90, dmgBonus: 4 } },
        { id: 'earthly_escapade', category: 'harmony', metaTier: 'current', bestFor: ['sparkle'], name: '游戏尘寰（暴伤+32% / 全队暴击+10% 暴伤+28%）', baseAtkAdd: 529, stats: { critRate: 10, critDmg: 60 }, perRefine: { critRate: 1, critDmg: 7 } },
        { id: 'past_self', category: 'harmony', bestFor: ['hsr_roster_031'], name: '镜中故我（击破特攻+60% / 终结技全队增伤+24%）', baseAtkAdd: 529, stats: { em: 60, dmgBonus: 24 }, perRefine: { em: 10, dmgBonus: 4 } },
        { id: 'ddd', category: 'harmony', name: '舞！舞！舞！四星（全队拉条提速折算）', baseAtkAdd: 423, stats: { speed: 12, dmgBonus: 10 }, perRefine: { speed: 2 } },

        // 存护 (preservation)
        { id: 'inherently_unjust', category: 'preservation', metaTier: 'current', bestFor: ['aventurine', 'hsr_roster_064'], name: '命运从未公平（防御+40% / 暴伤+40% / 易伤）', baseAtkAdd: 423, stats: { def: 520, critDmg: 40, dmgBonus: 16 }, perRefine: { def: 85, critDmg: 6.5, dmgBonus: 2.5 } },
        { id: 'she_already_shut', category: 'preservation', bestFor: ['fuxuan'], name: '她已闭上双眼（生命+24% / 全队增伤+9%）', baseAtkAdd: 423, stats: { hp: 1800, dmgBonus: 9 }, perRefine: { hp: 300, dmgBonus: 1.5 } },
        { id: 'landau_choice', category: 'preservation', name: '朗道的选择 四星（受击保人 / 防御补强）', baseAtkAdd: 423, stats: { def: 320, hp: 900 }, perRefine: { def: 50 } },

        // 丰饶 (abundance)
        { id: 'night_of_fright', category: 'abundance', metaTier: 'current', bestFor: ['huohuo'], name: '惊魂夜（回能 / 治疗触发全队加攻）', baseAtkAdd: 476, stats: { hp: 1100, atk: 240, dmgBonus: 10 }, perRefine: { atk: 45 } },
        { id: 'scent_alone_stays', category: 'abundance', metaTier: 'current', bestFor: ['hsr_roster_045'], name: '唯有香如故（击破特攻+60% / 敌方易伤+18%）', baseAtkAdd: 529, stats: { em: 60, dmgBonus: 18, atk: 200 }, perRefine: { em: 10, dmgBonus: 3 } },
        { id: 'echoes_coffin', category: 'abundance', bestFor: ['luocha'], name: '棺的回响（攻击+24% / 全队加速）', baseAtkAdd: 582, stats: { atk: 320, speed: 12 }, perRefine: { atk: 55, speed: 2 } },
        { id: 'quid_pro_quo', category: 'abundance', name: '等价交换 四星（回合回能辅助）', baseAtkAdd: 423, stats: { hp: 950, speed: 4 }, perRefine: { speed: 1 } }
      ],
      sets: [
        { id: 'none', name: '不额外装配套装', stats: {} },
        { id: 'elation_carnival', name: '欢愉假面乐团 4 件（暴伤+32% / 欢愉增伤+24%）', stats: { critDmg: 32, dmgBonus: 24 } },
        { id: 'hero_song', name: '凯歌祝捷的英豪 4 件（攻击+12% / 速度+6% / 暴伤+30%）', stats: { atk: 150, speed: 6, critDmg: 30 } },
        { id: 'poet_mourning', name: '哀歌覆国的诗人 4 件（量子伤+10% / 低速暴击+32%）', stats: { dmgBonus: 10, critRate: 32 } },
        { id: 'scholar', name: '识海迷坠的学者 4 件（暴击+8% / 战技爆发增伤+25%）', stats: { critRate: 8, dmgBonus: 25 } },
        { id: 'pioneer', name: '死水深潜的先驱 4 件（双暴+增伤+12%）', stats: { critRate: 8, critDmg: 24, dmgBonus: 12 } },
        { id: 'valorous', name: '风举云飞的勇烈 4 件（攻击+12% / 暴击+6% / 爆发增伤+36%）', stats: { atk: 150, critRate: 6, dmgBonus: 36 } },
        { id: 'iron_cavalry', name: '荡除蠹灾的铁骑 4 件（击破特攻+16% / 破防等效）', stats: { em: 16, dmgBonus: 18 } },
        { id: 'genius', name: '繁星璀璨的天才 4 件（量子伤+10% / 无视防御等效）', stats: { dmgBonus: 22 } }
      ]
    },

    zzz: {
      weaponLabel: '音擎',
      refineLabel: '星级',
      setLabel: '驱动盘 4+2',
      categoryName: '特性',
      weapons: [
        { id: 'none', category: 'all', name: '不额外装配音擎', baseAtkAdd: 0, stats: {} },

        // 锋御 (ruin) — 3.4 挽昼/克拉蕾优先
        { id: 'sunbringer_sig', category: 'ruin', metaTier: 'current', bestFor: ['sunbringer', 'zzz_roster_044'], name: '挽昼预备专武（双暴+火伤/锐化增伤+防御）', baseAtkAdd: 713, stats: { critRate: 24, critDmg: 36, dmgBonus: 32, def: 260 }, perRefine: { critDmg: 6, dmgBonus: 7 } },
        { id: 'ruin_bastion', category: 'ruin', name: '铁壁锋芒 A级（防御+24% / 锐化增伤+20%）', baseAtkAdd: 594, stats: { def: 220, dmgBonus: 20, critRate: 12 }, perRefine: { def: 35, dmgBonus: 4 } },

        // 异常 (anomaly) — 3.3 菲欧妮/维琳娜/爱丽丝/雅优先
        { id: 'turbulence_overture', category: 'anomaly', metaTier: 'current', bestFor: ['zzz_roster_050', 'zzz_roster_042', 'zzz_roster_041'], name: '乱流序曲（异常精通+90 / 乱流异常增伤+42%）', baseAtkAdd: 713, stats: { em: 90, dmgBonus: 42, atk: 240 }, perRefine: { em: 15, dmgBonus: 8 } },
        { id: 'hailstorm_shrine', category: 'anomaly', metaTier: 'current', bestFor: ['zzz_roster_016'], name: '霰落星殿（暴击+24% / 暴伤+50% / 冰伤+40%）', baseAtkAdd: 743, stats: { critRate: 24, critDmg: 50, dmgBonus: 40 }, perRefine: { critDmg: 12, dmgBonus: 10 } },
        { id: 'practiced_perfection', category: 'anomaly', metaTier: 'current', bestFor: ['zzz_roster_024'], name: '十面埋伏（攻击+30% / 物理强击增伤+40%）', baseAtkAdd: 713, stats: { atk: 340, em: 75, dmgBonus: 40 }, perRefine: { dmgBonus: 9 } },
        { id: 'flight_of_fancy', category: 'anomaly', metaTier: 'current', bestFor: ['zzz_roster_022'], name: '飞鸟星梦（异常精通+90 / 以太积蓄与异放增伤+36%）', baseAtkAdd: 713, stats: { em: 90, dmgBonus: 36 }, perRefine: { dmgBonus: 8 } },
        { id: 'sharpened_stinger', category: 'anomaly', bestFor: ['jane'], name: '淬锋钳刺（异常精通+90 / 物伤+36%）', baseAtkAdd: 713, stats: { em: 90, dmgBonus: 36 }, perRefine: { dmgBonus: 9 } },
        { id: 'flamemaker_shaker', category: 'anomaly', bestFor: ['zzz_roster_012'], name: '灼心摇壶（攻击+30% / 异常精通+50 / 增伤+35%）', baseAtkAdd: 713, stats: { atk: 320, em: 50, dmgBonus: 35 }, perRefine: { dmgBonus: 8 } },
        { id: 'weeping_gemini', category: 'anomaly', name: '双生泣星 A级（攻击+25% / 异常精通叠层+120）', baseAtkAdd: 594, stats: { atk: 280, em: 120 }, perRefine: { em: 20 } },

        // 命破 (rupture) — 3.x 仪玄/伊德海莉/般岳优先
        { id: 'qingming_birdcage', category: 'rupture', metaTier: 'current', bestFor: ['zzz_roster_025', 'zzz_roster_031', 'zzz_roster_035'], name: '青溟笼舍（生命+30% / 暴击+20% / 贯穿增伤+32%）', baseAtkAdd: 743, stats: { hp: 2600, critRate: 20, dmgBonus: 32 }, perRefine: { critRate: 3, dmgBonus: 8 } },
        { id: 'rupture_matrix', category: 'rupture', name: '破阵玄机 A级（生命+24% / 暴伤+32% / 贯穿增伤+16%）', baseAtkAdd: 594, stats: { hp: 1800, critDmg: 32, dmgBonus: 16 }, perRefine: { critDmg: 6, dmgBonus: 4 } },

        // 强攻 (attack) — 3.3 塞维里安/伊芙琳/零号安比/雨果优先
        { id: 'gale_verdict', category: 'attack', metaTier: 'current', bestFor: ['zzz_roster_051', 'zzz_roster_033'], name: '飓风裁决（暴击+24% / 暴伤+48% / 强攻增伤+36%）', baseAtkAdd: 713, stats: { critRate: 24, critDmg: 48, dmgBonus: 36 }, perRefine: { critDmg: 10, dmgBonus: 8 } },
        { id: 'heartstring_nocturne', category: 'attack', metaTier: 'current', bestFor: ['zzz_roster_019'], name: '心弦夜响（暴击+24% / 暴伤+50% / 连携终结增伤）', baseAtkAdd: 713, stats: { critRate: 24, critDmg: 50, dmgBonus: 24 }, perRefine: { critDmg: 12, dmgBonus: 6 } },
        { id: 'severed_innocence', category: 'attack', metaTier: 'current', bestFor: ['zzz_roster_021'], name: '牺牲洁纯（暴伤+78% / 追击与电伤增幅+20%）', baseAtkAdd: 713, stats: { critDmg: 78, dmgBonus: 20 }, perRefine: { critDmg: 15, dmgBonus: 5 } },
        { id: 'myriad_eclipse', category: 'attack', metaTier: 'current', bestFor: ['zzz_roster_023'], name: '千面落日（暴击+24% / 暴伤+45% / 无视防御折算）', baseAtkAdd: 713, stats: { critRate: 24, critDmg: 45, dmgBonus: 26 }, perRefine: { critDmg: 9, dmgBonus: 6 } },
        { id: 'deep_sea', category: 'attack', bestFor: ['ellen'], name: '深海访客（暴击+44% / 冰伤+25%）', baseAtkAdd: 713, stats: { critRate: 44, dmgBonus: 25 }, perRefine: { critRate: 4, dmgBonus: 6 } },
        { id: 'riot_sup', category: 'attack', bestFor: ['zhuyuan'], name: '防暴者Ⅵ型（暴伤+48% / 暴击+15% / 以太增伤+35%）', baseAtkAdd: 713, stats: { critDmg: 48, critRate: 15, dmgBonus: 35 }, perRefine: { critRate: 3.5, dmgBonus: 9 } },
        { id: 'brimstone', category: 'attack', name: '硫磺石（攻击+30% / 普攻叠攻+28%）', baseAtkAdd: 684, stats: { atk: 580 }, perRefine: { atk: 110 } },
        { id: 'starlight', category: 'attack', name: '星徽引擎 A级（攻击+25% / 支援触发增攻）', baseAtkAdd: 594, stats: { atk: 420 }, perRefine: { atk: 80 } },

        // 支援 (support) — 柚叶/耀嘉音优先
        { id: 'metanukimorphosis', category: 'support', metaTier: 'current', bestFor: ['zzz_roster_028'], name: '狸法七变化（异常掌控 / 全队异常精通+60 / 增伤+24%）', baseAtkAdd: 713, stats: { em: 60, dmgBonus: 24, atk: 240 }, perRefine: { em: 12, dmgBonus: 5 } },
        { id: 'elegant_vanity', category: 'support', metaTier: 'current', bestFor: ['zzz_roster_018'], name: '玲珑妆匣（攻击+30% / 全队增伤+20%）', baseAtkAdd: 713, stats: { atk: 360, dmgBonus: 20 }, perRefine: { dmgBonus: 5 } },
        { id: 'weeping_cradle', category: 'support', bestFor: ['zzz_roster_005', 'nicole'], name: '啜泣摇篮（穿透率+24% / 后台回能+全队增伤）', baseAtkAdd: 684, stats: { dmgBonus: 22, atk: 200 }, perRefine: { dmgBonus: 5 } },
        { id: 'kaboom_cannon', category: 'support', bestFor: ['lucy', 'soukaku'], name: '好斗的阿炮 A级（全队叠层加攻+16%）', baseAtkAdd: 624, stats: { atk: 260, dmgBonus: 12 }, perRefine: { atk: 45 } },

        // 击破 (stun) — 橘福福/扳机/莱特/青衣优先
        { id: 'roaring_furnace', category: 'stun', metaTier: 'current', bestFor: ['zzz_roster_026'], name: '福虓炉炉（攻击+30% / 连携终结全队增伤+20%）', baseAtkAdd: 713, stats: { atk: 340, dmgBonus: 24 }, perRefine: { dmgBonus: 5 } },
        { id: 'spectral_gaze', category: 'stun', metaTier: 'current', bestFor: ['zzz_roster_020'], name: '索魂影眸（暴击+24% / 减防与追击增伤折算）', baseAtkAdd: 713, stats: { critRate: 24, dmgBonus: 26 }, perRefine: { dmgBonus: 6 } },
        { id: 'blazing_laurel', category: 'stun', metaTier: 'current', bestFor: ['zzz_roster_015'], name: '焰心桂冠（冰火暴伤拐+30% / 冲击力）', baseAtkAdd: 713, stats: { critDmg: 30, dmgBonus: 18 }, perRefine: { critDmg: 7 } },
        { id: 'ice_jade', category: 'stun', bestFor: ['qingyi'], name: '玉壶青冰（失衡增伤+20% / 冲击叠层）', baseAtkAdd: 713, stats: { dmgBonus: 20, atk: 240 }, perRefine: { dmgBonus: 5 } },
        { id: 'restrained', category: 'stun', bestFor: ['lycaon'], name: '拘缚者（普攻增伤+30% / 失衡效率提升）', baseAtkAdd: 684, stats: { dmgBonus: 30, atk: 220 }, perRefine: { dmgBonus: 7 } },
        { id: 'fossilized_core', category: 'stun', name: '贵重骨核 A级（冲击力 / 失衡辅助）', baseAtkAdd: 594, stats: { atk: 180, dmgBonus: 12 }, perRefine: { dmgBonus: 3 } },

        // 防护 (defense) — 照/潘引壶/凯撒优先
        { id: 'tremor_trigram', category: 'defense', metaTier: 'current', bestFor: ['zzz_roster_027', 'zzz_roster_032'], name: '震元鼎（攻击+25% / 护盾与全队易伤+20%）', baseAtkAdd: 684, stats: { atk: 300, def: 220, dmgBonus: 20 }, perRefine: { dmgBonus: 5 } },
        { id: 'tusks_of_fury', category: 'defense', metaTier: 'current', bestFor: ['zzz_roster_013'], name: '奔袭獠牙（护盾+30% / 全队增伤+18%）', baseAtkAdd: 713, stats: { def: 240, dmgBonus: 18, atk: 200 }, perRefine: { dmgBonus: 4.5 } },
        { id: 'peacekeeper_spec', category: 'defense', bestFor: ['seth'], name: '维序者-特化型 A级（攻击+25% / 护盾回能）', baseAtkAdd: 624, stats: { atk: 260, def: 180 }, perRefine: { def: 35 } }
      ],
      sets: [
        { id: 'none', name: '不额外装配驱动盘', stats: {} },
        { id: 'ruin_sharpen_set', name: '锋御锐化 4+2（锐化/毁伤增伤+35% / 暴击+12%）', stats: { critRate: 12, dmgBonus: 35 } },
        { id: 'yunkui_tales', name: '云岿如我 4+2（生命+10% / 暴击+12% / 贯穿增伤+18%）', stats: { hp: 1200, critRate: 12, dmgBonus: 18 } },
        { id: 'branch_blade', name: '折枝剑歌 4+2（暴伤+46% / 暴击+12%）', stats: { critDmg: 46, critRate: 12 } },
        { id: 'woodpecker', name: '啄木鸟电音 4+2（暴击+8% / 局内攻击+18%）', stats: { critRate: 8, atk: 290 } },
        { id: 'polar_metal', name: '极地重金属 4+2（冰伤+10% / 普攻冲刺增伤+40%）', stats: { dmgBonus: 50 } },
        { id: 'chaotic_metal', name: '混沌重金属 4+2（以太伤+10% / 暴伤+53%）', stats: { dmgBonus: 10, critDmg: 53 } },
        { id: 'fanged_metal', name: '獠牙重金属 4+2（物伤+10% / 强击增伤+35%）', stats: { dmgBonus: 45 } }
      ]
    }
  };

  function isBestFor(weapon, char) {
    return Boolean(weapon && char && Array.isArray(weapon.bestFor) && weapon.bestFor.indexOf(char.id) >= 0);
  }

  function getCharCategory(gameId, char) {
    if (!char || !CATEGORY_LABELS[gameId]) return null;
    var catId = null;
    if (gameId === 'genshin') {
      catId = char.weaponType || GENSHIN_WEAPON_MAP[char.id] || null;
    } else if (gameId === 'hsr') {
      catId = char.path || HSR_PATH_MAP[char.id] || null;
      if (!catId && char.role) {
        var r = String(char.role);
        if (r.indexOf('存护') >= 0) catId = 'preservation';
        else if (r.indexOf('巡猎') >= 0) catId = 'hunt';
        else if (r.indexOf('毁灭') >= 0) catId = 'destruction';
        else if (r.indexOf('智识') >= 0) catId = 'erudition';
        else if (r.indexOf('丰饶') >= 0) catId = 'abundance';
        else if (r.indexOf('虚无') >= 0) catId = 'nihility';
        else if (r.indexOf('同谐') >= 0) catId = 'harmony';
        else if (r.indexOf('记忆') >= 0) catId = 'remembrance';
        else if (r.indexOf('欢愉') >= 0) catId = 'elation';
      }
    } else if (gameId === 'zzz') {
      catId = char.specialty || null;
      if (!catId && char.role) {
        var zr = String(char.role);
        if (zr.indexOf('锋御') >= 0) catId = 'ruin';
        else if (zr.indexOf('命破') >= 0) catId = 'rupture';
        else if (zr.indexOf('强攻') >= 0) catId = 'attack';
        else if (zr.indexOf('击破') >= 0) catId = 'stun';
        else if (zr.indexOf('异常') >= 0) catId = 'anomaly';
        else if (zr.indexOf('防护') >= 0) catId = 'defense';
        else if (zr.indexOf('支援') >= 0) catId = 'support';
      }
    }
    if (!catId || !CATEGORY_LABELS[gameId][catId]) return null;
    return { id: catId, label: CATEGORY_LABELS[gameId][catId] };
  }

  function getCategoryLabel(gameId, catId) {
    return (CATEGORY_LABELS[gameId] && CATEGORY_LABELS[gameId][catId]) || '';
  }

  function getMatchingWeapons(gameId, char, includeAll) {
    var eq = EQUIPMENT[gameId];
    if (!eq || !eq.weapons) return [];
    var cat = getCharCategory(gameId, char);
    var filtered = (includeAll || !cat)
      ? eq.weapons.slice()
      : eq.weapons.filter(function (w) {
          return w.id === 'none' || w.category === 'all' || w.category === cat.id;
        });

    var noneItem = filtered.filter(function (w) { return w.id === 'none'; });
    var rest = filtered.filter(function (w) { return w.id !== 'none'; });

    // 排序优先级：1. 角色本命/专属首选 -> 2. 同类型现版本优先 -> 3. 其他
    rest.sort(function (a, b) {
      var sa = (isBestFor(a, char) ? 100 : 0) + (a.metaTier === 'current' ? 20 : 0) + (cat && a.category === cat.id ? 10 : 0);
      var sb = (isBestFor(b, char) ? 100 : 0) + (b.metaTier === 'current' ? 20 : 0) + (cat && b.category === cat.id ? 10 : 0);
      return sb - sa;
    });

    return noneItem.concat(rest);
  }

  function getRecommendedWeapon(gameId, char) {
    var list = getMatchingWeapons(gameId, char, false).filter(function (w) { return w.id !== 'none'; });
    return list.length ? list[0] : null;
  }

  function computeEquipmentStats(gameId, orig, weapon, refine, setItem, mode) {
    var safeOrig = orig || { baseAtk: 800, stats: {} };
    var nextStats = Object.assign({}, safeOrig.stats || {});
    var nextBaseAtk = Number(safeOrig.baseAtk) || 800;
    var r = Math.max(1, Math.min(5, parseInt(refine, 10) || 1));
    var useReplace = mode !== 'stack';

    if (weapon && weapon.id !== 'none') {
      var baseW = BASELINE_WEAPON[gameId] || { baseAtk: 550, stats: {} };
      if (weapon.baseAtkAdd) {
        if (useReplace) {
          var charOnlyBase = Math.max(180, nextBaseAtk - baseW.baseAtk);
          nextBaseAtk = Math.round(charOnlyBase + weapon.baseAtkAdd);
        } else {
          nextBaseAtk = Math.round(nextBaseAtk * 0.42 + weapon.baseAtkAdd);
        }
      }
      if (useReplace && baseW.stats) {
        Object.keys(baseW.stats).forEach(function (k) {
          if (nextStats[k] !== undefined) {
            var floor = k === 'critRate' ? 5 : (k === 'critDmg' ? 50 : (k === 'atk' ? 400 : 0));
            nextStats[k] = Math.max(floor, (Number(nextStats[k]) || 0) - (Number(baseW.stats[k]) || 0));
          }
        });
      }
      Object.keys(weapon.stats || {}).forEach(function (k) {
        nextStats[k] = (Number(nextStats[k]) || 0) + (Number(weapon.stats[k]) || 0);
      });
      if (weapon.perRefine && r > 1) {
        Object.keys(weapon.perRefine).forEach(function (k) {
          nextStats[k] = (Number(nextStats[k]) || 0) + (Number(weapon.perRefine[k]) || 0) * (r - 1);
        });
      }
    }

    if (setItem && setItem.id !== 'none') {
      var baseS = BASELINE_SET[gameId] || {};
      if (useReplace) {
        Object.keys(baseS).forEach(function (k) {
          if (nextStats[k] !== undefined) {
            var floor = k === 'critRate' ? 5 : 0;
            nextStats[k] = Math.max(floor, (Number(nextStats[k]) || 0) - (Number(baseS[k]) || 0));
          }
        });
      }
      Object.keys(setItem.stats || {}).forEach(function (k) {
        nextStats[k] = (Number(nextStats[k]) || 0) + (Number(setItem.stats[k]) || 0);
      });
    }

    if (nextStats.critRate > 100) nextStats.critRate = 100;
    return { baseAtk: nextBaseAtk, stats: nextStats };
  }

  EQUIPMENT.isBestFor = isBestFor;
  EQUIPMENT.getCharCategory = getCharCategory;
  EQUIPMENT.getCategoryLabel = getCategoryLabel;
  EQUIPMENT.getMatchingWeapons = getMatchingWeapons;
  EQUIPMENT.getRecommendedWeapon = getRecommendedWeapon;
  EQUIPMENT.computeEquipmentStats = computeEquipmentStats;

  root.DPS_EQUIPMENT = EQUIPMENT;
})(typeof window !== 'undefined' ? window : globalThis);
