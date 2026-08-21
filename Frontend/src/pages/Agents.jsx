import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function Agents() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    api.getAgentLogs().then(setLogs).catch(console.error);
  }, []);

  return (
    <>
      <div className="page-header">
        <h1>AI Agents</h1>
        <p>Recent Agent Activities</p>
      </div>

      <div className="card">
        <div className="agent-steps">
          {logs.map((log) => (
            <div key={log.id} className="agent-step">
              <div className="agent-name">
                {log.agent_name}
              </div>

              <div>
                <strong>{log.action}</strong>

                <br />

                <span className="badge badge-success">
                  {log.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}