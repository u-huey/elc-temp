import { ListingSection, ListingShell } from "@/shared/components/rex/patterns/listing-shell";
import Link from "next/link";

import { SERVICE_LINES, type ServiceLine } from "@/modules/service/domain/line";
import type { ServiceWithRelations } from "@/modules/service/domain/types";
import { ServiceCardRex } from "@/shared/components/rex/service/service-card-rex";
import { ServiceBreadcrumbs } from "@/shared/components/rex/service/service-breadcrumbs";

export function ServiceHubRex({ sections }: { sections: { line: ServiceLine; services: ServiceWithRelations[] }[] }) {
  const empty = sections.every((s) => s.services.length === 0);
  return (
    <ListingShell
        crumbs={<ServiceBreadcrumbs items={[{ label: "Dịch vụ" }]} />}
        title={empty ? "Dịch vụ" : "Dịch vụ điều hòa và thông gió"}
        description={empty ? "Hiện tại chưa có dịch vụ nào được đăng tải." : "Từ thi công hệ thống cho công trình đến vệ sinh, sửa chữa và cho thuê máy lạnh. Chọn đúng việc, nhắn Zalo để được tư vấn."}
      >
      {empty && (
        <ListingSection title="Bạn cần tư vấn ngay?" description="Danh sách đang trống. Gửi bản vẽ hoặc nhắn Zalo, ELC sẽ trả lời bạn.">
          <Link href="/form" className="w-fit text-sm underline underline-offset-4">Gửi bản vẽ</Link>
        </ListingSection>
      )}
      {sections.map(({ line, services }) => (
        <ListingSection key={line} title={SERVICE_LINES[line].label} description={SERVICE_LINES[line].hubIntro}>
          <ul className="grid grid-cols-1 -mx-2 gap-x-1 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <li key={service.id} className="flex min-w-0 flex-col">
                <ServiceCardRex service={service} />
              </li>
            ))}
          </ul>
        </ListingSection>
      ))}
    </ListingShell>
  );
}
