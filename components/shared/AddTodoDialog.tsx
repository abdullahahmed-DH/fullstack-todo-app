"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { createTodo } from "@/actions/todo-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SubmitHandler, useForm } from "react-hook-form";
type FormValues = {
  title: string;
  body: string;
};

const fieldClass =
  "w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function AddTodoDialog() {
  const [open, setOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: { title: "", body: "" },
  });
  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const result = await createTodo(data).catch(() => ({
      error: "Could not reach the server. Please try again.",
    }));

    if (result.error) {
      setError("root", { message: result.error });
      return;
    }

    reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus /> add
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add todo</DialogTitle>
            <DialogDescription>
              Give your todo a title and an optional description.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-1.5">
            <label htmlFor="todo-title" className="text-sm font-medium">
              Title
            </label>
            <input
              id="todo-title"
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={errors.title ? "todo-title-error" : undefined}
              placeholder="e.g. Buy groceries"
              className={`${fieldClass} aria-invalid:border-destructive`}
              {...register("title", {
                required: "Title is required",
                minLength: {
                  value: 3,
                  message: "Title must be at least 3 characters",
                },
              })}
            />
            {errors.title && (
              <p id="todo-title-error" className="text-sm text-destructive">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="todo-body" className="text-sm font-medium">
              Description
            </label>
            <textarea
              id="todo-body"
              {...register("body")}
              rows={3}
              placeholder="Optional details"
              className={fieldClass}
            />
          </div>

          {errors.root && (
            <p role="alert" className="text-sm text-destructive">
              {errors.root.message}
            </p>
          )}

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Adding..." : "Add todo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
