import { expect, it, vi } from "vitest";

const projects = vi.hoisted(() => vi.fn(async (filter?: { includeDeleted?: boolean }) => ({
  data: filter?.includeDeleted ? [{ id: "p1", title: "Xưởng cũ" }] : [],
  error: null,
})));
vi.mock("@/modules/project/presentation/actions", () => ({ getProjectsAdminAction: projects }));
vi.mock("../catalogNames", () => ({ catalogNames: async () => ({}) }));

import { contentNames } from "../contentNames";

it("tên dự án gồm cả dự án đã xoá, vì xoá loại cũng gỡ loại của chúng", async () => {
  expect((await contentNames({ project_ids: ["p1"] })).project_ids).toEqual({ p1: "Xưởng cũ" });
});
