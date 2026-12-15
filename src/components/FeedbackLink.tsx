import { ArrowUpRightIcon } from "lucide-react";
import type { ReactNode } from "react";

const FEEDBACK_FORM = "https://tally.so/r/0Vxljy";

interface Props {
  label: string;
  locale: string;
  page: string;
  subjectType: "movie" | "list" | "award" | "page";
  subjectId?: string | null;
  subjectTitle?: string | null;
  /** Optional action rendered beside the feedback link. */
  action?: ReactNode;
}

/** Opens the Tally feedback form in a new tab with the page context prefilled. */
export default function FeedbackLink({
  label,
  locale,
  page,
  subjectType,
  subjectId,
  subjectTitle,
  action,
}: Props) {
  const url = new URL(FEEDBACK_FORM);
  url.searchParams.set("subject_type", subjectType);
  if (subjectId) url.searchParams.set("subject_id", subjectId);
  if (subjectTitle) url.searchParams.set("subject_title", subjectTitle);
  url.searchParams.set("page", page);
  url.searchParams.set("locale", locale);

  return (
    <p className="mt-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11.5px] text-text-tertiary">
      <a
        href={url.toString()}
        target="_blank"
        rel="noreferrer"
        className="group inline-flex items-center gap-0.5 rounded-sm py-1 text-text-secondary transition-colors duration-150 outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring"
      >
        {label}
        <ArrowUpRightIcon
          aria-hidden
          className="size-2.5 opacity-60 transition-opacity group-hover:opacity-100"
        />
      </a>
      {action}
    </p>
  );
}
