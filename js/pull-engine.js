/* =========================================================
   米游抽卡分析 · Lite 核心测算引擎
   基于三游核心乘区公式（原神含月曜/星烁、星铁含击破/减防、
   绝区零含失衡与毁伤/锐化），专精于「每金提升 %」快速对比。
   ========================================================= */
(function (root) {
  'use strict';

  function num(v, d) {
    var n = Number(v);
    return isFinite(n) ? n : (d === undefined ? 0 : d);
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  var CONST_META = {
    genshin: { name: '命座', prefix: 'C', unit: '命' },
    hsr: { name: '星魂', prefix: 'E', unit: '魂' },
    zzz: { name: '影画', prefix: 'M', unit: '画' }
  };

  function getConstMeta(gameId) {
    return CONST_META[gameId] || CONST_META.genshin;
  }

  function getChar(game, charId) {
    if (!game || !game.characters) return null;
    for (var i = 0; i < game.characters.length; i++) {
      if (game.characters[i].id === charId) return game.characters[i];
    }
    return null;
  }

  function getConstEffect(gameId, char) {
    var rank = clamp(Math.round(num(char && char.constellation, 0)), 0, 6);
    var kit = root.DPS_CONSTELLATIONS && root.DPS_CONSTELLATIONS[gameId] && root.DPS_CONSTELLATIONS[gameId][char && char.id];
    var eff = { rank: rank, dmgBonusPct: 0, critRatePct: 0, critDmgPct: 0, atkPct: 0, defShredPct: 0, resShredPct: 0, indepMult: 1 };
    if (rank <= 0) return eff;

    if (kit && kit.nodes) {
      for (var r = 1; r <= rank; r++) {
        var node = kit.nodes[r];
        if (!node) continue;
        eff.dmgBonusPct += num(node.dmgBonus, 0);
        eff.critRatePct += num(node.critRate, 0);
        eff.critDmgPct += num(node.critDmg, 0);
        eff.atkPct += num(node.atkPct, 0);
        eff.defShredPct += num(node.defShred, 0);
        eff.resShredPct += num(node.resShred, 0);
        if (node.indepPct) eff.indepMult *= (1 + num(node.indepPct, 0) / 100);
      }
      return eff;
    }

    var curves = {
      genshin: [0, 8, 16, 20, 24, 28, 42],
      hsr: [0, 12, 24, 29, 34, 39, 55],
      zzz: [0, 10, 20, 25, 30, 35, 50]
    };
    var cArr = curves[gameId] || curves.genshin;
    eff.indepMult = 1 + (cArr[rank] || 0) / 100;
    if (rank >= 2) eff.defShredPct += 8;
    if (rank >= 6) eff.critDmgPct += 20;
    return eff;
  }

  function resMultiplier(resPct) {
    var r = resPct / 100;
    if (r < 0) return 1 - r / 2;
    if (r >= 0.75) return 1 / (4 * r + 1);
    return 1 - r;
  }

  function defMultiplier(gameId, charLevel, enemyLevel, defShredPct) {
    var shred = clamp(defShredPct, 0, 95) / 100;
    if (gameId === 'genshin') {
      var numA = charLevel + 100;
      var denB = (enemyLevel + 100) * (1 - shred);
      return numA / (numA + denB);
    }
    if (gameId === 'hsr') {
      var hA = charLevel + 20;
      var hB = (enemyLevel + 20) * (1 - shred);
      return hA / (hA + hB);
    }
    var levelCoef = 794;
    var enemyDef = 800 * (1 - shred);
    return levelCoef / (levelCoef + Math.max(0, enemyDef));
  }

  function buildAutoRotation(game, members) {
    var fixed = game.meta.durationMode === 'fixed';
    var rot = [];
    members.forEach(function (id) {
      var c = getChar(game, id);
      if (!c || !c.abilities || !c.abilities.length) return;
      var isMain = String(c.role || '').indexOf('主C') >= 0;
      var picks = isMain ? c.abilities.slice(0, 3) : c.abilities.slice(0, 2);
      picks.forEach(function (ab) {
        rot.push({
          char: c.id,
          ability: ab.id,
          mv: ab.mv,
          hits: ab.hits || 1,
          scaling: ab.scaling || 'atk',
          duration: fixed ? 0 : (ab.duration || 2),
          reaction: 'none'
        });
      });
    });
    return rot;
  }

  function collectTeamBuffs(game, members) {
    var b = { atkPct: 0, atkFlat: 0, dmgBonus: 0, critRate: 0, critDmg: 0, em: 0, defShred: 0, resShred: 0, vuln: 0, lunarBonus: 0, starBonus: 0 };
    members.forEach(function (id) {
      var c = getChar(game, id);
      if (!c || !c.teamBuffs) return;
      c.teamBuffs.forEach(function (tb) {
        if (tb.defaultOn === false) return;
        var up = clamp(num(tb.uptime, 80), 0, 100) / 100;
        var s = tb.stats || {};
        b.atkPct += num(s.atkPct, 0) * up;
        b.atkFlat += num(s.atkFlat, 0) * up;
        b.dmgBonus += num(s.dmgBonus, 0) * up;
        b.critRate += num(s.critRate, 0) * up;
        b.critDmg += num(s.critDmg, 0) * up;
        b.em += num(s.em, 0) * up;
        b.defShred += num(s.defShred, 0) * up;
        b.resShred += num(s.resShred, 0) * up;
        b.vuln += num(s.vuln, 0) * up;
        b.lunarBonus += num(s.lunarBonus, 0) * up;
        b.starBonus += num(s.starBonus, 0) * up;
      });
    });
    return b;
  }

  function calculateTeam(game, members, rotation, duration) {
    if (!game || !members || !members.length) {
      return { dps: 0, total: 0, duration: 20, byChar: [] };
    }
    var gameId = game.meta.id;
    var rot = (rotation && rotation.length) ? rotation : buildAutoRotation(game, members);
    var enemy = game.defaultEnemy || { level: 95, res: 10 };
    var bonus = collectTeamBuffs(game, members);

    var totals = {};
    members.forEach(function (id) { totals[id] = 0; });
    var totalDmg = 0;
    var durSum = 0;

    rot.forEach(function (seg) {
      var c = getChar(game, seg.char);
      if (!c) return;
      durSum += num(seg.duration, 0);
      var s = c.stats || {};
      var cEff = getConstEffect(gameId, c);

      var baseAtk = num(c.baseAtk, 800);
      var atk = num(s.atk, 1800) + baseAtk * ((bonus.atkPct + cEff.atkPct) / 100) + bonus.atkFlat;
      var hp = num(s.hp, 16000);
      var def = num(s.def, 850);
      var em = num(s.em, 0) + bonus.em;

      var scaling = seg.scaling || 'atk';
      var baseStat = scaling === 'hp' ? hp : (scaling === 'def' ? def : (scaling === 'em' ? Math.max(100, em) * 6 : atk));

      var cr = clamp(num(s.critRate, 50) + bonus.critRate + cEff.critRatePct, 0, 100) / 100;
      var cd = Math.max(0, num(s.critDmg, 100) + bonus.critDmg + cEff.critDmgPct) / 100;
      var critMult = 1 + cr * cd;

      var dmgBonus = num(s.dmgBonus, 40) + bonus.dmgBonus + cEff.dmgBonusPct;
      if (gameId === 'genshin') {
        dmgBonus += (num(s.lunarBonus, 0) + bonus.lunarBonus) * 0.45 + (num(s.starBonus, 0) + bonus.starBonus) * 0.45;
      }
      var dmgMult = 1 + Math.max(0, dmgBonus) / 100;

      var defMult = defMultiplier(gameId, num(c.level, 90), num(enemy.level, 95), bonus.defShred + cEff.defShredPct);
      var resMult = resMultiplier(num(enemy.res, 10) - bonus.resShred - cEff.resShredPct);
      var vulnMult = 1 + bonus.vuln / 100;

      var extraMult = cEff.indepMult;
      if (gameId === 'zzz') {
        extraMult *= 1.18;
        if (String(c.role || '').indexOf('锋御') >= 0) {
          extraMult *= 1 + clamp(def / 4200, 0, 0.35);
        }
      }

      var rxMult = 1;
      if (gameId === 'genshin' && seg.reaction && seg.reaction !== 'none') {
        var emAmp = 2.78 * em / (em + 1400);
        if (seg.reaction === 'vape_fwd' || seg.reaction === 'melt_fwd') rxMult = 2.0 * (1 + emAmp);
        else if (seg.reaction === 'vape_rev' || seg.reaction === 'melt_rev') rxMult = 1.5 * (1 + emAmp);
        else if (seg.reaction.indexOf('lunar') >= 0 || seg.reaction.indexOf('star') >= 0) {
          rxMult = 1.35 * (1 + (num(s.lunarBonus, 0) + num(s.starBonus, 0) + bonus.lunarBonus + bonus.starBonus) / 120);
        }
      }

      var segDmg = baseStat * (num(seg.mv, 200) / 100) * Math.max(1, num(seg.hits, 1)) * critMult * dmgMult * defMult * resMult * vulnMult * rxMult * extraMult;
      if (!isFinite(segDmg) || segDmg < 0) segDmg = 0;
      totalDmg += segDmg;
      totals[c.id] = (totals[c.id] || 0) + segDmg;
    });

    var effDur = game.meta.durationMode === 'fixed'
      ? Math.max(1, num(duration, game.meta.defaultDuration || 150))
      : Math.max(1, num(durSum > 0 ? durSum : duration, 20));
    var dps = totalDmg / effDur;

    var byChar = members.map(function (id) {
      var c = getChar(game, id);
      var dmg = totals[id] || 0;
      return {
        charId: id,
        name: c ? c.name : id,
        dmg: dmg,
        share: totalDmg > 0 ? (dmg / totalDmg * 100) : 0
      };
    }).sort(function (a, b) { return b.dmg - a.dmg; });

    return { dps: dps, total: totalDmg, duration: effDur, byChar: byChar };
  }

  function computePullPlan(game, members, rotation, duration) {
    var baseRes = calculateTeam(game, members, rotation, duration);
    var baseDps = baseRes.dps;
    if (!baseDps || baseDps <= 0) return { baseRes: baseRes, rows: [] };

    var meta = getConstMeta(game.meta.id);
    var rows = [];

    members.forEach(function (charId) {
      var c = getChar(game, charId);
      if (!c) return;
      var origRank = clamp(Math.round(num(c.constellation, 0)), 0, 6);
      [1, 2].forEach(function (step) {
        if (origRank + step > 6) return;
        c.constellation = origRank + step;
        var nextRes = calculateTeam(game, members, rotation, duration);
        c.constellation = origRank;
        var totalGain = (nextRes.dps - baseDps) / baseDps * 100;
        if (totalGain > 0.3) {
          rows.push({
            type: 'const',
            charId: c.id,
            targetRank: origRank + step,
            title: c.name + ' · ' + meta.prefix + origRank + ' → ' + meta.prefix + (origRank + step),
            subtitle: step === 1 ? ('补 1 ' + meta.unit + '（1 金）') : ('连补 2 ' + meta.unit + '（2 金）'),
            cost: step,
            totalGain: totalGain,
            perGold: totalGain / step,
            newDps: nextRes.dps
          });
        }
      });
    });

    var leadId = baseRes.byChar[0] ? baseRes.byChar[0].charId : members[0];
    var leadChar = getChar(game, leadId);
    var EQ = root.DPS_EQUIPMENT;
    var eqGame = EQ && EQ[game.meta.id];
    if (leadChar && eqGame && EQ.getMatchingWeapons) {
      var origStats = leadChar.stats;
      var origBase = leadChar.baseAtk;
      var cat = EQ.getCharCategory(game.meta.id, leadChar);
      var matched = EQ.getMatchingWeapons(game.meta.id, leadChar, false).filter(function (w) { return w.id !== 'none'; });
      matched.slice(0, 3).forEach(function (w) {
        if (leadChar.equippedWeaponId === w.id) return;
        var computed = EQ.computeEquipmentStats(game.meta.id, { baseAtk: origBase, stats: origStats }, w, 1, null, 'replace');
        leadChar.baseAtk = computed.baseAtk;
        leadChar.stats = computed.stats;
        var nextRes = calculateTeam(game, members, rotation, duration);
        leadChar.baseAtk = origBase;
        leadChar.stats = origStats;
        var totalGain = (nextRes.dps - baseDps) / baseDps * 100;
        if (totalGain > 0.5) {
          var badge = EQ.isBestFor(w, leadChar) ? '★ 优先专武 · ' : (w.metaTier === 'current' ? '现版本优先 · ' : '');
          rows.push({
            type: 'weapon',
            charId: leadChar.id,
            weaponId: w.id,
            title: leadChar.name + ' · 抽 ' + w.name.split('（')[0],
            subtitle: badge + '1 阶' + (cat ? cat.label : '') + eqGame.weaponLabel + '（约 1 金）',
            cost: 1,
            totalGain: totalGain,
            perGold: totalGain,
            newDps: nextRes.dps
          });
        }
      });
    }

    rows.sort(function (a, b) { return b.perGold - a.perGold; });
    return { baseRes: baseRes, rows: rows };
  }

  root.PULL_ENGINE = {
    getConstMeta: getConstMeta,
    getChar: getChar,
    buildAutoRotation: buildAutoRotation,
    calculateTeam: calculateTeam,
    computePullPlan: computePullPlan
  };
})(typeof window !== 'undefined' ? window : globalThis);
