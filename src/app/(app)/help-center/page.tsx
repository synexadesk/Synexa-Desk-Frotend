import { PageShell } from "@/components/common/PageShell";
import { PortalPicker, ArticleList } from "@/features/help-center/components";

export default function ArticlesPage() {
  return (
    <PageShell icon="menu_book" section="Help Center" title="Articles" description="Self-service answers your customers can read before they write to you." actions={<PortalPicker />} wide>
      <ArticleList />
    </PageShell>
  );
}
