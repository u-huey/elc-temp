import { describe,expect,it,vi } from "vitest";

vi.mock("@/modules/contact/presentation/components/ContactManagement", () => ({
  ContactManagement: () => null,
}));
vi.mock("@/modules/contact/presentation/components/ContactsRex", () => ({
  ContactsRex: () => null,
  ContactsRexSkeleton: () => null,
}));

import { ContactsRex } from "@/modules/contact/presentation/components/ContactsRex";
import ContactsPage from "../page";

const page = () => ContactsPage({ searchParams: Promise.resolve({}) });

describe("/admin/contacts (#171)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(ContactsRex);
  });
});
