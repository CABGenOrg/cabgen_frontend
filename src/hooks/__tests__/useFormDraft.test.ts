import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { useFormDraft } from "../useFormDraft";

interface TestFormValues {
  name: string;
  email: string;
  password: string;
  notes?: string;
}

describe("useFormDraft", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    sessionStorage.clear();
  });

  it("saves non-empty form changes to sessionStorage after debounce", () => {
    const { result } = renderHook(() => {
      const form = useForm<TestFormValues>({
        defaultValues: { name: "", email: "", password: "" },
      });
      const draft = useFormDraft(form, "test-form", { debounceMs: 200 });
      return { form, draft };
    });

    act(() => {
      result.current.form.setValue("name", "Maria");
    });

    expect(sessionStorage.getItem("cabgen:draft:test-form")).toBeNull();

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(sessionStorage.getItem("cabgen:draft:test-form")).toBe(
      JSON.stringify({ name: "Maria", email: "", password: "" }),
    );
  });

  it("flushes pending edits synchronously on unmount", () => {
    const { result, unmount } = renderHook(() => {
      const form = useForm<TestFormValues>({
        defaultValues: { name: "", email: "", password: "" },
      });
      useFormDraft(form, "unmount-form", { debounceMs: 300 });
      return form;
    });

    act(() => {
      result.current.setValue("email", "maria@fiocruz.br");
    });

    expect(sessionStorage.getItem("cabgen:draft:unmount-form")).toBeNull();

    unmount();

    expect(sessionStorage.getItem("cabgen:draft:unmount-form")).toBe(
      JSON.stringify({ name: "", email: "maria@fiocruz.br", password: "" }),
    );
  });

  it("restores saved draft on mount merged with defaultValues", () => {
    sessionStorage.setItem(
      "cabgen:draft:restore-form",
      JSON.stringify({ name: "Carlos", email: "carlos@lab.org" }),
    );

    const { result } = renderHook(() => {
      const form = useForm<TestFormValues>({
        defaultValues: { name: "", email: "", password: "keep-default-empty" },
      });
      useFormDraft(form, "restore-form");
      return form;
    });

    expect(result.current.getValues()).toEqual({
      name: "Carlos",
      email: "carlos@lab.org",
      password: "keep-default-empty",
    });
  });

  it("excludes sensitive fields from saving and restoring", () => {
    sessionStorage.setItem(
      "cabgen:draft:exclude-form",
      JSON.stringify({ name: "Ana", password: "leaked-password" }),
    );

    const { result } = renderHook(() => {
      const form = useForm<TestFormValues>({
        defaultValues: { name: "", email: "", password: "" },
      });
      useFormDraft(form, "exclude-form", { exclude: ["password"] });
      return form;
    });

    expect(result.current.getValues()).toEqual({
      name: "Ana",
      email: "",
      password: "",
    });

    act(() => {
      result.current.setValue("password", "secret123");
      vi.advanceTimersByTime(300);
    });

    const saved = JSON.parse(
      sessionStorage.getItem("cabgen:draft:exclude-form") ?? "{}",
    );
    expect(saved.password).toBeUndefined();
    expect(saved.name).toBe("Ana");
  });

  it("removes draft key when all fields are cleared to empty", () => {
    const { result } = renderHook(() => {
      const form = useForm<TestFormValues>({
        defaultValues: { name: "", email: "", password: "" },
      });
      useFormDraft(form, "empty-form");
      return form;
    });

    act(() => {
      result.current.setValue("name", "Temp");
      vi.advanceTimersByTime(300);
    });
    expect(sessionStorage.getItem("cabgen:draft:empty-form")).not.toBeNull();

    act(() => {
      result.current.setValue("name", "");
      vi.advanceTimersByTime(300);
    });
    expect(sessionStorage.getItem("cabgen:draft:empty-form")).toBeNull();
  });

  it("clearDraft removes stored draft and cancels pending debounced write", () => {
    const { result, unmount } = renderHook(() => {
      const form = useForm<TestFormValues>({
        defaultValues: { name: "", email: "", password: "" },
      });
      const draft = useFormDraft(form, "clear-form");
      return { form, draft };
    });

    act(() => {
      result.current.form.setValue("name", "Draft");
    });

    act(() => {
      result.current.draft.clearDraft();
      result.current.form.reset();
    });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(sessionStorage.getItem("cabgen:draft:clear-form")).toBeNull();

    unmount();
    expect(sessionStorage.getItem("cabgen:draft:clear-form")).toBeNull();
  });

  it("does not read or write when enabled is false", () => {
    sessionStorage.setItem(
      "cabgen:draft:disabled-form",
      JSON.stringify({ name: "Saved" }),
    );

    const { result, unmount } = renderHook(() => {
      const form = useForm<TestFormValues>({
        defaultValues: { name: "Original", email: "", password: "" },
      });
      useFormDraft(form, "disabled-form", { enabled: false });
      return form;
    });

    expect(result.current.getValues("name")).toBe("Original");

    act(() => {
      result.current.setValue("name", "Edited");
      vi.advanceTimersByTime(300);
    });

    unmount();

    expect(sessionStorage.getItem("cabgen:draft:disabled-form")).toBe(
      JSON.stringify({ name: "Saved" }),
    );
  });
});
