import type { Metadata } from "next";
import Link from "next/link";

import { QuoteCard } from "@/components/site/blocks";
import { CompassWatermark } from "@/components/brand/compass";
import { CtaBox, PageBanner } from "@/components/site/section";
import { siteImages } from "@/content/site-images";
import { strings } from "@/content/strings";
import { getSiteReviewAggregate, listPublishedReviews } from "@/server/repositories/reviews";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reviews",
  description: "Verified traveller reviews of Go Lanka journeys.",
  alternates: { canonical: "/reviews" },
};

export default async function ReviewsPage() {
  const [reviews, aggregate] = await Promise.all([
    listPublishedReviews(100),
    getSiteReviewAggregate(),
  ]);

  return (
    <>
      <PageBanner
        title={strings.reviews.heading}
        intro={strings.reviews.intro}
        image={siteImages.nuwaraEliya}
        crumbs={[{ label: strings.nav.reviews }]}
      />

      {reviews.length === 0 ? (
        <div className="mx-auto max-w-[60rem] px-4 pt-10 pb-20 sm:px-6 lg:px-0">
          <div className="relative isolate flex flex-col items-center overflow-hidden rounded-[2rem] bg-navy px-6 py-14 text-center text-white sm:px-12">
            <CompassWatermark className="absolute -right-14 -bottom-14 -z-10 size-64 text-white/10" />
            <h2 className="font-heading text-[1.75rem] font-bold text-balance">
              {strings.reviews.emptyTitle}
            </h2>
            <p className="mt-3 max-w-lg text-[0.9375rem] leading-relaxed text-white/80">
              {strings.reviews.emptyBody}
            </p>
            <Link href="/tour-builder" className="btn-gold mt-7">
              {strings.site.planTrip}
            </Link>
          </div>
        </div>
      ) : (
        <div className="mx-auto grid max-w-[60rem] gap-8 px-4 pt-10 sm:px-6 lg:grid-cols-[18.75rem_minmax(0,1fr)] lg:px-0">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative isolate flex flex-col items-start overflow-hidden rounded-[2rem] bg-navy p-7 text-white">
              <CompassWatermark className="absolute -right-12 -bottom-12 -z-10 size-56 text-white/10" />
              {aggregate.count > 0 ? (
                <>
                  <p className="font-heading text-6xl leading-none font-semibold">
                    {aggregate.average.toFixed(1)}
                    <span className="ml-1.5 text-lg font-medium text-white/60">/ 5</span>
                  </p>
                  <span aria-hidden="true" className="mt-3 tracking-[3px] text-gold">
                    ★★★★★
                  </span>
                  <p className="mt-2 text-sm text-white/75">
                    {aggregate.count} {strings.home.verifiedReviews}
                  </p>
                </>
              ) : (
                <p className="text-sm leading-6 text-white/80">{strings.reviews.empty}</p>
              )}
              <Link href="/contact" className="btn-gold btn-sm mt-6">
                {strings.reviews.writeToUs}
              </Link>
            </div>
          </aside>

          {reviews.length > 0 ? (
            <div className="grid content-start gap-5 sm:grid-cols-2">
              {reviews.map((review) => (
                <QuoteCard
                  key={review.id}
                  rating={review.rating}
                  title={review.title}
                  body={review.body}
                  name={review.authorName}
                  country={review.country}
                  journey={{ title: review.packageTitle, slug: review.packageSlug }}
                />
              ))}
            </div>
          ) : null}
        </div>
      )}

      {reviews.length > 0 ? (
        <CtaBox
          title={strings.reviews.ctaHeading}
          body={strings.reviews.ctaBody}
          href="/tour-builder"
          label={strings.site.planTrip}
        />
      ) : null}
    </>
  );
}
