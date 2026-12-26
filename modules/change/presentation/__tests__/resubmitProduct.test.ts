import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), updateTag: vi.fn() }));
vi.mock("@/shared/lib/go-api", async (original) => ({
  ...(await original<typeof import("@/shared/lib/go-api")>()),
  authHeaders: async () => ({}),
}));

const id = "47782a9e-2c46-456c-b6f9-2a9c51f22ba1";
const variant = {
  mpn: "A", sku: "a", is_default: true, is_component_only: false, stock_status: "in_stock", original_price: 100,
  sale_price: null, discount_percent: 0, weight: null, is_active: true, order_index: 0, option_selections: [], components: [],
};
const before = { name: "Máy", slug: "may", category_id: id, brand_id: id, options: [], variants: [variant], images: [], attribute_values: [] };

async function setup(action: string, payload: object) {
  vi.resetModules();
  vi.stubEnv("GO_API_URL", "http://go");
  const fetch = vi.fn(async (_url: string, init?: RequestInit) =>
    new Response(
      JSON.stringify(init?.method === "PUT" ? {} : { entity_type: "product", entity_id: id, action, before: action === "create" ? null : before, payload, events: [] }),
    ),
  );
  vi.stubGlobal("fetch", fetch);
  const { resubmitProductAction } = await import("../resubmitProduct");
  const { pendingProductValues } = await import("@/modules/catalog/application/productChange");
  const sent = () => JSON.parse(String(fetch.mock.calls.find((c) => c[1]?.method === "PUT")![1]!.body));
  return { resubmitProductAction, pendingProductValues, sent };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("gửi lại yêu cầu sản phẩm", () => {
  it("form điền từ payload đang chờ, không phải bản đang chạy", async () => {
    const { pendingProductValues } = await setup("update", {});
    const values = pendingProductValues("update", before, { name: "Tên đang chờ" });
    expect(values).toMatchObject({ name: "Tên đang chờ", slug: "may", variants: [{ mpn: "A", originalPrice: 100 }] });
  });

  it("biến thể không đổi và không nằm trong payload cũ thì không gửi", async () => {
    const payload = { name: "Tên đang chờ" };
    const { resubmitProductAction, pendingProductValues, sent } = await setup("update", payload);
    expect(await resubmitProductAction("c1", 3, pendingProductValues("update", before, payload))).toEqual({ error: null });
    expect(sent()).toMatchObject({ version: 3, payload: { name: "Tên đang chờ" } });
    expect(sent().payload).not.toHaveProperty("variants");
    expect(sent().payload).not.toHaveProperty("options");
  });

  it("giữ cost_price đang chờ theo mã model", async () => {
    const payload = { variants: [{ ...variant, cost_price: 70 }], options: [] };
    const { resubmitProductAction, pendingProductValues, sent } = await setup("update", payload);
    await resubmitProductAction("c1", 1, pendingProductValues("update", before, payload));
    expect(sent().payload.variants[0]).toMatchObject({ mpn: "A", cost_price: 70 });
  });

  it("yêu cầu tạo gửi đủ cây biến thể", async () => {
    const payload = { name: "Mới", slug: "moi", category_id: id, brand_id: id, variants: [variant] };
    const { resubmitProductAction, pendingProductValues, sent } = await setup("create", payload);
    await resubmitProductAction("c1", 1, pendingProductValues("create", null, payload));
    expect(sent().payload).toMatchObject({ name: "Mới", slug: "moi", variants: [{ mpn: "A" }] });
  });
});
