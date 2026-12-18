import { PageShell } from "@/components/common/PageShell";
import { PortalPicker, CategoryList } from "@/features/help-center/components";

export default function CategoriesPage() {
  return (
    <PageShell icon="menu_book" section="Help Center" title="Categories" description="Group articles so customers find them faster." actions={<PortalPicker />}>
      <CategoryList />
    </PageShell>
  );
}
