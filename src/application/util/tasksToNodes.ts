import type { Task } from "../../domain/entities/task.enity";
import type { CpmNode } from "../entities/cpm-node.entity";

export type NodeMap = Map<string, CpmNode>;

export interface TaskToNodeOptions {
  minDuration?: number;
}

const toDayNumber = (d: Date): number =>
  Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);

const dayOffset = (d: Date, base: Date): number =>
  toDayNumber(d) - toDayNumber(base);

function taskToNode(
  task: Task,
  validIds: ReadonlySet<string>,
  projectStart: Date,
  { minDuration = 1 }: TaskToNodeOptions = {}
): CpmNode {
  const preds = [...new Set(task.blockedBy)].filter(
    (p) => p !== task.id && validIds.has(p)
  );

  const duration = Number.isFinite(task.allocatedTime)
    ? Math.max(minDuration, task.allocatedTime)
    : minDuration;

  const actualStart = task.startedAt
    ? dayOffset(task.startedAt, projectStart)
    : undefined;

  let actualFinish = task.completedAt
    ? dayOffset(task.completedAt, projectStart) + 1
    : undefined;

  if (actualStart !== undefined && actualFinish !== undefined) {
    actualFinish = Math.max(actualFinish, actualStart + 1);
  }

  return {
    id: task.id,
    title: task.title,
    duration,
    preds,
    succs: [],
    actualStart,
    actualFinish,
    isStarted: actualStart !== undefined,
    isCompleted: actualFinish !== undefined,
    es: 0,
    ef: 0,
    ls: 0,
    lf: 0,
    totalFloat: 0,
    isCritical: false,
    progress : task.progress,
  };
}

export function tasksToNodes(
  tasks: readonly Task[],
  projectStart: Date,
  options: TaskToNodeOptions = {}
): NodeMap {
  const validIds = new Set(tasks.map((t) => t.id));
  const nodes: NodeMap = new Map();

  for (const task of tasks) {
    nodes.set(task.id, taskToNode(task, validIds, projectStart, options));
  }

  return nodes;
}