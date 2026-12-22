import { useId, type ReactNode } from 'react';
import Card from '../../../components/Card';
import { DataFeedback } from '../../../components/DataFeedback';
import '../../charts.css';

export interface ChartCardProps {
  title: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  dataLabel: string;
  emptyLabel: string;
  children: ReactNode;
  interactive?: boolean;
}

/** Dashboard block with a readable data equivalent for the visual plot. */
export function ChartCard({ title, columns, rows, dataLabel, emptyLabel, interactive = false, children }: ChartCardProps) {
  const titleId = useId();

  return (
    <Card className="rds-chart-card">
      <figure aria-labelledby={titleId}>
        <figcaption id={titleId}>{title}</figcaption>
        {rows.length ? (
          <>
            <div className="rds-chart-card__plot" aria-hidden={interactive ? undefined : true}>{children}</div>
            <details>
              <summary>{dataLabel}</summary>
              <div className="rds-chart-card__data rds-scroll rds-scroll-sm">
                <table aria-labelledby={titleId}>
                  <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
                  <tbody>{rows.map(([name, ...values], index) => (
                    <tr key={index}>
                      <th scope="row">{name}</th>
                      {values.map((value, column) => <td key={column}>{value}</td>)}
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </details>
          </>
        ) : <DataFeedback title={emptyLabel} compact />}
      </figure>
    </Card>
  );
}
