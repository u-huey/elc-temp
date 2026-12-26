import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/shared/components/rex/ui/empty";

export function FormLoadError({ error }: { error: string }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>Không tải được dữ liệu của form</EmptyTitle>
        <EmptyDescription>
          {error}. Chưa cho sửa để khỏi lưu đè mất dữ liệu. Tải lại trang; nếu vẫn lỗi, báo kỹ thuật.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
