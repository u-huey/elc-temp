import { buttonVariants } from "@/shared/components/rex/ui/button";
import { House, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { cn } from "@/shared/lib/utils";

export default function ProductNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] bg-background px-6 text-center">
      <div className="space-y-6 max-w-md">
        {/* Decorative numeral, not a heading: the page's one <h1> is the title below. */}
        <p aria-hidden="true" className="type-display text-primary/10">
          404
        </p>
        <div className="space-y-2">
          <h1 className="type-headline text-primary">
            Sản phẩm không còn kinh doanh
          </h1>
          <p className="type-body text-muted-foreground">
            Xin lỗi, sản phẩm hoặc nội dung này đã được ELC ngưng cung cấp vĩnh
            viễn. Mời bạn tham khảo những sản phẩm mới nhất của chúng tôi bên
            dưới.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <Link href="/" className={cn(buttonVariants(), "w-full sm:w-auto gap-2")}>
              <House size={18} />
              Về trang chủ
            </Link>
          <Link href="/san-pham" className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto gap-2")}>
              <ShoppingBag size={18} />
              Xem sản phẩm mới
            </Link>
        </div>
      </div>
    </div>
  );
}
