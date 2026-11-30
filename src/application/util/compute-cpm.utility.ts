import type { NodeMap } from "../entities/node-map.entity";

export interface CpmOptions {
  /** Target durasi project (hari). Jika kosong, dipakai durasi baseline. */
  targetDuration?: number;
}

export interface CpmResult {
  baselineDuration: number; // durasi rencana awal (tanpa data aktual)
  forecastDuration: number; // perkiraan terkini (dengan data aktual)
  targetDuration: number;   // target yang dikunci untuk backward pass
  order: string[];
}

export function computeCpm(nodes: NodeMap, options: CpmOptions = {}): CpmResult {
  // 1. bangun successor
  for (const n of nodes.values()) n.succs = [];
  for (const n of nodes.values()) {
    for (const p of n.preds) {
      const pred = nodes.get(p);
      if (!pred) throw new Error(`Predecessor ${p} tidak ditemukan`);
      pred.succs.push(n.id);
    }
  }

  // 2. topological sort (Kahn)
  const indeg = new Map<string, number>();
  for (const [id, n] of nodes) indeg.set(id, n.preds.length);

  const queue: string[] = [];
  for (const [id, d] of indeg) if (d === 0) queue.push(id);

  const order: string[] = [];
  for (let head = 0; head < queue.length; head++) {
    const id = queue[head];
    order.push(id);
    for (const s of nodes.get(id)!.succs) {
      const d = indeg.get(s)! - 1;
      indeg.set(s, d);
      if (d === 0) queue.push(s);
    }
  }
  if (order.length !== nodes.size) {
    throw new Error("Terdeteksi dependensi melingkar (siklus)");
  }

  // 3. baseline: forward pass TANPA data aktual (untuk target Mode B)
  const baselineEf = new Map<string, number>();
  let baselineDuration = 0;
  for (const id of order) {
    const n = nodes.get(id)!;
    const es = n.preds.reduce((m, p) => Math.max(m, baselineEf.get(p)!), 0);
    const ef = es + n.duration;
    baselineEf.set(id, ef);
    baselineDuration = Math.max(baselineDuration, ef);
  }

  // 4. forward pass dengan data aktual
  for (const id of order) {
    const n = nodes.get(id)!;
    const plannedEs = n.preds.reduce((m, p) => Math.max(m, nodes.get(p)!.ef), 0);

    if (n.actualStart !== undefined) {
      n.es = n.actualStart;
    } else if (n.actualFinish !== undefined) {
      // selesai tetapi tidak ada startedAt: es tidak boleh melewati ef
      n.es = Math.min(plannedEs, n.actualFinish - 1);
    } else {
      n.es = plannedEs;
    }

    n.ef = n.actualFinish !== undefined ? n.actualFinish : n.es + n.duration;
  }

  let forecastDuration = 0;
  for (const n of nodes.values()) forecastDuration = Math.max(forecastDuration, n.ef);

  // 5. backward pass, target DIKUNCI (Mode B)
  const targetDuration = options.targetDuration ?? baselineDuration;

  for (let i = order.length - 1; i >= 0; i--) {
    const n = nodes.get(order[i])!;
    n.lf = n.succs.length === 0
      ? targetDuration
      : Math.min(...n.succs.map((s) => nodes.get(s)!.ls));
    n.ls = n.lf - n.duration;
    n.totalFloat = n.ls - n.es;
    n.isCritical = !n.isCompleted && n.totalFloat <= 0;
  }

  return { baselineDuration, forecastDuration, targetDuration, order };
}