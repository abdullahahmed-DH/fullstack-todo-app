"use client";

import { useState } from "react";
import { Edit } from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";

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
import { updateTodo } from "@/actions/todo-actions";

type FormValues = {
  title: string;
  body: string;
  completed: boolean;
};

const fieldClass =
  "w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const EditTodoDialog = ({ todo }: { todo: { id: string } & FormValues }) => {
  const [open, setOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>();

  // Start from the saved values every time, so cancelled edits are discarded.
  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      reset({
        title: todo.title,
        body: todo.body,
        completed: todo.completed,
      });
    }
    setOpen(nextOpen);
  }

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const result = await updateTodo(todo.id, data).catch(() => ({
      error: "Could not reach the server. Please try again.",
    }));

    if (result.error) {
      setError("root", { message: result.error });
      return;
    }

    setOpen(false);
  };

  // Several dialogs are on the page, so the field ids include the todo id.
  const titleId = `edit-title-${todo.id}`;
  const bodyId = `edit-body-${todo.id}`;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label="Edit todo" />
        }
      >
        <Edit />
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Edit todo</DialogTitle>
            <DialogDescription>
              Change the title, description or status.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-1.5">
            <label htmlFor={titleId} className="text-sm font-medium">
              Title
            </label>
            <input
              id={titleId}
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={errors.title ? `${titleId}-error` : undefined}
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
              <p id={`${titleId}-error`} className="text-sm text-destructive">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="grid gap-1.5">
            <label htmlFor={bodyId} className="text-sm font-medium">
              Description
            </label>
            <textarea
              id={bodyId}
              {...register("body")}
              rows={3}
              placeholder="Optional details"
              className={fieldClass}
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              {...register("completed")}
            />
            Mark as done
          </label>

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
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditTodoDialog;
