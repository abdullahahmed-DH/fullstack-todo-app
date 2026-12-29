"use client";

import { useTransition } from "react";
import { Trash } from "lucide-react";

import { deleteTodo } from "@/actions/todo-actions";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const DeleteTodoButton = ({ id }: { id: string }) => {
  // Stays pending until the action has finished and the table has updated.
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteTodo(id).catch(() => ({
        error: "Could not reach the server. Please try again.",
      }));

      if (result.error) {
        alert(result.error);
      }
    });
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className="text-destructive hover:text-destructive"
      title="Delete todo"
      aria-label="Delete todo"
      disabled={isPending}
      onClick={handleDelete}
    >
      {isPending ? <Spinner /> : <Trash />}
    </Button>
  );
};

export default DeleteTodoButton;
