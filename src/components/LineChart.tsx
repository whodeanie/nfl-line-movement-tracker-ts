"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart as ReLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface SpreadPoint {
  ts: string;
  book: string;
  side: string;
  point: number | null;
}

interface Props {
  rows: SpreadPoint[];
}

interface SeriesPoint {
  ts: string;
  [book: string]: number | string;
}

export function LineChart({ rows }: Props) {
  const tsKeys = Array.from(new Set(rows.map((r) => r.ts))).sort();
  const books = Array.from(new Set(rows.map((r) => r.book)));
  const homePoints = rows.filter((r) => r.side === rows[0]?.side);
  const filtered = homePoints.length > 0 ? homePoints : rows;

  const data: SeriesPoint[] = tsKeys.map((ts) => {
    const row: SeriesPoint = { ts };
    for (const book of books) {
      const match = filtered.find((r) => r.ts === ts && r.book === book);
      if (match && typeof match.point === "number") {
        row[book] = match.point;
      }
    }
    return row;
  });

  const palette = ["#7AA2D4", "#D4A574", "#A6D49A", "#D49A7A", "#C9A6D4"];

  return (
    <div style={{ width: "100%", height: 320 }}>
      <ResponsiveContainer>
        <ReLineChart data={data} margin={{ top: 12, right: 24, bottom: 8, left: 0 }}>
          <CartesianGrid stroke="#1d2126" strokeDasharray="2 4" />
          <XAxis dataKey="ts" tick={{ fill: "#93999f", fontSize: 11 }} />
          <YAxis tick={{ fill: "#93999f", fontSize: 11 }} domain={["auto", "auto"]} />
          <Tooltip
            contentStyle={{ background: "#0b0d10", border: "1px solid #1d2126" }}
            labelStyle={{ color: "#e8eaee" }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {books.map((book, i) => (
            <Line
              key={book}
              type="stepAfter"
              dataKey={book}
              stroke={palette[i % palette.length]}
              dot={false}
              strokeWidth={2}
            />
          ))}
        </ReLineChart>
      </ResponsiveContainer>
    </div>
  );
}
