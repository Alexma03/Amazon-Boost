// Los cambios de área del diagnóstico en ordenador. Cada uno es un vuelo entero: sale de donde esté cada paquete en ese momento y acaba
// en su sitio nuevo, así que la escena nunca se queda a medio camino. Los paquetes van en orden, cada uno al hueco que le pilla más cerca.
import { azar, limite, suave } from './motion-curves.ts';

export type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number };
export const pose = (): Pose => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 });
type Formation = (index: number, time: number, into: Pose) => void;

const FLIGHT = 1.2; // segundos
const STAGGER = 0.36; // parte del vuelo que tardan en salir todos
// La hora de cada área cuando sale el vuelo: al aterrizar, su formación está completa y su historia empieza un poco después
const ARRIVAL = [2, 2, 5.3, -2.4];

const mix = (from: number, to: number, t: number) => from + (to - from) * t;

export function stageFlight(formations: Formation[], count: number, tones: number[][], first: number) {
  const slots = nearestSlots(formations, count);
  const clock = ARRIVAL.map((time, area) => (area === first && !first ? 2.4 : time)); // cada área lleva su hora
  const last = Array.from({ length: count }, pose);
  const start = Array.from({ length: count }, pose);
  const trip = Array.from({ length: count }, () => ({ delay: 0, lift: 0, depth: 0 }));
  const aim = pose();
  let target = first;
  let progress = 1;
  let direction = 1;
  let began = { way: first, tone: [...tones[first]], glow: 1, presence: formations.map((_, area) => Number(area === first)), light: 1, lightArea: first };
  const now = { way: first, tone: [...tones[first]], glow: 1, presence: [...began.presence], light: 1, lightArea: first };

  return {
    /** Por dónde va el foco entre las pestañas, color, luz general y cuánto se ve de cada área */
    now,
    clock,
    get direction() { return direction; },
    get flying() { return progress < 1; },
    get target() { return target; },

    go(next: number) {
      if (next === target) return;
      direction = Math.sign(next - target);
      for (let i = 0; i < count; i++) {
        const { x, y } = Object.assign(start[i], last[i]);
        formations[next](slots[next][i], ARRIVAL[next] + FLIGHT, aim);
        const far = Math.hypot(aim.x - x, aim.y - y);
        // primero los de arriba y los del lado hacia el que se va; los que van a lo alto de otra pila, los últimos
        trip[i].delay = STAGGER * limite(0.3 * (1 - y / 6) + 0.3 * (aim.y / 6) + 0.4 * (0.5 - (direction * x) / 10));
        trip[i].lift = 0.1 + 0.07 * far;
        trip[i].depth = 0.3 + 0.2 * far + azar(i, 14) * 0.6;
      }
      began = { ...now, tone: [...now.tone], presence: [...now.presence] };
      target = next;
      progress = 0;
      clock[next] = ARRIVAL[next];
    },

    step(dt: number, running: boolean) {
      if (running) clock[target] += dt;
      if (progress === 1) return;
      progress = Math.min(1, progress + dt / FLIGHT);
      const leave = 1 - suave(progress / 0.4), arrive = suave((progress - 0.42) / 0.52), turn = suave((progress - 0.2) / 0.6);
      now.way = mix(began.way, target, suave(progress * 1.1));
      now.presence.forEach((_, area) => { now.presence[area] = area === target ? mix(began.presence[area], 1, arrive) : began.presence[area] * leave; });
      // el foco baja al girarse y vuelve a encenderse, ya con su color; a medio giro no tiene ninguno, para que no asomen los de en medio
      now.glow = progress < 0.5 ? mix(began.glow, 0.12, suave(progress / 0.46)) : mix(0.12, 1, suave((progress - 0.54) / 0.46));
      const hue = ((((tones[target][0] - began.tone[0]) % 360) + 540) % 360) - 180;
      now.tone = [began.tone[0] + hue * turn, mix(began.tone[1], tones[target][1], turn) * (1 - 0.85 * Math.sin(Math.PI * turn)), mix(began.tone[2], tones[target][2], turn)];
      // las luces de una formación se apagan antes de que salga y las de la siguiente se encienden cuando está
      const lit = progress > 0.5;
      now.lightArea = lit ? target : began.lightArea;
      now.light = lit ? limite((progress - 0.62) / 0.38) : began.light * (1 - suave(progress / 0.3));
    },

    place(i: number, into: Pose) {
      formations[target](slots[target][i], clock[target], into);
      if (progress < 1) {
        const from = start[i], { delay, lift, depth } = trip[i];
        const t = suave((progress - delay) / (1 - STAGGER)), arc = Math.sin(Math.PI * t);
        const dx = into.x - from.x, spin = ((((into.ry - from.ry) % TURN) + TURN * 1.5) % TURN) - TURN / 2;
        into.x = from.x + dx * t;
        into.y = mix(from.y, into.y, t) + arc * lift;
        into.z = mix(from.z, into.z, t) + arc * depth;
        into.rx = mix(from.rx, into.rx, t) + arc * 0.12;
        into.ry = from.ry + spin * t;
        into.rz = mix(from.rz, into.rz, t) - Math.sign(dx) * Math.min(0.26, Math.abs(dx) * 0.06) * arc;
        into.s = mix(from.s, into.s, t);
      }
      Object.assign(last[i], into);
    },
  };
}
const TURN = Math.PI * 2;

// Qué hueco le toca a cada paquete en cada formación: se intercambian de dos en dos mientras se ahorre camino
function nearestSlots(formations: Formation[], count: number) {
  const ids = Array.from({ length: count }, (_, i) => i);
  const places = formations.map((formation, area) => ids.map((slot) => { const p = pose(); formation(slot, ARRIVAL[area] + FLIGHT, p); return p; }));
  const slots = [ids];
  for (let area = 1; area < formations.length; area++) {
    const from = slots[area - 1].map((slot) => places[area - 1][slot]), mine = [...ids];
    const cost = (i: number, slot: number) => (from[i].x - places[area][slot].x) ** 2 + 1.5 * (from[i].y - places[area][slot].y) ** 2;
    for (let better = true; better;) {
      better = false;
      for (let i = 0; i < count; i++) for (let j = i + 1; j < count; j++) {
        if (cost(i, mine[j]) + cost(j, mine[i]) > cost(i, mine[i]) + cost(j, mine[j]) - 1e-6) continue;
        [mine[i], mine[j]] = [mine[j], mine[i]];
        better = true;
      }
    }
    slots.push(mine);
  }
  return slots;
}
