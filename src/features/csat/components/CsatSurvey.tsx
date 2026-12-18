"use client";

import { useEffect, useRef, useState } from "react";
import { useRateSurvey, useSurvey, type Survey } from "../hooks/useCsatSurvey";

const EMOJIS = ["😞", "😕", "😐", "🙂", "😍"];
const LABELS = ["Very unhappy", "Unhappy", "Okay", "Happy", "Very happy"];

// The page a customer opens from the "How did we do?" message after their ticket was solved
export function CsatSurvey({ token, ratingFromLink }: { token: string; ratingFromLink?: number }) {
  const survey = useSurvey(token);

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-surface-container-low">
      <div className="w-full max-w-md bg-surface-container rounded-2xl p-6 sm:p-8 shadow-xl border border-outline-variant/15">
        {survey.isLoading && <p className="text-center text-on-surface-variant">Loading…</p>}
        {survey.isError && (
          <div className="text-center space-y-2">
            <p className="text-[34px]">🔗</p>
            <h1 className="font-headline-sm text-headline-sm text-on-surface">This link doesn&apos;t work</h1>
            <p className="text-body-md text-on-surface-variant">Please use the full link from your message.</p>
          </div>
        )}
        {survey.data && <SurveyForm token={token} survey={survey.data} ratingFromLink={ratingFromLink} />}
      </div>
    </main>
  );
}

function SurveyForm({ token, survey, ratingFromLink }: { token: string; survey: Survey; ratingFromLink?: number }) {
  const rate = useRateSurvey(token);
  const [rating, setRating] = useState(survey.rating ?? ratingFromLink ?? 0);
  const [comment, setComment] = useState(survey.comment ?? "");
  const [isDone, setIsDone] = useState(false);

  // A star clicked in the email: save that rating at once (only when there is no answer yet)
  const savedFromLink = useRef(false);
  useEffect(() => {
    if (!ratingFromLink || survey.rating || savedFromLink.current) return;
    savedFromLink.current = true;
    rate.mutate({ rating: ratingFromLink, comment: "" }, { onSuccess: () => setIsDone(true) });
  }, [ratingFromLink, survey.rating, rate]);

  if (isDone) {
    return (
      <div className="text-center space-y-2">
        <p className="text-[40px]">{EMOJIS[rating - 1]}</p>
        <h1 className="font-headline-sm text-headline-sm text-on-surface">Thank you!</h1>
        <p className="text-body-md text-on-surface-variant">Your answer helps {survey.store_name} do better.</p>
        <button type="button" onClick={() => setIsDone(false)} className="text-label-sm text-primary hover:underline cursor-pointer">
          Add a comment or change my answer
        </button>
      </div>
    );
  }

  const submit = async () => {
    await rate.mutateAsync({ rating, comment: comment.trim() });
    setIsDone(true);
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1 text-center">
        <p className="text-label-sm text-on-surface-variant">{survey.store_name}</p>
        <h1 className="font-headline-sm text-headline-sm text-on-surface">How did we do?</h1>
        <p className="text-body-md text-on-surface-variant">{survey.message || `Please rate the help you got with ticket #${survey.ticket_number}.`}</p>
      </div>

      <div className="flex justify-center gap-2" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={rating === value}
            aria-label={LABELS[value - 1]}
            title={LABELS[value - 1]}
            onClick={() => setRating(value)}
            className={`w-12 h-12 rounded-xl text-[26px] flex items-center justify-center cursor-pointer transition-all ${
              rating === value ? "bg-primary/15 ring-2 ring-primary scale-110" : "hover:bg-surface-container-high"
            }`}
          >
            {survey.display_type === "star" ? <span className={value <= rating ? "text-amber-400" : "text-outline"}>★</span> : EMOJIS[value - 1]}
          </button>
        ))}
      </div>
      {rating > 0 && <p className="text-center text-label-sm text-on-surface-variant">{LABELS[rating - 1]}</p>}

      <textarea
        rows={3}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Anything you'd like to tell us? (optional)"
        aria-label="Comment"
        className="w-full p-3 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
      />

      {rate.isError && <p className="text-center text-label-sm text-error">{rate.error.message}</p>}
      <button
        type="button"
        disabled={!rating || rate.isPending}
        onClick={submit}
        className="w-full py-3 rounded-lg bg-primary text-on-primary font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {rate.isPending ? "Sending…" : survey.rating ? "Update my answer" : "Send"}
      </button>
    </div>
  );
}
