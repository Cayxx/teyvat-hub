// Teyvat Hub : serveur (Cloudflare Worker). Colle ce fichier tel quel dans ton Worker.
// Il faut une liaison KV nommée TH (voir README).
const AV = {"10000002":"kamisatoayaka","10000003":"jean","10000006":"lisa","10000014":"barbara","10000015":"kaeya","10000016":"diluc","10000020":"razor","10000021":"amber","10000022":"venti","10000023":"xiangling","10000024":"beidou","10000025":"xingqiu","10000026":"xiao","10000027":"ningguang","10000029":"klee","10000030":"zhongli","10000031":"fischl","10000032":"bennett","10000033":"tartaglia","10000034":"noelle","10000035":"qiqi","10000036":"chongyun","10000037":"ganyu","10000038":"albedo","10000039":"diona","10000041":"mona","10000042":"keqing","10000043":"sucrose","10000044":"xinyan","10000045":"rosaria","10000046":"hutao","10000047":"kaedeharakazuha","10000048":"yanfei","10000049":"yoimiya","10000050":"thoma","10000051":"eula","10000052":"raidenshogun","10000053":"sayu","10000054":"sangonomiyakokomi","10000055":"gorou","10000056":"kujousara","10000057":"aratakiitto","10000058":"yaemiko","10000059":"shikanoinheizou","10000060":"yelan","10000061":"kirara","10000062":"aloy","10000063":"shenhe","10000064":"yunjin","10000065":"kukishinobu","10000066":"kamisatoayato","10000067":"collei","10000068":"dori","10000069":"tighnari","10000070":"nilou","10000071":"cyno","10000072":"candace","10000073":"nahida","10000074":"layla","10000075":"wanderer","10000076":"faruzan","10000077":"yaoyao","10000078":"alhaitham","10000079":"dehya","10000080":"mika","10000081":"kaveh","10000082":"baizhu","10000083":"lynette","10000084":"lyney","10000085":"freminet","10000086":"wriothesley","10000087":"neuvillette","10000088":"charlotte","10000089":"furina","10000090":"chevreuse","10000091":"navia","10000092":"gaming","10000093":"xianyun","10000094":"chiori","10000095":"sigewinne","10000096":"arlecchino","10000097":"sethos","10000098":"clorinde","10000099":"emilie","10000100":"kachina","10000101":"kinich","10000102":"mualani","10000103":"xilonen","10000104":"chasca","10000105":"ororon","10000106":"mavuika","10000107":"citlali","10000108":"lanyan","10000109":"yumemizukimizuki","10000110":"iansan","10000111":"varesa","10000112":"escoffier","10000113":"ifa","10000114":"skirk","10000115":"dahlia","10000116":"ineffa","10000119":"lauma","10000120":"flins","10000121":"aino","10000122":"nefer","10000123":"durin","10000124":"jahoda","10000125":"columbina","10000126":"zibai","10000127":"illuga","10000128":"varka","10000129":"lohen","10000130":"linnea","10000131":"nicole","10000132":"prune","10000133":"sandrone","10000136":"mitya","10000137":"valeriy","10000140":"vodyanitsa","10000143":"vesna","10000148":"alyosha","10000150":"odette"};
const TOTAL_SUCCES = 1700, FRAIS_MS = 20 * 60 * 1000, MAX_JOUEURS = 500;
const CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'X-Token, Content-Type', 'Access-Control-Max-Age': '86400'};
const json = (d, s = 200) => new Response(JSON.stringify(d), {status: s, headers: {...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}});
const clean = v => String(v || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 24);
const okUid = u => /^[1-9]\d{8,9}$/.test(u);
async function enka(uid){
  const h = {headers: {'User-Agent': 'teyvat-hub/1.0 (github.com/Cayxx/teyvat-hub)'}};
  const r = await fetch('https://enka.network/api/uid/' + uid, h);
  if (r.status === 400 || r.status === 404) return {erreur: 'UID introuvable'};
  if (!r.ok) return {erreur: 'Enka indisponible (' + r.status + ')'};
  const j = await r.json(), p = j.playerInfo || {}, persos = {};
  for (const a of p.showAvatarInfoList || []) { const k = AV[a.avatarId]; if (k) persos[k] = {niv: a.level || 1}; }
  for (const a of j.avatarInfoList || []) { const k = AV[a.avatarId]; if (k) persos[k] = {niv: +((a.propMap || {})['4001'] || {}).val || persos[k]?.niv || 1, cons: (a.talentIdList || []).length}; }
  return {uid, pseudo: clean(p.nickname), ar: p.level || 0, succes: p.finishAchievementNum || 0, abysses: p.towerFloorIndex ? p.towerFloorIndex + '-' + p.towerLevelIndex : null, persos, maj: Date.now()};
}
function ligne(d){
  const n = Object.values(d.persos || {}).map(x => +x.niv || 0), nivMoy = n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0;
  const score = Math.round((Math.min(d.succes, TOTAL_SUCCES) / TOTAL_SUCCES + Math.min(d.ar, 60) / 60 + Math.min(nivMoy, 90) / 90) / 3 * 1000) / 10;
  return {uid: d.uid, pseudo: d.pseudo, ar: d.ar, succes: d.succes, nivMoy: Math.round(nivMoy * 10) / 10, score};
}
async function majClassement(env, l, retirer){
  let c = (await env.TH.get('classement', 'json')) || [];
  c = c.filter(x => x.uid !== (l ? l.uid : retirer));
  if (l) c.push(l);
  c.sort((a, b) => b.score - a.score);
  await env.TH.put('classement', JSON.stringify(c.slice(0, MAX_JOUEURS)));
}
export default {
  async fetch(req, env){
    if (req.method === 'OPTIONS') return new Response(null, {headers: CORS});
    const path = new URL(req.url).pathname.split('/').filter(Boolean);
    if (!env.TH) return json({erreur: 'Liaison KV « TH » manquante'}, 500);
    if (req.method === 'GET' && path[0] === 'classement') return json({joueurs: (await env.TH.get('classement', 'json')) || []});
    if (path[0] === 'joueur' && okUid(path[1] || '')){
      const uid = path[1];
      if (req.method === 'POST' && path[2] === 'hoyolab'){
        const t = await env.TH.get('t:' + uid);
        if (!t || t !== req.headers.get('X-Token')) return json({erreur: 'Non autorisé'}, 403);
        let b; try { b = await req.json(); } catch { return json({erreur: 'JSON invalide'}, 400); }
        const persos = {};
        for (const [k, v] of Object.entries(b.persos || {}).slice(0, 300)) if (/^[a-z0-9-]{2,30}$/.test(k)) persos[k] = {niv: Math.min(90, Math.max(1, +v.niv || 1)), cons: Math.min(6, Math.max(0, +v.cons || 0))};
        const old = (await env.TH.get('p:' + uid, 'json')) || {};
        const d = {...old, uid, pseudo: clean(b.pseudo) || old.pseudo || '', ar: Math.min(60, Math.max(0, +b.ar || 0)) || old.ar || 0, succes: Math.min(3000, Math.max(0, +b.succes || 0)) || old.succes || 0, persos, hoyolab: Date.now(), maj: old.maj || Date.now()};
        await env.TH.put('p:' + uid, JSON.stringify(d)); await majClassement(env, ligne(d));
        return json({ok: true});
      }
      if (req.method === 'DELETE'){
        const t = await env.TH.get('t:' + uid);
        if (!t || t !== req.headers.get('X-Token')) return json({erreur: 'Non autorisé'}, 403);
        await env.TH.delete('p:' + uid); await env.TH.delete('t:' + uid); await majClassement(env, null, uid);
        return json({ok: true});
      }
      if (req.method === 'GET'){
        let d = await env.TH.get('p:' + uid, 'json'), token = null;
        if (!d || Date.now() - d.maj > FRAIS_MS){
          const n = await enka(uid);
          if (n.erreur){ if (!d) return json(n, 404); }
          else { if (d) { n.persos = {...d.persos, ...n.persos}; if (d.hoyolab) n.hoyolab = d.hoyolab; } d = n; await env.TH.put('p:' + uid, JSON.stringify(d)); await majClassement(env, ligne(d)); }
        }
        if (!(await env.TH.get('t:' + uid))){ token = crypto.randomUUID(); await env.TH.put('t:' + uid, token); }
        return json({...d, token});
      }
    }
    return json({erreur: 'Introuvable'}, 404);
  }
};
