import type { ReactNode } from "react";

export interface TableColumn<T> {
  title: ReactNode;
  render: (row: T) => ReactNode;
}

interface TableProps<T> {
  rows: T[];
  columns: TableColumn<T>[];
  rowKey: (row: T) => string;
  footer?: ReactNode;
}

export function Table<T>({ rows, columns, rowKey, footer }: TableProps<T>) {
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left whitespace-nowrap">
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th
                  key={index}
                  className="border-b border-[#e9eee0] bg-[#fcfdf9] px-4 py-4 text-[11px] font-[550] tracking-[0.6px] text-[#65735c] md:px-5"
                >
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="border-b border-line-soft last:border-0">
                {columns.map((column, index) => (
                  <td key={index} className="px-4 py-4 text-xs md:px-5 md:py-[19px]">
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer && <div className="border-t border-line bg-[#fcfdf9] px-5 py-3.5 text-[11px] text-[#66785d]">{footer}</div>}
    </>
  );
}
