import { Suspense } from "react";
import { connection } from "next/server";

import { getTodos } from "@/actions/todo-actions";
import { AddTodoDialog } from "@/components/shared/AddTodoDialog";
import Header from "@/components/shared/Header";
import { TodoTable } from "@/components/shared/TodoTable";
import { Spinner } from "@/components/ui/spinner";

async function Todos({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  // Query on each request, not once at build time.
  await connection();
  const { q } = await searchParams;
  const search = typeof q === "string" ? q : "";
  const todos = await getTodos(search);

  return <TodoTable todos={todos} search={search} />;
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div>
      <Header />
      <main className="mx-auto grid w-full max-w-5xl gap-4 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Todos</h1>
          <AddTodoDialog />
        </div>

        <Suspense
          fallback={<Spinner className="mx-auto mt-8 h-8 w-8 text-primary" />}
        >
          <Todos searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
