import { useMemo } from "react";
import type { DecisionGraph } from "../domain/types";

interface Props {
  graph: DecisionGraph;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

interface Point {
  id: string;
  x: number;
  y: number;
}

const EDGE_TYPE_LABEL: Record<string, string> = {
  supersedes: "reemplaza a",
  relatesTo: "se relaciona con",
  dependsOn: "depende de",
};

/**
 * A deliberately plain node-link overview: fixed circular layout (no
 * physics simulation), real HTML buttons for nodes so they stay keyboard-
 * and screen-reader-accessible, and a text table equivalent right below it.
 * The risk this project has to watch is a graph that looks impressive but
 * doesn't help navigation — so this stays functional over decorative.
 */
export function GraphOverview({ graph, selectedId, onSelect }: Props) {
  const points = useMemo<Point[]>(() => {
    const n = graph.decisions.length;
    return graph.decisions.map((decision, index) => {
      const angle = (2 * Math.PI * index) / Math.max(n, 1) - Math.PI / 2;
      return {
        id: decision.id,
        x: 50 + 42 * Math.cos(angle),
        y: 50 + 42 * Math.sin(angle),
      };
    });
  }, [graph.decisions]);

  const pointsById = useMemo(
    () => new Map(points.map((p) => [p.id, p])),
    [points],
  );
  const validEdges = graph.edges.filter(
    (e) => pointsById.has(e.from) && pointsById.has(e.to),
  );

  return (
    <div className="graph-overview">
      <div
        className="graph-overview__canvas"
        role="group"
        aria-label="Grafo de decisiones (vista visual)"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {validEdges.map((edge, index) => {
            const from = pointsById.get(edge.from) as Point;
            const to = pointsById.get(edge.to) as Point;
            return (
              <line
                key={`${edge.type}-${edge.from}-${edge.to}-${index}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                className={`graph-edge graph-edge--${edge.type}`}
              />
            );
          })}
        </svg>
        {points.map((point) => (
          <button
            key={point.id}
            type="button"
            className="graph-node"
            data-selected={point.id === selectedId}
            style={{ left: `${point.x}%`, top: `${point.y}%` }}
            onClick={() => onSelect(point.id)}
            title={point.id}
          >
            <span className="visually-hidden">{point.id}</span>
          </button>
        ))}
      </div>

      <details className="graph-overview__table">
        <summary>Ver el grafo como tabla (equivalente textual)</summary>
        {validEdges.length === 0 && graph.edges.length === 0 ? (
          <p className="muted">
            No hay relaciones declaradas entre decisiones.
          </p>
        ) : (
          <table>
            <caption className="visually-hidden">
              Relaciones declaradas entre decisiones
            </caption>
            <thead>
              <tr>
                <th scope="col">Desde</th>
                <th scope="col">Relación</th>
                <th scope="col">Hacia</th>
              </tr>
            </thead>
            <tbody>
              {graph.edges.map((edge, index) => (
                <tr key={`${edge.from}-${edge.type}-${edge.to}-${index}`}>
                  <td className="mono">{edge.from}</td>
                  <td>{EDGE_TYPE_LABEL[edge.type] ?? edge.type}</td>
                  <td className="mono">
                    {edge.to}
                    {!graph.byId.has(edge.to) ? " (enlace roto)" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </details>
    </div>
  );
}
