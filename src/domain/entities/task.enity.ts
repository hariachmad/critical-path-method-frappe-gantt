export interface Task{
    id : string;
    createdAt: Date;
    title: string;
    project : string;
    assignedTo : string;
    allocatedTime : number;
    timeSpent : number;
    timeRemaining : number;
    progress : number;
    deadline? : number;
    plannedStart? : Date;
    plannedEnd? : Date;
    blockedBy : string[];
    startedAt? : Date;
    completedAt? : Date;
}