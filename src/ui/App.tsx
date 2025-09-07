import { useEffect, useMemo, useState } from "react";
import "./App.css";
import useStatistics from "./useStatistics";
import Chart from "./Chart";
import useStaticData from "./useStaticData";

const COLOR_MAP = {
  CPU: {
    stroke: "#5DD4EE",
    fill: "#0A4D5C",
  },
  MEMORY: {
    stroke: "#E99311",
    fill: "#5F3C07",
  },
  DISK: {
    stroke: "#1ACF4D",
    fill: "#0B5B22",
  },
};

function App() {
  const [view, setView] = useState<ViewName>("CPU");

  const statistics = useStatistics(10);
  const staticData = useStaticData();

  const cpuUsage = useMemo(() => statistics.map((item) => item.cpuUsage), [statistics]);
  const memoryUsage = useMemo(() => statistics.map((item) => item.memoryUsage), [statistics]);
  const diskUsage = useMemo(() => statistics.map((item) => item.storageUsage), [statistics]);

  const activeViewData = useMemo(() => {
    switch (view) {
      case "CPU":
        return cpuUsage;
      case "MEMORY":
        return memoryUsage;
      case "DISK":
        return diskUsage;
      default:
        return cpuUsage;
    }
  }, [view, cpuUsage, memoryUsage, diskUsage]);

  useEffect(() => {
    return window.electron.subscribeChangeView((view) => setView(view));
  }, []);

  return (
    <>
      <header>
        <button id="close" onClick={() => window.electron.sendFrameWindowAction("CLOSE")} />
        <button id="maximize" onClick={() => window.electron.sendFrameWindowAction("MAXIMIZE")} />
        <button id="minimize" onClick={() => window.electron.sendFrameWindowAction("MINIMIZE")} />
      </header>
      <div>
        <h1>
          Electron + Vite + React + Me + <span className="love">💗</span>
        </h1>
        <div style={{ border: "1px solid white", display: "flex", justifyContent: "center" }}>
          <aside style={{ border: "1px solid white", width: "33.5%" }}>
            <SidebarCard
              title="CPU"
              subtitle={staticData.data?.cpuModel ?? ""}
              data={cpuUsage}
              onClick={() => setView("CPU")}
              fill={COLOR_MAP.CPU.fill}
              stroke={COLOR_MAP.CPU.stroke}
            />
            <SidebarCard
              title="MEMORY"
              subtitle={staticData.data?.totalMemoryGB + " GB"}
              data={memoryUsage}
              onClick={() => setView("MEMORY")}
              fill={COLOR_MAP.MEMORY.fill}
              stroke={COLOR_MAP.MEMORY.stroke}
            />
            <SidebarCard
              title="DISK"
              subtitle={staticData.data?.totalStorage + " GB"}
              data={diskUsage}
              onClick={() => setView("DISK")}
              fill={COLOR_MAP.DISK.fill}
              stroke={COLOR_MAP.DISK.stroke}
            />
          </aside>
          <main style={{ border: "1px solid white", width: "66.5%" }}>
            <div style={{ height: "100%", minHeight: 300 }}>
              <Chart
                fill={COLOR_MAP[view].fill}
                stroke={COLOR_MAP[view].stroke}
                data={activeViewData}
                maxDataPoints={10}
              />
            </div>
          </main>
        </div>
      </div>
    </>
  );
}

function SidebarCard({
  title,
  subtitle,
  data,
  onClick,
  stroke,
  fill,
}: {
  title: string;
  subtitle: string;
  data: number[];
  onClick: () => void;
  fill?: string;
  stroke?: string;
}) {
  return (
    <div
      style={{
        padding: "1rem",
        borderRadius: "0.5rem",
        cursor: "pointer",
      }}
      onClick={onClick}
    >
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span>{title}</span>
        <span>{subtitle}</span>
      </div>
      <div style={{ height: 80 }}>
        <Chart fill={fill} stroke={stroke} data={data} maxDataPoints={3} />
      </div>
    </div>
  );
}

export default App;
