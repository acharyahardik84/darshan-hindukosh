import { runLeap } from "./leap.js";
import { runChakra } from "./chakra.js";
import { runArrow } from "./archery.js";
const GAMES = { leap: runLeap, cakra: runChakra, arrow: runArrow };
let cur = null;
export function stop(){ if (cur){ try { cur.dispose(); } catch (e) {} cur = null; } }
export function webgl(){ try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }
export function run(id, box, hooks){ stop(); const f = GAMES[id]; if (!f) return false; cur = f(box, hooks); return true; }
export const has = id => !!GAMES[id];
