import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  emptyMessage?: string;
  isLoading?: boolean;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  emptyMessage = 'No records found.',
  isLoading = false,
}: DataTableProps<T>) {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[#D4D4CE] bg-white shadow-2xs">
      <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F6F6F6] border-b border-[#D4D4CE] text-[#023246] font-bold uppercase tracking-wider select-none sticky top-0 z-10">
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={twMerge(clsx('px-5 py-4 whitespace-nowrap', col.className))}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D4D4CE]/60 text-[#023246] font-medium">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={rIdx} className="animate-pulse">
                  {columns.map((_, cIdx) => (
                    <td key={cIdx} className="px-5 py-4">
                      <div className="h-4 bg-[#D4D4CE]/40 rounded-lg w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-5 py-12 text-center text-[#287094] font-medium"
                >
                  <div className="max-w-xs mx-auto space-y-2">
                    <p className="text-sm font-semibold text-[#023246]">{emptyMessage}</p>
                    <p className="text-xs text-[#287094]">Try adjusting your search or filters.</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr
                  key={keyExtractor(item)}
                  className="hover:bg-[#F6F6F6]/80 transition-colors duration-150"
                >
                  {columns.map((col, cIdx) => (
                    <td
                      key={cIdx}
                      className={twMerge(clsx('px-5 py-4 whitespace-nowrap', col.className))}
                    >
                      {col.cell
                        ? col.cell(item)
                        : col.accessorKey
                        ? String(item[col.accessorKey] ?? '')
                        : null}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

