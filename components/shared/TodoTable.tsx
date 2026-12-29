"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "./DataTable";
import type { DataTableFeatures } from "./data-table-features";
import DebouncedInput from "./DebouncedInput";
import { useRouter } from "next/navigation";
import EditTodoDialog from "./EditTodoDialog";
import DeleteTodoButton from "./DeleteTodoButton";

export interface TodoRow {
  id: string;
  title: string;
  body: string;
  completed: boolean;
  /** ISO date (YYYY-MM-DD), so it sorts correctly as text. */
  createdAt: string;
}

const columns: ColumnDef<DataTableFeatures, TodoRow>[] = [
  {
    accessorKey: "title",
    header: "Title",
    sortFn: "text",
  },
  {
    accessorKey: "completed",
    header: "Status",
    enableSorting: false,
    cell: ({ row }) => (
      <span
        className={
          row.original.completed ? "text-muted-foreground" : "font-medium"
        }
      >
        {row.original.completed ? "Done" : "To do"}
      </span>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    sortFn: "text",
  },
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,

    cell: ({ row }) => (
      <div className=" w-full flex items-center gap-2">
        <EditTodoDialog todo={row.original} />
        <DeleteTodoButton id={row.original.id} />
      </div>
    ),
  },
];

export function TodoTable({
  todos,
  search,
}: {
  todos: TodoRow[];
  search: string;
}) {
  const router = useRouter();

  // The search term lives in the URL, and the server queries the database with it.
  function handleSearch(value: string) {
    const url = value ? `/?q=${encodeURIComponent(value)}` : "/";
    router.replace(url, { scroll: false });
  }

  return (
    <div className="grid gap-3">
      <DebouncedInput
        value={search}
        onChange={handleSearch}
        debounceTimeout={1000}
        placeholder="Search by title..."
      />
      <DataTable columns={columns} data={todos} pageSize={10} />
    </div>
  );
}
