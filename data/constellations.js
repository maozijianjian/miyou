/* =========================================================
   米游 DPS 实验室 · 热门角色专属命座 / 星魂 / 影画机制库
   覆盖原神、崩坏：星穹铁道、绝区零主流主 C 与核心辅助。
   未收录角色自动回退至通用阶梯成长模型。
   ========================================================= */
(function (root) {
  'use strict';

  root.DPS_CONSTELLATIONS = {
    genshin: {
      raiden: {
        1: { indepMultPct: 8, desc: 'C1 愿力积攒效率提升，梦想一心爆发等效独立增伤 +8%' },
        2: { defShredPct: 60, desc: 'C2 梦想一心状态攻击无视敌人 60% 防御力' },
        3: { talentBonus: 3, desc: 'C3 元素爆发等级 +3' },
        4: { dmgBonusPct: 12, desc: 'C4 爆发结束为全队提供高额攻击，等效输出 +12%' },
        5: { talentBonus: 1, desc: 'C5 元素战技等级 +3（协同增益折算）' },
        6: { indepMultPct: 14, desc: 'C6 缩短全队爆发冷却，压缩循环轴等效提升 +14%' }
      },
      hutao: {
        1: { indepMultPct: 18, desc: 'C1 重击不消耗体力，冲刺取消可多打重击等效 +18%' },
        2: { dmgBonusPct: 10, desc: 'C2 血梅香附加基于生命值上限的伤害' },
        3: { talentBonus: 3, desc: 'C3 元素战技等级 +3（攻击转化提升）' },
        4: { critRatePct: 12, desc: 'C4 击败受血梅香影响敌人提升全队暴击率 +12%' },
        5: { talentBonus: 1, desc: 'C5 元素爆发等级 +3' },
        6: { critRatePct: 25, critDmgPct: 30, desc: 'C6 濒死触发满暴爆发窗口，折算双暴大幅跃升' }
      },
      neuvillette: {
        1: { indepMultPct: 25, desc: 'C1 登场直接获得 1 层遗龙之荣与抗打断，满层独立乘区 +25%' },
        2: { critDmgPct: 42, desc: 'C2 每层遗龙之荣使重击暴击伤害提升 14%，满 3 层 +42%' },
        3: { talentBonus: 3, desc: 'C3 普通攻击/重击等级 +3' },
        4: { dmgBonusPct: 10, desc: 'C4 治疗产生额外源水之滴，提升重击衔接流畅度' },
        5: { talentBonus: 1, desc: 'C5 元素爆发等级 +3' },
        6: { indepMultPct: 32, desc: 'C6 吸收源水之滴延长重击并额外发射 2 道洪流，独立 +32%' }
      },
      furina: {
        1: { dmgBonusPct: 25, desc: 'C1 施放爆发即获 150 点气氛值且上限提高，等效增伤 +25%' },
        2: { dmgBonusPct: 30, indepMultPct: 14, desc: 'C2 气氛值获取速度大幅提升并转化为额外生命上限' },
        3: { talentBonus: 3, desc: 'C3 元素爆发等级 +3' },
        4: { dmgBonusPct: 8, desc: 'C4 沙龙成员命中回复能量，降低充能压力转堆输出词条' },
        5: { talentBonus: 2, desc: 'C5 元素战技等级 +3' },
        6: { indepMultPct: 35, desc: 'C6 战技后获得水附魔与高额生命倍率普攻，爆发大幅跃升' }
      },
      yelan: {
        1: { dmgBonusPct: 12, desc: 'C1 战技可用次数 +1，产球翻倍可转堆输出词条' },
        2: { indepMultPct: 22, desc: 'C2 协同攻击额外发射 1 枚水箭，总倍率等效 +22%' },
        3: { talentBonus: 3, desc: 'C3 元素爆发等级 +3' },
        4: { indepMultPct: 12, desc: 'C4 战技标记提升全队最高 40% 生命上限' },
        5: { talentBonus: 1, desc: 'C5 元素战技等级 +3' },
        6: { indepMultPct: 40, desc: 'C6 爆发后获得 5 发高倍率破局矢，短轴爆发质变' }
      },
      kazuha: {
        1: { dmgBonusPct: 10, desc: 'C1 战技冷却缩减且爆发重置战技，扩增聚怪与循环伤害' },
        2: { dmgBonusPct: 18, desc: 'C2 爆发领域内自身与场上角色精通 +200，大幅增幅反应与增伤' },
        3: { talentBonus: 2, desc: 'C3 元素战技等级 +3' },
        4: { dmgBonusPct: 6, desc: 'C4 缓解充能压力' },
        5: { talentBonus: 2, desc: 'C5 元素爆发等级 +3' },
        6: { dmgBonusPct: 25, indepMultPct: 18, desc: 'C6 获得风附魔且按精通提升普攻重击伤害' }
      },
      bennett: {
        1: { dmgBonusPct: 14, desc: 'C1 解除加攻血量限制并额外提升 20% 基础攻击转化' },
        2: { dmgBonusPct: 4, desc: 'C2 低血量提升元素充能效率' },
        3: { talentBonus: 2, desc: 'C3 元素战技等级 +3' },
        5: { talentBonus: 3, desc: 'C5 元素爆发等级 +3（核心加攻档位）' },
        6: { dmgBonusPct: 15, desc: 'C6 领域内火伤 +15% 并赋予近战火附魔' }
      },
      xiangling: {
        1: { resShredPct: 15, desc: 'C1 锅巴命中降低敌人 15% 火元素抗性' },
        3: { talentBonus: 3, desc: 'C3 旋火轮等级 +3' },
        4: { indepMultPct: 35, desc: 'C4 旋火轮持续时间延长 40%，总段数大幅跃升' },
        5: { talentBonus: 1, desc: 'C5 锅巴出击等级 +3' },
        6: { dmgBonusPct: 15, desc: 'C6 旋火轮期间全队火伤 +15%' }
      },
      zhongli: {
        2: { dmgBonusPct: 8, desc: 'C2 施放天星直接赋盾，优化切人轴长' },
        3: { talentBonus: 2, desc: 'C3 玉璋护盾等级 +3' },
        5: { talentBonus: 3, desc: 'C5 天星等级 +3' },
        6: { dmgBonusPct: 10, desc: 'C6 护盾受击回复生命，提升容错与站场输出' }
      },
      gx_roster_034: {
        1: { dmgBonusPct: 14, desc: 'C1 极星辉域叠加加速，星超导增伤 +14%' },
        2: { resShredPct: 15, indepMultPct: 15, desc: 'C2 触发星超导降低 15% 抗性并提升独立乘区 +15%' },
        3: { talentBonus: 3, desc: 'C3 核心输出天赋等级 +3' },
        4: { critDmgPct: 24, desc: 'C4 辉域满层暴击伤害 +24%' },
        5: { talentBonus: 2, desc: 'C5 元素爆发等级 +3' },
        6: { critRatePct: 10, critDmgPct: 36, indepMultPct: 24, desc: 'C6 满辉域双暴大幅强化并解锁额外星超导引爆' }
      },
      gx_roster_039: {
        1: { dmgBonusPct: 16, desc: 'C1 月绽放种子转化增伤 +16%' },
        2: { resShredPct: 18, indepMultPct: 12, desc: 'C2 月绽放命中降低 18% 草抗并提升独立乘区 +12%' },
        3: { talentBonus: 3, desc: 'C3 核心天赋等级 +3' },
        4: { critDmgPct: 25, desc: 'C4 月曜伤害暴击伤害 +25%' },
        5: { talentBonus: 2, desc: 'C5 爆发等级 +3' },
        6: { indepMultPct: 30, critDmgPct: 25, desc: 'C6 月绽放额外引爆并获得高额暴伤与独立乘区' }
      },
      gx_roster_020: {
        1: { dmgBonusPct: 15, desc: 'C1 月感电雷暴云触发频率与增伤提升 +15%' },
        2: { defShredPct: 20, indepMultPct: 14, desc: 'C2 雷暴云无视 20% 防御并提升月感电独立乘区 +14%' },
        3: { talentBonus: 3, desc: 'C3 核心天赋等级 +3' },
        4: { critRatePct: 12, critDmgPct: 20, desc: 'C4 感电领域双暴强化' },
        5: { talentBonus: 2, desc: 'C5 爆发等级 +3' },
        6: { indepMultPct: 32, desc: 'C6 雷暴云双重落雷，独立乘区 +32%' }
      }
    },

    hsr: {
      acheron: {
        1: { critRatePct: 18, desc: 'E1 对处于负面效果的敌人暴击率 +18%' },
        2: { indepMultPct: 22, desc: 'E2 虚无队友需求减 1 且每回合自叠残梦，解放同谐拐等效 +22%' },
        3: { talentBonus: 2, desc: 'E3 终结技等级 +2，普攻等级 +1' },
        4: { dmgBonusPct: 12, desc: 'E4 敌人入场陷入终结技易伤 +8%（等效 +12%）' },
        5: { talentBonus: 2, desc: 'E5 战技与天赋等级 +2' },
        6: { resShredPct: 20, indepMultPct: 20, desc: 'E6 终结技全属性抗性穿透 +20%，普攻战技视作终结技伤害' }
      },
      feixiao: {
        1: { indepMultPct: 28, desc: 'E1 终结技每段额外提升 10% 独立伤害，满层均值等效 +28%' },
        2: { indepMultPct: 35, desc: 'E2 队友追击直接叠 1 点飞黄，大招频率近乎翻倍（折算 +35%）' },
        3: { talentBonus: 2, desc: 'E3 终结技等级 +2' },
        4: { dmgBonusPct: 14, desc: 'E4 追击削韧翻倍并提速，优化输出循环' },
        5: { talentBonus: 2, desc: 'E5 战技与天赋等级 +2' },
        6: { resShredPct: 20, indepMultPct: 24, desc: 'E6 终结技全属性抗性穿透 +20% 且追击倍率大幅跃升' }
      },
      'danheng-il': {
        1: { dmgBonusPct: 24, desc: 'E1 亢心叠层上限提高，等效增伤 +24%' },
        2: { indepMultPct: 38, desc: 'E2 终结技后立即行动 100% 并多获 1 枚逆鳞，质变提升 +38%' },
        3: { talentBonus: 2, desc: 'E3 战技与普攻等级 +2/+1' },
        4: { critDmgPct: 24, desc: 'E4 叱咤暴伤覆盖延长至下回合结束' },
        5: { talentBonus: 2, desc: 'E5 终结技与天赋等级 +2' },
        6: { resShredPct: 20, desc: 'E6 队友开大后强化普攻最高获得 60% 虚数抗性穿透（折算 +20%）' }
      },
      jingliu: {
        1: { critDmgPct: 24, indepMultPct: 12, desc: 'E1 暴伤 +24%，对单目标额外造成高额冰伤' },
        2: { dmgBonusPct: 24, desc: 'E2 施放终结技后下次强化战技伤害 +80%（全轴折算 +24%）' },
        3: { talentBonus: 2, desc: 'E3 终结技与天赋等级 +2' },
        4: { dmgBonusPct: 16, desc: 'E4 转魄烧血转化攻击上限大幅提高' },
        5: { talentBonus: 2, desc: 'E5 战技等级 +2' },
        6: { critDmgPct: 50, indepMultPct: 18, desc: 'E6 转魄多 1 层朔望且暴击伤害 +50%' }
      },
      robin: {
        1: { resShredPct: 24, desc: 'E1 协奏状态下全队全属性抗性穿透 +24%' },
        2: { dmgBonusPct: 16, desc: 'E2 全队提速 16% 且回能加快' },
        3: { talentBonus: 2, desc: 'E3 战技与终结技等级 +2' },
        6: { critDmgPct: 60, indepMultPct: 35, desc: 'E6 协奏附加伤害暴击伤害大幅跃升' }
      },
      sparkle: {
        1: { dmgBonusPct: 15, desc: 'E1 谜诡持续延长且全队攻击 +40%' },
        2: { defShredPct: 24, desc: 'E2 每层天赋使全队无视 8% 防御，满 3 层无视 24% 防御' },
        6: { critDmgPct: 36, desc: 'E6 战技暴伤加成扩散至全队并再增 30% 自身暴伤转化' }
      },
      hsr_roster_080: {
        1: { critRatePct: 15, dmgBonusPct: 15, desc: 'E1 欢愉核心机制启动，暴击 +15% / 增伤 +15%' },
        2: { defShredPct: 24, indepMultPct: 20, desc: 'E2 无视 24% 防御并解锁额外欢愉独立乘区 +20%' },
        3: { talentBonus: 2, desc: 'E3 核心输出技能等级 +2' },
        4: { critDmgPct: 30, desc: 'E4 暴击伤害 +30%' },
        5: { talentBonus: 2, desc: 'E5 终结技与天赋等级 +2' },
        6: { resShredPct: 20, indepMultPct: 30, desc: 'E6 全属性抗性穿透 +20%，欢愉爆发独立 +30%' }
      }
    },

    zzz: {
      sunbringer: {
        1: { critRatePct: 12, dmgBonusPct: 15, desc: 'M1 残痕积蓄效率提升，暴击率 +12%、锐化/火伤 +15%（3.4 预备）' },
        2: { defShredPct: 18, indepMultPct: 20, desc: 'M2 毁伤触发额外无视防御并获得独立乘区 +20%' },
        3: { talentBonus: 2, desc: 'M3 全技能等级 +2' },
        4: { critDmgPct: 32, desc: 'M4 残痕重击与终结技暴击伤害 +32%' },
        5: { talentBonus: 2, desc: 'M5 全技能等级 +2' },
        6: { resShredPct: 20, indepMultPct: 30, desc: 'M6 毁伤引爆无视 20% 抗性并触发额外范围锐击（独立 +30%）' }
      },
      ellen: {
        1: { critRatePct: 12, desc: 'M1 急冻充能翻倍且消耗充能最高提升 12% 暴击率' },
        2: { critDmgPct: 40, indepMultPct: 12, desc: 'M2 普攻接鲨卷风连段更流畅且暴伤最高 +60%（均值 +40%）' },
        3: { talentBonus: 2, desc: 'M3 全技能等级 +2' },
        4: { dmgBonusPct: 12, desc: 'M4 冻结/失衡立刻回能补充能' },
        5: { talentBonus: 2, desc: 'M5 全技能等级 +2' },
        6: { defShredPct: 20, indepMultPct: 25, desc: 'M6 强化特殊技/连携技获得 20% 穿透与蓄力剪击高额增伤' }
      },
      zhuyuan: {
        1: { indepMultPct: 20, desc: 'M1 连携/终结技自动装填强化霰弹，爆发期子弹充足 +20%' },
        2: { dmgBonusPct: 35, desc: 'M2 压制模式以太增伤叠加最高 +50%（均值 +35%）' },
        3: { talentBonus: 2, desc: 'M3 全技能等级 +2' },
        4: { resShredPct: 25, desc: 'M4 强化霰弹无视敌人 25% 以太抗性' },
        5: { talentBonus: 2, desc: 'M5 全技能等级 +2' },
        6: { indepMultPct: 32, desc: 'M6 强化特殊技附带 4 枚额外集束弹，爆发独立 +32%' }
      },
      jane: {
        1: { dmgBonusPct: 24, desc: 'M1 狂热状态物理异常积蓄提升并附带高额增伤' },
        2: { defShredPct: 15, critDmgPct: 50, indepMultPct: 22, desc: 'M2 攻击与强击无视 15% 防御，强击暴伤 +50%' },
        3: { talentBonus: 2, desc: 'M3 全技能等级 +2' },
        4: { dmgBonusPct: 18, desc: 'M4 触发强击/紊乱全队异常伤害 +18%' },
        5: { talentBonus: 2, desc: 'M5 全技能等级 +2' },
        6: { critRatePct: 20, critDmgPct: 40, indepMultPct: 30, desc: 'M6 狂热双暴大幅跃升并附带额外超高倍率物理斩击' }
      },
      qingyi: {
        1: { defShredPct: 15, critRatePct: 15, desc: 'M1 满电压降低敌人 15% 防御并提升自身 15% 暴击率' },
        2: { indepMultPct: 18, desc: 'M2 失衡易伤倍率额外提升 35%（全队爆发折算 +18%）' },
        6: { resShredPct: 20, critDmgPct: 40, desc: 'M6 全属性抗性降低 20% 且暴击伤害大幅提升' }
      },
      nicole: {
        1: { dmgBonusPct: 10, desc: 'M1 能量场持续延长，覆盖率提升' },
        4: { dmgBonusPct: 8, desc: 'M4 聚怪范围扩大' },
        6: { critRatePct: 15, desc: 'M6 能量场命中持续叠加全队最高 15% 暴击率' }
      },
      zzz_roster_025: {
        1: { critRatePct: 10, dmgBonusPct: 14, desc: 'M1 命破连段双暴与增伤提升' },
        2: { defShredPct: 20, indepMultPct: 18, desc: 'M2 穿透强化并附加独立爆发乘区 +18%' },
        3: { talentBonus: 2, desc: 'M3 全技能等级 +2' },
        4: { critDmgPct: 28, desc: 'M4 失衡期暴击伤害 +28%' },
        5: { talentBonus: 2, desc: 'M5 全技能等级 +2' },
        6: { resShredPct: 18, indepMultPct: 28, desc: 'M6 全属性抗性穿透 +18%，终结爆发独立 +28%' }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
