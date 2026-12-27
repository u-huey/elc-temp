import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { UpdatedDate } from "../updated-date";

describe("ngày cập nhật", () => {
  it("một định dạng dd/mm/yyyy theo giờ Việt Nam, có datetime", () => {
    const html = renderToStaticMarkup(<UpdatedDate iso="2026-02-02T18:00:00Z" />);
    expect(html).toContain("Cập nhật <time");
    expect(html).toContain('dateTime="2026-02-02T18:00:00.000Z">03/02/2026</time>');
  });

  it("không có hoặc sai ngày thì không vẽ", () => {
    for (const iso of [undefined, "", "sai"]) expect(renderToStaticMarkup(<UpdatedDate iso={iso} />)).toBe("");
  });
});
