import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { viewableChangeHref } from "../../application/access";
import type { OpenChange } from "../../domain/types";
import { OpenChangeAlert } from "../components/open-change-alert";

const unknown: OpenChange = { id: "", status: "pending", action: "update", requestedByName: "", authors: [], reason: "", unknown: true };

describe("không tải được yêu cầu đang mở", () => {
  it("nói rõ là chưa kiểm được, không bịa người gửi", () => {
    const out = renderToStaticMarkup(<OpenChangeAlert change={unknown} noun="Chi nhánh" />);
    expect(out).toContain("Chưa kiểm được");
    expect(out).not.toContain("đã gửi yêu cầu");
  });

  it("không có link xem yêu cầu, kể cả người duyệt", () => {
    expect(viewableChangeHref(unknown, { id: "u1", canApprove: true })).toBeUndefined();
  });
});
