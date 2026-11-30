import { useMemo } from "react";
import { computeCpm } from "./application/util/compute-cpm.utility";
import GanttComp from "./presentation/components/gantt-chart.components";
import { tasksToNodes } from "./application/util/tasksToNodes";
import { tasks } from "./repository/task.repository";
import { cpmToFrappeTasks } from "./application/util/cpm-to-frappe-tasks.utility";


const PROJECT_START = new Date(2026, 11, 1); 

function App() {
  const { frappeTasks, result } = useMemo(() => {
    const nodes = tasksToNodes(tasks, PROJECT_START);
    const result = computeCpm(nodes);
    return {
      frappeTasks: cpmToFrappeTasks(nodes, PROJECT_START),
      result,
    };
  }, []);

  console.log(result); 

  return <GanttComp tasks={frappeTasks} extraRows={20} />;
}

export default App;