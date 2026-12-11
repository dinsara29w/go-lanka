"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { cn } from "cn";

import { TurnstileWidget } from "@/components/security/turnstile-widget";
import { TourMapPins } from "@/components/tour-builder/tour-map-pins";
import { strings } from "@/content/strings";
import { Price, useCurrency } from "@/components/currency/currency-provider";
import {
  BOARD_LABELS,
  BOARD_TYPES,
  BUDGET_LABELS,
  BUDGET_TIERS,
  VEHICLE_MODE_LABELS,
  VEHICLE_MODES,
  type BoardType,
  type BudgetTier,
  type PublicVehicleOption,
  type VehicleMode,
} from "@/lib/tour-builder";
import type { GeneratedItinerary } from "@/lib/validation/tour-builder";

type DestinationOption = {
  name: string;
  slug: string;
  lat: number | null;
  lng: number | null;
  region?: string | null;
  image?: { src: string; alt: string };
};

type TourResult = {
  sessionId: string;
  reference: string;
  pdfUrl: string | null;
  totalLkr: number;
  itinerary: GeneratedItinerary;
  selectedPackage: { title: string; slug: string } | null;
  distanceKm: number;
  vehicleName: string | null;
  skippedPlaces?: string[];
};

const inputClass = "field mt-1.5 placeholder:text-stone/70";
const labelClass = "text-xs font-semibold text-brand";
const cardClass = "rounded-[1.125rem] border border-line bg-white p-5 shadow-card sm:p-6";
const stepHeadingClass = "font-heading text-[1.625rem] font-semibold text-ink";

function monthOptions() {
  const formatter = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });
  return Array.from({ length: 12 }, (_, index) => ({
    value: index + 1,
    label: formatter.format(new Date(Date.UTC(2026, index, 1))),
  }));
}

export function TourBuilderExperience({
  destinations,
  siteKey,
  vehicles = [],
  tierRatesLkr,
  initialLocations = [],
  initialDays = 7,
  initialAdults = 2,
}: {
  destinations: DestinationOption[];
  siteKey: string | null;
  vehicles?: PublicVehicleOption[];
  tierRatesLkr?: Record<BudgetTier, number>;
  initialLocations?: string[];
  initialDays?: number;
  initialAdults?: number;
}) {
  const [locations, setLocations] = useState<string[]>(initialLocations);
  const [budget, setBudget] = useState<BudgetTier>("star");
  const [board, setBoard] = useState<BoardType>("bed_breakfast");
  const [selfDrive, setSelfDrive] = useState(false);
  const [pickedVehicleId, setPickedVehicleId] = useState<string | null>(null);
  const [days, setDays] = useState(initialDays);
  const [nights, setNights] = useState(Math.max(initialDays - 1, 0));
  const [travelMonth, setTravelMonth] = useState(new Date().getUTCMonth() + 1);
  const [adults, setAdults] = useState(initialAdults);
  const [children, setChildren] = useState(0);
  const [notes, setNotes] = useState("");
  const mode: VehicleMode = selfDrive ? "self_drive" : "driver";
  const partySize = adults + children;
  // Every vehicle of this mode is listed; the ones too small for the group are shown greyed out
  // so travellers can see why a vehicle is not selectable instead of wondering where it went.
  const modeVehicles = vehicles
    .filter((vehicle) => vehicle.mode === mode)
    .sort((a, b) => a.maxPax - b.maxPax);
  const fittingVehicles = modeVehicles.filter((vehicle) => vehicle.maxPax >= partySize);
  // Keep the traveller's pick while it still fits; otherwise default to the smallest that does.
  const vehicleId =
    fittingVehicles.find((vehicle) => vehicle.id === pickedVehicleId)?.id ??
    fittingVehicles[0]?.id ??
    null;
  // A tour is Colombo, one day per chosen place, and the return to Colombo.
  const otherPlaces = locations.filter((slug) => slug !== "colombo").length;
  const neededDays = otherPlaces + 1;
  const placesNeedMoreDays = days < neededDays;
  const [token, setToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);
  const [building, setBuilding] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<TourResult | null>(null);
  const [fallback, setFallback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function toggleLocation(slug: string) {
    setLocations((current) =>
      current.includes(slug)
        ? current.filter((item) => item !== slug)
        : current.length >= 10
          ? current
          : [...current, slug],
    );
  }

  function changeDays(next: number | string) {
    const safe = clampInt(next, 1, 21, 1);
    setDays(safe);
    setNights(Math.max(safe - 1, 0));
  }

  async function submit() {
    setError(null);
    setFallback(null);
    setResult(null);
    if (!siteKey) {
      setError(strings.tourBuilder.verificationError);
      return;
    }
    if (!token) {
      setError(strings.tourBuilder.verificationRequired);
      return;
    }
    if (locations.length === 0) {
      setError(strings.tourBuilder.api.invalid);
      return;
    }

    setBuilding(true);
    setProgress(strings.tourBuilder.progressStarting);

    try {
      const response = await fetch("/api/tour-builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locations,
          budget,
          board,
          selfDrive,
          vehicleId,
          days,
          nights,
          travelMonth,
          adults,
          children,
          notes,
          turnstileToken: token,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { message?: string } | null;
        setError(data?.message ?? strings.tourBuilder.fallback);
        setToken(null);
        setWidgetKey((key) => key + 1);
        return;
      }
      if (!response.body) throw new Error("No response stream");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split("\n\n");
        buffer = blocks.pop() ?? "";
        for (const block of blocks) {
          const line = block.split("\n").find((entry) => entry.startsWith("data: "));
          if (!line) continue;
          const event = JSON.parse(line.slice(6)) as {
            type: string;
            stage?: string;
            message?: string;
            result?: TourResult;
          };
          if (event.type === "progress" && event.stage) setProgress(event.stage);
          if (event.type === "result" && event.result) {
            setResult(event.result);
            setFallback(null);
          }
          if (event.type === "fallback") {
            setFallback(event.message ?? strings.tourBuilder.fallback);
          }
        }
      }
    } catch {
      setFallback(strings.tourBuilder.fallback);
    } finally {
      setBuilding(false);
      setToken(null);
      setWidgetKey((key) => key + 1);
    }
  }

  if (result) {
    return (
      <TourResultView
        result={result}
        destinations={destinations}
        siteKey={siteKey}
        onStartOver={() => {
          setResult(null);
          setFallback(null);
          setError(null);
        }}
      />
    );
  }

  if (destinations.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm leading-6 text-stone">
        <p>{strings.tourBuilder.fallback}</p>
        <Link href="/contact" className="btn-outline mt-4">
          {strings.nav.contact}
        </Link>
      </div>
    );
  }

  const chosen = locations
    .map((slug) => destinations.find((destination) => destination.slug === slug))
    .filter((destination): destination is DestinationOption => Boolean(destination));

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div className="min-w-0 space-y-10">
        <section>
          <h2 className={stepHeadingClass}>1. {strings.tourBuilder.locations}</h2>
          <p className="mt-1 text-[0.9375rem] text-stone">{strings.tourBuilder.locationsHint}</p>
          <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
            {destinations.map((destination) => {
              const selected = locations.includes(destination.slug);
              return (
                <button
                  key={destination.slug}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleLocation(destination.slug)}
                  className={cn(
                    "zoom-img relative block h-44 overflow-hidden rounded-2xl text-left shadow-[0_4px_22px_rgba(11,42,61,0.1)] transition-shadow sm:h-[14.375rem]",
                    selected ? "ring-4 ring-brand ring-offset-2 ring-offset-page" : "",
                  )}
                >
                  {destination.image ? (
                    <Image
                      src={destination.image.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 200px, (min-width: 640px) 33vw, 50vw"
                      className="object-cover"
                    />
                  ) : (
                    <span aria-hidden="true" className="absolute inset-0 bg-brand-dark" />
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(0deg,rgba(11,42,61,0.8),rgba(11,42,61,0)_55%)]"
                  />
                  {selected ? (
                    <span className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-brand text-white shadow">
                      <Check aria-hidden="true" className="size-4" strokeWidth={3} />
                    </span>
                  ) : null}
                  <span className="absolute inset-x-4 bottom-4 text-white">
                    <span className="block font-heading text-lg leading-tight font-semibold">
                      {destination.name}
                    </span>
                    {destination.region ? (
                      <span className="mt-0.5 block text-[0.8125rem] text-white/85">
                        {destination.region}
                      </span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className={stepHeadingClass}>2. {strings.tourBuilder.yourTrip}</h2>
          <div className={cn(cardClass, "mt-4 space-y-6")}>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="builder-days" className={labelClass}>
                  {strings.tourBuilder.days}
                </label>
                <input
                  id="builder-days"
                  type="number"
                  min={1}
                  max={21}
                  value={days}
                  onChange={(event) => changeDays(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="builder-nights" className={labelClass}>
                  {strings.tourBuilder.nights}
                </label>
                <input
                  id="builder-nights"
                  type="number"
                  min={0}
                  max={days}
                  value={nights}
                  onChange={(event) => setNights(clampInt(event.target.value, 0, days, 0))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="builder-month" className={labelClass}>
                  {strings.tourBuilder.travelMonth}
                </label>
                <select
                  id="builder-month"
                  value={travelMonth}
                  onChange={(event) => setTravelMonth(Number(event.target.value))}
                  className={inputClass}
                >
                  {monthOptions().map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="builder-adults" className={labelClass}>
                  {strings.tourBuilder.adults}
                </label>
                <input
                  id="builder-adults"
                  type="number"
                  min={1}
                  max={10}
                  value={adults}
                  onChange={(event) => setAdults(clampInt(event.target.value, 1, 10, 1))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="builder-children" className={labelClass}>
                  {strings.tourBuilder.children}
                </label>
                <input
                  id="builder-children"
                  type="number"
                  min={0}
                  max={10}
                  value={children}
                  onChange={(event) => setChildren(clampInt(event.target.value, 0, 10, 0))}
                  className={inputClass}
                />
              </div>
            </div>

            <fieldset>
              <legend className={labelClass}>{strings.tourBuilder.budget}</legend>
              <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                {BUDGET_TIERS.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    aria-pressed={budget === tier}
                    onClick={() => setBudget(tier)}
                    className={cn(
                      "flex flex-col items-start rounded-xl border px-4 py-2.5 text-left transition-colors",
                      budget === tier
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-white text-ink hover:border-brand",
                    )}
                  >
                    <span className="text-sm font-semibold">{BUDGET_LABELS[tier]}</span>
                    {tierRatesLkr ? (
                      <span
                        className={cn("text-xs", budget === tier ? "text-white/85" : "text-stone")}
                      >
                        <Price amountLkr={tierRatesLkr[tier]} /> {strings.tourBuilder.perNight}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-stone">{strings.tourBuilder.hotelRateNote}</p>
            </fieldset>

            <fieldset>
              <legend className={labelClass}>{strings.tourBuilder.board}</legend>
              <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {BOARD_TYPES.map((option) => (
                  <label
                    key={option}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-colors",
                      board === option
                        ? "border-brand bg-tint font-semibold text-brand"
                        : "border-line bg-white text-ink-soft hover:border-brand",
                    )}
                  >
                    <input
                      type="radio"
                      name="board"
                      className="accent-brand"
                      checked={board === option}
                      onChange={() => setBoard(option)}
                    />
                    {BOARD_LABELS[option]}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className={labelClass}>{strings.tourBuilder.gettingAround}</legend>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {VEHICLE_MODES.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={mode === option}
                    onClick={() => setSelfDrive(option === "self_drive")}
                    className={cn(
                      "inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold transition-colors",
                      mode === option
                        ? "bg-brand text-white"
                        : "border border-line bg-white text-ink hover:border-brand hover:text-brand",
                    )}
                  >
                    {VEHICLE_MODE_LABELS[option]}
                  </button>
                ))}
              </div>
              {modeVehicles.length > 0 ? (
                <div
                  role="radiogroup"
                  aria-label={strings.tourBuilder.vehicle}
                  className="mt-3 grid gap-2.5 sm:grid-cols-2"
                >
                  {modeVehicles.map((vehicle) => {
                    const fits = vehicle.maxPax >= partySize;
                    return (
                      <label
                        key={vehicle.id}
                        className={cn(
                          "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm transition-colors",
                          !fits
                            ? "cursor-not-allowed border-line bg-page opacity-55"
                            : vehicleId === vehicle.id
                              ? "cursor-pointer border-brand bg-tint"
                              : "cursor-pointer border-line bg-white hover:border-brand",
                        )}
                      >
                        <input
                          type="radio"
                          name="vehicle"
                          className="mt-1 accent-brand"
                          disabled={!fits}
                          checked={fits && vehicleId === vehicle.id}
                          onChange={() => setPickedVehicleId(vehicle.id)}
                        />
                        <span>
                          <span className="block font-semibold text-ink">
                            {vehicle.name}{" "}
                            <span className="font-normal text-stone">
                              · {strings.tourBuilder.seats.replace("{n}", String(vehicle.maxPax))}
                            </span>
                          </span>
                          <span className="mt-0.5 block text-xs text-stone">
                            {fits ? (
                              <VehicleRateText vehicle={vehicle} />
                            ) : (
                              strings.tourBuilder.tooSmall.replace("{n}", String(partySize))
                            )}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 rounded-xl border border-dashed border-line bg-page p-3.5 text-sm text-stone">
                  {strings.tourBuilder.noVehicleFits}
                </p>
              )}
              {modeVehicles.length > 0 && fittingVehicles.length === 0 ? (
                <p className="mt-3 rounded-xl border border-dashed border-line bg-page p-3.5 text-sm text-stone">
                  {strings.tourBuilder.noVehicleFits}
                  {selfDrive ? ` ${strings.tourBuilder.tryDriver}` : ""}
                </p>
              ) : null}
              <p className="mt-1.5 text-xs text-stone">
                {selfDrive ? strings.tourBuilder.selfDriveHint : strings.tourBuilder.driverHint}
              </p>
            </fieldset>

            <div>
              <label htmlFor="builder-notes" className={labelClass}>
                {strings.tourBuilder.notes}
              </label>
              <textarea
                id="builder-notes"
                rows={3}
                maxLength={800}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className={inputClass}
                placeholder={strings.tourBuilder.notesPlaceholder}
              />
            </div>
          </div>
        </section>
      </div>

      <aside className="lg:sticky lg:top-24">
        <div className={cn(cardClass, "space-y-5 shadow-panel")}>
          <div>
            <h2 className="font-heading text-[1.375rem] font-semibold text-ink">
              {strings.tourBuilder.yourTrip}
            </h2>
            <p className="mt-2 text-sm text-stone" aria-live="polite">
              {chosen.length}{" "}
              {chosen.length === 1
                ? strings.tourBuilder.placeChosen
                : strings.tourBuilder.placesChosen}
              {" · "}
              {days} {strings.tourBuilder.days.toLowerCase()}
            </p>
            {chosen.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {chosen.map((destination) => (
                  <li key={destination.slug}>
                    <button
                      type="button"
                      onClick={() => toggleLocation(destination.slug)}
                      aria-label={`${strings.tourBuilder.remove} ${destination.name}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-tint px-3.5 py-1.5 text-sm font-semibold text-brand hover:bg-[#CFE4EC]"
                    >
                      {destination.name}
                      <X aria-hidden="true" className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {fallback ? (
            <div className="rounded-xl border border-dashed border-line bg-page p-4 text-sm leading-6 text-stone">
              <p>{fallback}</p>
              <Link
                href="/contact"
                className="mt-2 inline-block font-semibold text-brand hover:underline"
              >
                {strings.nav.contact}
              </Link>
            </div>
          ) : null}

          {building ? (
            <div className="rounded-xl bg-tint p-4" role="status" aria-live="polite">
              <p className="text-sm font-semibold text-brand">{strings.tourBuilder.building}</p>
              <p className="mt-1 text-xs text-stone">{progress}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white">
                <div className="h-full w-1/2 animate-pulse rounded-full bg-brand" />
              </div>
            </div>
          ) : null}

          {siteKey ? (
            <TurnstileWidget
              key={widgetKey}
              siteKey={siteKey}
              action="tour-builder"
              onToken={setToken}
            />
          ) : (
            <p className="text-sm text-destructive">{strings.tourBuilder.verificationError}</p>
          )}

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}

          <button
            type="button"
            onClick={submit}
            disabled={building || !siteKey || !token || locations.length === 0}
            className="btn-primary w-full"
          >
            {building ? strings.tourBuilder.building : strings.tourBuilder.submit}
          </button>
          {locations.length === 0 ? (
            <p className="text-center text-sm font-semibold text-brand-dark">
              {strings.tourBuilder.pickOne}
            </p>
          ) : null}
          {placesNeedMoreDays ? (
            <p role="note" className="rounded-xl bg-gold/15 p-3 text-center text-xs text-ink">
              {strings.tourBuilder.needMoreDays
                .replace("{days}", String(neededDays))
                .replace("{places}", String(otherPlaces))}
            </p>
          ) : null}
          <p className="text-center text-xs leading-5 text-stone">
            {strings.tourBuilder.reviewNote}
          </p>
        </div>
      </aside>
    </div>
  );
}

/** Whole number inside [min, max]; blank, decimals, NaN and out-of-range input never reach state. */
function clampInt(value: number | string, min: number, max: number, fallback: number): number {
  const parsed = typeof value === "number" ? value : Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(Math.trunc(parsed), min), max);
}

function VehicleRateText({ vehicle }: { vehicle: PublicVehicleOption }) {
  if (vehicle.mode === "self_drive") {
    return (
      <>
        <Price amountLkr={vehicle.dailyRateLkr} /> {strings.tourBuilder.perDay} ·{" "}
        {strings.tourBuilder.kmIncluded.replace("{km}", String(vehicle.includedKmPerDay))}
        {vehicle.perKmRateLkr > 0 ? (
          <>
            {" "}
            · <Price amountLkr={vehicle.perKmRateLkr} /> {strings.tourBuilder.perExtraKm}
          </>
        ) : null}
      </>
    );
  }
  return (
    <>
      <Price amountLkr={vehicle.perKmRateLkr} /> {strings.tourBuilder.perKm}
      {vehicle.dailyRateLkr > 0 ? (
        <>
          {" "}
          + <Price amountLkr={vehicle.dailyRateLkr} /> {strings.tourBuilder.perDay}
        </>
      ) : null}
    </>
  );
}

function TourResultView({
  result,
  destinations,
  siteKey,
  onStartOver,
}: {
  result: TourResult;
  destinations: DestinationOption[];
  siteKey: string | null;
  onStartOver: () => void;
}) {
  const { currency } = useCurrency();
  const destinationSlugs = result.itinerary.days.map((day) => day.destination_slug);
  const destinationNames = new Map(destinations.map((item) => [item.slug, item.name]));

  return (
    <div className="space-y-8">
      <div className="space-y-4 rounded-[1.125rem] border border-line bg-white p-6 shadow-card">
        <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
          {strings.tourBuilder.resultHeading}
        </p>
        <h2 className="font-heading text-3xl font-semibold tracking-[-0.02em] text-ink">
          {result.itinerary.title}
        </h2>
        <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
          {result.itinerary.summary}
        </p>

        <div className="rounded-xl bg-tint p-5">
          <p className="text-sm font-semibold text-ocean">
            {strings.tourBuilder.underReviewHeading}
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {result.pdfUrl
              ? strings.tourBuilder.underReviewBody
              : strings.tourBuilder.pdfUnavailable}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            {result.pdfUrl ? (
              <a href={`${result.pdfUrl}?currency=${currency}`} download className="btn-gold">
                {strings.tourBuilder.downloadPdf}
              </a>
            ) : null}
            <div>
              <p className="text-xs text-muted-foreground">{strings.tourBuilder.estimatedBudget}</p>
              <p className="font-heading text-2xl font-bold text-ink">
                <Price amountLkr={result.totalLkr} />
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {strings.tourBuilder.reference}:{" "}
            <span className="font-mono font-medium">{result.reference}</span>
          </p>
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          {result.selectedPackage ? (
            <div>
              <dt className="text-xs text-muted-foreground">
                {strings.tourBuilder.selectedPackage}
              </dt>
              <dd className="font-medium">{result.selectedPackage.title}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-xs text-muted-foreground">{strings.tourBuilder.distance}</dt>
            <dd className="font-medium">{Math.round(result.distanceKm)} km</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{strings.tourBuilder.vehicle}</dt>
            <dd className="font-medium">{result.vehicleName ?? strings.tourBuilder.noMapPins}</dd>
          </div>
        </dl>
      </div>

      {result.skippedPlaces && result.skippedPlaces.length > 0 ? (
        <p role="note" className="rounded-2xl bg-gold/15 p-4 text-sm text-ink">
          {strings.tourBuilder.skippedPlaces.replace("{places}", result.skippedPlaces.join(", "))}
        </p>
      ) : null}

      <TourMapPins destinationSlugs={destinationSlugs} destinations={destinations} />

      <div className="space-y-4">
        {result.itinerary.days.map((day) => (
          <article
            key={day.day}
            className="rounded-[1.125rem] border border-line bg-white p-5 shadow-card"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                {strings.tourBuilder.dayLabel} {day.day}
              </p>
              <p className="text-xs text-muted-foreground">
                {destinationNames.get(day.destination_slug) ?? day.destination_slug}
                {day.travel_km > 0
                  ? ` · ${strings.tourBuilder.dayTravel}: ${Math.round(day.travel_km)} km`
                  : ""}
              </p>
            </div>
            <h3 className="mt-2 font-heading text-xl font-semibold text-ink">{day.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{day.notes}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {day.activities.map((activity) => (
                <span
                  key={activity}
                  className="rounded-full bg-tint px-2.5 py-1 text-xs font-semibold text-brand"
                >
                  {activity}
                </span>
              ))}
            </div>
            <p className="mt-3 text-sm">
              <span className="text-muted-foreground">Overnight: </span>
              {day.overnight}
            </p>
          </article>
        ))}
      </div>

      <QuoteContactForm
        sessionId={result.sessionId}
        reference={result.reference}
        siteKey={siteKey}
      />

      <p className="rounded-xl border border-dashed border-border p-4 text-xs leading-5 text-muted-foreground">
        {strings.tourBuilder.noPricingNote}
      </p>

      <button type="button" className="btn-outline" onClick={onStartOver}>
        {strings.tourBuilder.startOver}
      </button>
    </div>
  );
}

function QuoteContactForm({
  sessionId,
  reference,
  siteKey,
}: {
  sessionId: string;
  reference: string;
  siteKey: string | null;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [message, setMessage] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [dateBounds] = useState(() => ({
    min: new Date().toISOString().slice(0, 10),
    max: new Date(Date.now() + 3 * 365 * 86_400_000).toISOString().slice(0, 10),
  }));

  if (!siteKey) {
    return <p className="text-sm text-destructive">{strings.tourBuilder.verificationError}</p>;
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950">
        <h3 className="font-heading text-xl font-semibold text-ink">
          {strings.tourBuilder.contactSuccess}
        </h3>
        <p className="mt-2 text-sm leading-6">{strings.tourBuilder.contactSuccessBody}</p>
        <p className="mt-3 font-mono text-lg font-semibold">{reference}</p>
      </div>
    );
  }

  async function submitQuote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/tour-builder/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          reference,
          travelDate,
          name,
          email,
          phone,
          country,
          message,
          turnstileToken: token,
          idempotencyKey,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        reference?: string;
        message?: string;
      } | null;
      if (!response.ok || !data?.ok || !data.reference) {
        setError(data?.message ?? strings.tourBuilder.quoteError);
        setToken(null);
        setWidgetKey((value) => value + 1);
        return;
      }
      setSent(true);
    } catch {
      setError(strings.tourBuilder.quoteError);
      setToken(null);
      setWidgetKey((value) => value + 1);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-[1.125rem] border border-line bg-white p-5 shadow-card sm:p-6">
      <h3 className="font-heading text-xl font-semibold text-ink">
        {strings.tourBuilder.contactHeading}
      </h3>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        {strings.tourBuilder.contactIntro}
      </p>

      <form onSubmit={submitQuote} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="quote-name" className="text-xs font-semibold text-brand">
              {strings.tourBuilder.name}
            </label>
            <input
              id="quote-name"
              required
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="quote-email" className="text-xs font-semibold text-brand">
              {strings.tourBuilder.email}
            </label>
            <input
              id="quote-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="quote-phone" className="text-xs font-semibold text-brand">
              {strings.tourBuilder.phone}
            </label>
            <input
              id="quote-phone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="quote-country" className="text-xs font-semibold text-brand">
              {strings.tourBuilder.country}
            </label>
            <input
              id="quote-country"
              required
              autoComplete="country-name"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="quote-date" className="text-xs font-semibold text-brand">
              {strings.tourBuilder.travelDate}
            </label>
            <input
              id="quote-date"
              type="date"
              required
              min={dateBounds.min}
              max={dateBounds.max}
              value={travelDate}
              onChange={(event) => setTravelDate(event.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="quote-message" className="text-xs font-semibold text-brand">
              {strings.tourBuilder.message}
            </label>
            <textarea
              id="quote-message"
              rows={3}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <TurnstileWidget key={widgetKey} siteKey={siteKey} action="quote" onToken={setToken} />

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        <button type="submit" className="btn-primary" disabled={submitting || !token}>
          {submitting ? strings.tourBuilder.contactSending : strings.tourBuilder.contactSubmit}
        </button>
      </form>
    </section>
  );
}
