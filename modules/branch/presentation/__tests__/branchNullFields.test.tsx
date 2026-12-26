import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot } from "react-dom/client";
import type { UseFormReturn } from "react-hook-form";
import { afterEach, describe, expect, it, vi } from "vitest";

const update = vi.hoisted(() => vi.fn(async (input: object) => ({ data: input, error: null })));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("../actions", () => ({ updateBranchAction: update, createBranchAction: update }));

import type { Branch } from "../../domain";
import type { BranchFormValues } from "../hooks/useBranchForm";
import { useBranchEditForm } from "../hooks/useBranchEditForm";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const branch: Branch = {
  id: "7f9c24e8-3b12-4d5a-9c7e-1a2b3c4d5e6f", name: "A", nameAlign: "left", slug: "a", address: "x", phone: "1", email: "a@b.vn",
  mapsUrl: "https://maps.example", mapsEmbed: "<iframe>", provinceName: null, wardName: null, postalCode: null, description: null,
  images: [], isPublished: true, orderIndex: 0, metaTitle: null, metaDescription: null, createdAt: "", updatedAt: "", deletedAt: null,
};
const FIELDS = ["provinceName", "wardName", "postalCode", "metaTitle", "metaDescription"] as const;

async function save(current: Branch, edit: (form: UseFormReturn<BranchFormValues>) => void) {
  let api!: ReturnType<typeof useBranchEditForm>;
  function Probe() {
    api = useBranchEditForm(current, () => {});
    return null;
  }
  const root = createRoot(document.createElement("div"));
  act(() => root.render(<QueryClientProvider client={new QueryClient()}><Probe /></QueryClientProvider>));
  await act(async () => {
    edit(api.form);
    await api.form.handleSubmit((values) => api.saveMutation.mutateAsync(values))();
  });
  act(() => root.unmount());
  const sent = update.mock.calls.at(-1)![0] as Record<string, unknown>;
  return FIELDS.map((key) => sent[key]);
}

describe("lưu chi nhánh", () => {
  afterEach(() => update.mockClear());

  it("ô đang NULL không sửa thì gửi null", async () => {
    expect(await save(branch, (f) => f.setValue("name", "B"))).toEqual([null, null, null, null, null]);
  });

  it("chỉ ô được sửa mang giá trị", async () => {
    expect(await save(branch, (f) => f.setValue("wardName", "Phú Hội"))).toEqual([null, "Phú Hội", null, null, null]);
  });

  it("xoá ô đang có chữ thì gửi chuỗi rỗng", async () => {
    expect(await save({ ...branch, metaTitle: "Cũ" }, (f) => f.setValue("metaTitle", ""))).toEqual([null, null, null, "", null]);
  });
});
