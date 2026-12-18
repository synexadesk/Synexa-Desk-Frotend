import { PageShell } from "@/components/common/PageShell";
import { ArticleEditor } from "@/features/help-center/components";

export default async function ArticlePage({ params }: { params: Promise<{ articleId: string }> }) {
  const { articleId } = await params;
  return (
    <PageShell icon="menu_book" section="Help Center" title="Article" wide>
      <ArticleEditor articleId={articleId} />
    </PageShell>
  );
}
