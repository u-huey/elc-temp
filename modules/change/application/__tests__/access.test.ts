import { describe, expect, it } from "vitest";

import { viewableChangeHref } from "../access";

const change = { id: "c1", authors: ["u1"] };

describe("viewableChangeHref", () => {
  it.each([
    [{ id: "u2", canApprove: true }, "/admin/changes/c1"],
    [{ id: "u1", canApprove: false }, "/admin/changes/c1"],
    [{ id: "u2", canApprove: false }, undefined],
    [null, undefined],
  ])("%o", (user, href) => {
    expect(viewableChangeHref(change, user)).toBe(href);
  });

  it("không có yêu cầu thì không có link", () => {
    expect(viewableChangeHref(null, { id: "u1", canApprove: true })).toBeUndefined();
  });
});
