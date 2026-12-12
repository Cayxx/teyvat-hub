// Robot de mise à jour : lit joueurs.json, interroge Enka.Network, écrit data/joueurs/<uid>.json et data/classement.json
import fs from 'node:fs';
const AV = JSON.parse(fs.readFileSync('scripts/avatars.json', 'utf8'));
const TOTAL_SUCCES = 1700;
const uids = [...new Set(JSON.parse(fs.readFileSync('joueurs.json', 'utf8')).map(String))].filter(u => /^\d{9,10}$/.test(u));
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync('data/joueurs', {recursive: true});
const classement = [];
for (const uid of uids) {
  const file = `data/joueurs/${uid}.json`;
  let old = null; try { old = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
  try {
    const r = await fetch(`https://enka.network/api/uid/${uid}?info`, {headers: {'User-Agent': 'teyvat-hub/1.0 (github.com/Cayxx/teyvat-hub)'}});
    if (!r.ok) throw new Error('Enka ' + r.status);
    const j = await r.json(), p = j.playerInfo || {};
    const persos = Object.assign({}, old && old.persos);
    for (const a of p.showAvatarInfoList || []) { const k = AV[a.avatarId]; if (k) persos[k] = Object.assign({}, persos[k], {niv: a.level || 1}); }
    const full = await fetch(`https://enka.network/api/uid/${uid}`, {headers: {'User-Agent': 'teyvat-hub/1.0'}}).then(x => x.ok ? x.json() : null).catch(() => null);
    for (const a of (full && full.avatarInfoList) || []) { const k = AV[a.avatarId]; if (k) persos[k] = {niv: +(a.propMap?.['4001']?.val || persos[k]?.niv || 1), cons: (a.talentIdList || []).length}; }
    const data = {uid, pseudo: String(p.nickname || '').slice(0, 24), ar: p.level || 0, succes: p.finishAchievementNum || 0, abysses: p.towerFloorIndex ? `${p.towerFloorIndex}-${p.towerLevelIndex}` : null, persos, maj: Date.now()};
    const same = old && JSON.stringify({...old, maj: 0}) === JSON.stringify({...data, maj: 0});
    if (!same) fs.writeFileSync(file, JSON.stringify(data, null, 1));
    old = same ? old : data;
    console.log(uid, 'ok', data.pseudo, same ? '(inchangé)' : '(mis à jour)');
  } catch (e) { console.log(uid, 'erreur', e.message); }
  if (old) {
    const nivs = Object.values(old.persos || {}).map(x => +x.niv || 0), nivMoy = nivs.length ? nivs.reduce((a, b) => a + b, 0) / nivs.length : 0;
    const score = Math.round((Math.min(old.succes, TOTAL_SUCCES) / TOTAL_SUCCES + Math.min(old.ar, 60) / 60 + Math.min(nivMoy, 90) / 90) / 3 * 1000) / 10;
    classement.push({uid, pseudo: old.pseudo, ar: old.ar, succes: old.succes, nivMoy: Math.round(nivMoy * 10) / 10, score});
  }
  await sleep(1500);
}
classement.sort((a, b) => b.score - a.score);
const prev = (() => { try { return JSON.parse(fs.readFileSync('data/classement.json', 'utf8')).joueurs; } catch { return null; } })();
if (JSON.stringify(prev) !== JSON.stringify(classement)) fs.writeFileSync('data/classement.json', JSON.stringify({maj: Date.now(), joueurs: classement}, null, 1));
