import { useEffect, useRef, useState } from "react";
import Gantt from "frappe-gantt";
import "../../../node_modules/frappe-gantt/dist/frappe-gantt.css";
import "./gantt-chart.style.scss";
import type { FrappeTask } from "../../application/entities/frappe-taks.entity";

interface Props {
  tasks: FrappeTask[];
  extraRows?: number;
}

const BAR_HEIGHT = 30;
const PADDING = 18;
const ROW_HEIGHT = BAR_HEIGHT + PADDING; // 48
const HEADER_HEIGHT = 85;                // sama dengan y awal baris di DOM
const LEFT_WIDTH = 160;

export default function GanttComp({ tasks, extraRows = 20 }: Props) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const leftBodyRef = useRef<HTMLDivElement>(null);
  const ganttRef = useRef<Gantt | null>(null);
  const ganttScrollRef = useRef<HTMLElement | null>(null);
  const [totalRows, setTotalRows] = useState(tasks.length);

  useEffect(() => {
    const el = containerRef.current;
    const wrapper = wrapperRef.current;
    if (!el || !wrapper || !tasks.length) return;

    el.innerHTML = "";

    const visibleRows = Math.ceil((wrapper.clientHeight - HEADER_HEIGHT) / ROW_HEIGHT);
    const placeholderCount = Math.max(extraRows, visibleRows - tasks.length + 1);

    const placeholders = Array.from({ length: placeholderCount }, (_, i) => ({
      id: `__placeholder_${i}`,
      name: tasks[0].name,
      start: tasks[0].start,
      end: tasks[0].start,
      progress: 0,
      dependencies: "",
      custom_class: "gantt-placeholder-row",
    })) as FrappeTask[];

    const allTasks = [...tasks, ...placeholders];

    ganttRef.current = new Gantt(el, allTasks, {
      view_mode: "Day",
      date_format: "YYYY-MM-DD",
      column_width: 60,
      bar_height: BAR_HEIGHT,
      padding: PADDING,
      bar_corner_radius: 1,
    });

    setTotalRows(allTasks.length);

    const gc = el.querySelector<HTMLElement>(".gantt-container");
    ganttScrollRef.current = gc;

    const onScroll = () => {
      if (leftBodyRef.current && gc) leftBodyRef.current.scrollTop = gc.scrollTop;
    };
    gc?.addEventListener("scroll", onScroll);

    if (leftBodyRef.current && gc) {
      leftBodyRef.current.style.paddingBottom = `${gc.offsetHeight - gc.clientHeight}px`;
    }

    return () => {
      gc?.removeEventListener("scroll", onScroll);
      el.innerHTML = "";
      ganttRef.current = null;
      ganttScrollRef.current = null;
    };
  }, [tasks, extraRows]);

  const handleLeftWheel = (e: React.WheelEvent) => {
    if (ganttScrollRef.current) ganttScrollRef.current.scrollTop += e.deltaY;
  };

  const emptyCount = Math.max(0, totalRows - tasks.length);

  return (
    <div className="gantt-layout">
      <div className="gantt-left" style={{ width: LEFT_WIDTH }}>
        <div className="gantt-left-header" style={{ height: HEADER_HEIGHT }}>
          <div className="col-name">Task</div>
        </div>

        <div className="gantt-left-body" ref={leftBodyRef} onWheel={handleLeftWheel}>
          {tasks.map((t) => (
            <div
              key={t.id}
              className={`gantt-left-row ${t.custom_class ?? ""}`}
              style={{ height: ROW_HEIGHT }}
            >
              <div className="col-name" title={t.name}>{t.name}</div>
            </div>
          ))}
          {Array.from({ length: emptyCount }, (_, i) => (
            <div key={`empty-${i}`} className="gantt-left-row" style={{ height: ROW_HEIGHT }} />
          ))}
        </div>
      </div>

      <div className="gantt-wrapper" ref={wrapperRef}>
        <div ref={containerRef} />
      </div>
    </div>
  );
}