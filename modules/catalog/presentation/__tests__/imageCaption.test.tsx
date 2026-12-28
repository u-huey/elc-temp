import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { useForm, type UseFormReturn } from "react-hook-form";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: () => null }));
vi.mock("@/shared/lib/upload-image", () => ({ uploadImageFile: vi.fn(), uploadImageFileWithVariants: vi.fn() }));

import { ProjectImagesPane } from "@/modules/project/presentation/components/project-images-pane";
import { ProductImagesPane } from "../components/product-images-pane";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let host: HTMLElement | undefined;
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});

describe("chú thích ảnh trong form", () => {
  it.each([["sản phẩm", ProductImagesPane], ["dự án", ProjectImagesPane]])("%s: gõ vào ô thì lưu vào đúng ảnh, xoá trắng thì bỏ trường", (_, Pane) => {
    let form!: UseFormReturn;
    function Harness() {
      form = useForm({ defaultValues: { images: [{ url: "/a.webp", alt: "A" }, { url: "/b.webp" }] } }) as unknown as UseFormReturn;
      const Any = Pane as unknown as React.ComponentType<{ form: UseFormReturn }>;
      return <Any form={form} />;
    }
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root!.render(<Harness />));
    const type = (value: string) => {
      const label = [...host!.querySelectorAll("label")].find((l) => l.textContent === "Chú thích ảnh 2");
      const input = host!.querySelector<HTMLInputElement>(`[id="${label?.htmlFor}"]`)!;
      act(() => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    };
    type("Sau khi lắp ");
    expect(form.getValues("images")).toEqual([{ url: "/a.webp", alt: "A" }, { url: "/b.webp", caption: "Sau khi lắp " }]);
    type("  ");
    expect(form.getValues("images")[1]).toEqual({ url: "/b.webp" });
  });
});
