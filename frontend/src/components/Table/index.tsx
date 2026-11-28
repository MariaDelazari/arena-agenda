import type { ReactNode } from "react";

export interface TableColumn<T> {
  title: ReactNode;
  render: (row: T) => ReactNode;
  className?: string;
}

interface TableProps<T> {
  rows: T[];
  columns: TableColumn<T>[];
  rowKey: (row: T) => string;
}

export function Table<T>({ rows, columns, rowKey }: TableProps<T>) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-line bg-page">
            {columns.map((column, index) => (
              <th key={index} className={`px-3 py-2 text-xs font-semibold whitespace-nowrap text-muted ${column.className ?? ""}`}>
                {column.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-line-soft last:border-0 hover:bg-page/60">
              {columns.map((column, index) => (
                <td key={index} className={`px-3 py-2.5 align-middle ${column.className ?? ""}`}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
