import { CsatSurvey } from "@/features/csat/components/CsatSurvey";

// The link in the "How did we do?" message: /survey/<token> (public, no login)
// In the email, each star is a link with ?rating=1…5: that star is saved as soon as the page opens.
export default async function SurveyPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ rating?: string }> }) {
  const { token } = await params;
  const { rating } = await searchParams;
  const fromEmail = Number(rating);
  return <CsatSurvey token={token} ratingFromLink={Number.isInteger(fromEmail) && fromEmail >= 1 && fromEmail <= 5 ? fromEmail : undefined} />;
}
