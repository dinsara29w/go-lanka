import Link from "next/link";

import { CompassWatermark } from "@/components/brand/compass";
import { mainPlaces } from "@/content/places";
import { strings } from "@/content/strings";

export function NotFoundView() {
  return (
    <section className="relative isolate overflow-hidden px-4 py-24 sm:px-6">
      <CompassWatermark className="absolute top-1/2 left-1/2 -z-10 size-[28rem] -translate-x-1/2 -translate-y-1/2 text-brand/[0.06]" />
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <p className="font-heading text-7xl font-bold text-brand/30">404</p>
        <h1 className="mt-2 font-heading text-[2rem] font-bold text-balance text-ink">
          {strings.common.notFoundTitle}
        </h1>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-stone">
          {strings.common.notFoundBody}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            {strings.common.backHome}
          </Link>
          <Link href="/tour-builder" className="btn-outline">
            {strings.nav.tourBuilder}
          </Link>
        </div>
        <p className="mt-10 text-xs font-bold tracking-[0.16em] text-teal-deep uppercase">
          Or explore a place
        </p>
        <ul className="mt-3 flex flex-wrap justify-center gap-2">
          {mainPlaces.map((place) => (
            <li key={place.slug}>
              <Link
                href={`/tour-builder?places=${place.slug}`}
                className="inline-flex h-9 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              >
                {place.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
