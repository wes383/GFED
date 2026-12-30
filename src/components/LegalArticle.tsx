import { ArrowUpRightIcon, MailIcon } from "lucide-react";
import type { LegalDocument } from "@/lib/legal";

const body = "text-[13px] leading-[1.8] text-text-secondary";
const linkIcon = "size-3 opacity-60 transition-opacity group-hover:opacity-100";

/** Shared typographic layout for the privacy policy and terms pages. */
export default function LegalArticle({ doc }: { doc: LegalDocument }) {
  return (
    <div className="shell py-10 sm:py-14">
      <article className="max-w-2xl">
        <header>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
            {doc.title}
          </h1>
          <p className="mt-3 text-[11.5px] tabular-nums text-text-quaternary">
            {doc.updated}
          </p>
        </header>

        <div className="mt-8 grid gap-3">
          {doc.intro.map((paragraph) => (
            <p key={paragraph} className={body}>
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-9">
          {doc.sections.map((section) => (
            <section key={section.title} className="min-w-0">
              <h2 className="text-[15px] font-medium text-text">
                {section.title}
              </h2>

              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className={`mt-2 ${body}`}>
                  {paragraph}
                </p>
              ))}

              {section.items && (
                <ul className={`mt-2 list-disc space-y-2 pl-5 ${body}`}>
                  {section.items.map((item) => (
                    <li key={item} className="pl-0.5">
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              {section.table && (
                <div className="mt-3 w-full max-w-full overflow-x-auto">
                  <table className="w-full min-w-[32rem] border-collapse text-left text-[12.5px]">
                    <thead>
                      <tr className="border-b border-border text-[11px] text-text-quaternary">
                        {section.table.columns.map((column) => (
                          <th
                            key={column}
                            scope="col"
                            className="py-1.5 pr-4 font-normal whitespace-nowrap"
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row) => (
                        <tr
                          key={row.join("\u0000")}
                          className="border-b border-border-subtle last:border-0"
                        >
                          {row.map((cell, index) => (
                            <td
                              key={`${index}-${cell}`}
                              className={`py-2 pr-4 align-top ${
                                index === 0
                                  ? "text-text-secondary"
                                  : "text-text-tertiary"
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {section.paragraphsAfter?.map((paragraph) => (
                <p key={paragraph} className={`mt-2 ${body}`}>
                  {paragraph}
                </p>
              ))}

              {section.link && (
                <p className="mt-3">
                  {section.link.href.startsWith("mailto:") ? (
                    <a
                      href={section.link.href}
                      className="group inline-flex min-h-10 items-center gap-1 rounded-sm py-2 text-[12.5px] text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2 active:opacity-70 sm:min-h-0 sm:py-1"
                    >
                      <MailIcon aria-hidden className={linkIcon} />
                      {section.link.label}
                    </a>
                  ) : (
                    <a
                      href={section.link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex min-h-10 items-center gap-0.5 rounded-sm py-2 text-[12.5px] text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2 active:opacity-70 sm:min-h-0 sm:py-1"
                    >
                      {section.link.label}
                      <ArrowUpRightIcon aria-hidden className={linkIcon} />
                    </a>
                  )}
                </p>
              )}
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
