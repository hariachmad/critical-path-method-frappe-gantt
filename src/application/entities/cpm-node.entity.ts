export interface CpmNode {
  id: string;
  title: string;
  duration: number;
  preds: string[];
  succs: string[];
  actualStart?: number; 
  actualFinish?: number;
  isStarted: boolean;
  isCompleted: boolean;
  es: number;
  ef: number;
  ls: number;
  lf: number;
  totalFloat: number;
  isCritical: boolean;
  progress : number;
}