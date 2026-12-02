import Link from "next/link";

import { PageBanner } from "@/components/site/section";
import type { LegalDocument } from "@/content/legal";
import { siteImages } from "@/content/site-images";

/** A policy page: banner, dated intro and numbered plain-language sections. */
export function LegalPage({ doc }: { doc: LegalDocument }) {
  return (
    <>
      <PageBanner
        title={doc.title}
        intro={doc.intro}
        image={siteImages.nuwaraEliya}
        crumbs={[{ label: doc.title }]}
      />
      <article className="mx-auto max-w-[46rem] px-4 pt-12 pb-20 sm:px-6 lg:px-0">
        <p className="text-sm font-semibold text-teal-deep">Last updated {doc.updated}</p>
        <div className="mt-8 space-y-9">
          {doc.sections.map((section, index) => (
            <section key={section.title}>
              <h2 className="font-heading text-[1.3125rem] font-bold tracking-[-0.01em] text-ink">
                <span className="mr-2 text-brand">{index + 1}.</span>
                {section.title}
              </h2>
              {section.paragraphs?.map((text) => (
                <p key={text} className="mt-3 text-[0.9375rem] leading-relaxed text-stone">
                  {text}
                </p>
              ))}
              {section.bullets ? (
                <ul className="mt-3 space-y-2 text-[0.9375rem] leading-relaxed text-stone">
                  {section.bullets.map((text) => (
                    <li key={text} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 size-1.5 shrink-0 rounded-full bg-gold"
                      />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>
        <p className="mt-12 rounded-2xl bg-tint p-5 text-sm text-ink">
          Questions about this page?{" "}
          <Link href="/contact" className="font-semibold text-brand underline">
            Contact us
          </Link>
          .
        </p>
      </article>
    </>
  );
}
