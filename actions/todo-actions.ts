"use server";

import { refresh } from "next/cache";

import { prisma } from "@/lib/prisma";

export const getTodos = async (search = "") => {
  const term = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const todos = await prisma.todo.findMany({
    where: term
      ? { title: { contains: term, mode: "insensitive" } }
      : undefined,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      body: true,
      completed: true,
      createdAt: true,
    },
  });

  return todos.map((todo) => ({
    ...todo,
    body: todo.body ?? "",
    createdAt: todo.createdAt.toISOString().slice(0, 10),
  }));
};

export const createTodo = async (input: { title: string; body?: string }) => {
  // Server actions can be called directly, so validate here as well.
  const title = String(input.title ?? "").trim();
  const body = String(input.body ?? "").trim();

  if (title.length < 3) {
    return { error: "Title must be at least 3 characters" };
  }

  // Keeps letters and numbers from any language. The suffix makes it unique.
  const base = title
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  const slug = [base, crypto.randomUUID().slice(0, 8)]
    .filter(Boolean)
    .join("-");

  try {
    await prisma.todo.create({
      data: { title, body: body || null, slug },
    });
  } catch (error) {
    console.error("createTodo failed", error);
    return { error: "Could not save the todo. Please try again." };
  }

  refresh();
  return { error: null };
};

export const updateTodo = async (
  id: string,
  input: { title: string; body?: string; completed: boolean },
) => {
  // Server actions can be called directly, so validate here as well.
  const title = String(input.title ?? "").trim();
  const body = String(input.body ?? "").trim();
  const completed = Boolean(input.completed);

  if (title.length < 3) {
    return { error: "Title must be at least 3 characters" };
  }

  try {
    // The slug stays the same, so it keeps working if the title changes.
    await prisma.todo.update({
      where: { id: String(id) },
      data: { title, body: body || null, completed },
    });
  } catch (error) {
    console.error("updateTodo failed", error);
    return { error: "Could not update the todo. Please try again." };
  }

  refresh();
  return { error: null };
};

export const deleteTodo = async (id: string) => {
  // Without this check, a missing id would match every todo.
  if (typeof id !== "string" || !id) {
    return { error: "Missing todo id" };
  }

  try {
    // deleteMany doesn't fail if the todo is already gone, e.g. from another tab.
    await prisma.todo.deleteMany({ where: { id } });
  } catch (error) {
    console.error("deleteTodo failed", error);
    return { error: "Could not delete the todo. Please try again." };
  }

  refresh();
  return { error: null };
};
