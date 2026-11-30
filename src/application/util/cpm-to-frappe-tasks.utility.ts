import type { NodeMap } from "../entities/node-map.entity";
import type { FrappeTask } from "../entities/frappe-taks.entity";
import { addDays } from "./add-days.utility";
import { fmt } from "./fmt.utility";

export function cpmToFrappeTasks(
  nodes: NodeMap,
  projectStart: Date
): FrappeTask[] {
  return [...nodes.values()].map((n) => ({
    id: n.id,
    name: n.title,
    start: fmt(addDays(projectStart, n.es)),
    end: fmt(addDays(projectStart, Math.max(n.es, n.ef - 1))),
    progress: n.progress,
    dependencies: n.preds.join(", "),
    custom_class: n.isCompleted
      ? "bar-completed"
      : n.isCritical
        ? "bar-critical"
        : "",
  }));
}