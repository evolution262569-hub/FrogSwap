// Pure rules: no DOM, canvas, timers, or model dependencies.
export const LEVELS = Object.freeze([3,4,5].map((n,i)=>Object.freeze({id:i+1, perSide:n, leaves:2*n+1, turns:[3,5,7][i], classicMin:n*(n+2)})));
export function createLevel(id=1,turns){
  const cfg=LEVELS[id-1]; if(!cfg) throw new RangeError('Unknown level');
  if(turns!==undefined&&![3,5,7].includes(turns))throw new RangeError("Invalid turn budget");
  const n=cfg.perSide;
  return {level:id,turnsLeft:turns??cfg.turns,jumps:0,turnsUsed:0,board:Array.from({length:cfg.leaves},(_,i)=>i===n?null:{id:i<n?`A${i+1}`:`B${i-n}`,team:i<n?'A':'B',dir:i<n?1:-1})};
}
export function isVictory(s){const n=LEVELS[s.level-1].perSide;return s.board[n]===null&&s.board.slice(0,n).every(f=>f?.team==='B')&&s.board.slice(n+1).every(f=>f?.team==='A');}
export function checkJump(s,from,distance){
  if(isVictory(s)) return {ok:false,reason:'本关已经通关'};
  const f=s.board[from]; if(!Number.isInteger(from)||!f)return {ok:false,reason:'请选择一只青蛙'};
  if(distance!==1&&distance!==2)return {ok:false,reason:'只能跳一格或两格'};
  const to=from+f.dir*distance;
  if(to<0||to>=s.board.length)return {ok:false,reason:'前方超出荷叶范围'};
  if(s.board[to]!==null)return {ok:false,reason:'落点已有青蛙'};
  if(distance===2&&!s.board[from+f.dir])return {ok:false,reason:'跳两格必须跨过一只青蛙'};
  return {ok:true,to};
}
export function checkTurn(s,from){if(isVictory(s))return {ok:false,reason:'本关已经通关'};if(!Number.isInteger(from)||!s.board[from])return {ok:false,reason:'请选择一只青蛙'};if(s.turnsLeft<=0)return {ok:false,reason:'转向次数已用完'};return {ok:true};}
export function legalActions(s){if(isVictory(s))return [];const a=[];for(let i=0;i<s.board.length;i++){if(!s.board[i])continue;for(const distance of [1,2])if(checkJump(s,i,distance).ok)a.push({type:'jump',from:i,distance});if(checkTurn(s,i).ok)a.push({type:'turn',from:i});}return a;}
export function applyAction(s,a){
  const result=a.type==='jump'?checkJump(s,a.from,a.distance):a.type==='turn'?checkTurn(s,a.from):{ok:false,reason:'未知操作'};
  if(!result.ok)return result;
  const next={...s,board:s.board.slice()};
  if(a.type==='jump'){next.board[result.to]=next.board[a.from];next.board[a.from]=null;next.jumps++;}
  else{next.board[a.from]={...next.board[a.from],dir:-next.board[a.from].dir};next.turnsLeft--;next.turnsUsed++;}
  return {ok:true,state:next,action:{...a,...(a.type==='jump'?{to:result.to}:{})}};
}
export function statusOf(s){return isVictory(s)?'won':legalActions(s).length?'playing':'blocked';}
