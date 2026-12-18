import { redirect } from "next/navigation";

// "Comment to Review" is now the Comments section. Old links still work.
export default function CommentToReviewPage() {
  redirect("/comments");
}
