// Main controller: manages state, history, levels and the animation adapter.
import {LEVELS,createLevel,applyAction,statusOf,legalActions} from './gameplay/rules.js';
const copy=s=>({...s,board:s.board.map(f=>f?{...f}:null)});
export class FrogGame {
  #state; #history=[]; #listeners=new Set(); #busy=false; #animate; #turns;
  constructor({level=1,turns,animate=async()=>{}}={}){this.#turns=turns;this.#state=createLevel(level,turns);this.#animate=animate;}
  get snapshot(){return {state:copy(this.#state),status:statusOf(this.#state),busy:this.#busy,canUndo:this.#history.length>0&&!this.#busy,actions:legalActions(this.#state)};}
  subscribe(fn){this.#listeners.add(fn);fn(this.snapshot);return ()=>this.#listeners.delete(fn);}
  #emit(){for(const fn of this.#listeners)fn(this.snapshot);}
  async dispatch(action){
    if(this.#busy)return {ok:false,reason:'动作进行中'};
    const result=applyAction(this.#state,action);if(!result.ok)return result;
    const previous=this.#state;this.#busy=true;this.#emit();
    try{await this.#animate({action:result.action,before:copy(previous),after:copy(result.state)});this.#history.push(previous);this.#state=result.state;return {ok:true};}
    catch(error){return {ok:false,reason:'动作播放失败，未改变棋盘',error};}
    finally{this.#busy=false;this.#emit();}
  }
  jump(from,distance){return this.dispatch({type:'jump',from,distance});}
  turn(from){return this.dispatch({type:'turn',from});}
  undo(){if(this.#busy||!this.#history.length)return false;this.#state=this.#history.pop();this.#emit();return true;}
  restart(){return this.startLevel(this.#state.level);}
  startLevel(id,turns=this.#turns){if(this.#busy)return false;const next=createLevel(id,turns);this.#turns=turns;this.#state=next;this.#history=[];this.#emit();return true;}
  nextLevel(){if(this.#busy||statusOf(this.#state)!=='won'||this.#state.level>=LEVELS.length)return false;return this.startLevel(this.#state.level+1);}
}
