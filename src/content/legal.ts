/**
 * Privacy policy and terms of use, written from how this website actually works.
 * They are a solid starting point, not legal advice: have a lawyer review them (and confirm the
 * company's legal name, address and governing law) before relying on them.
 */
export type LegalSection = { title: string; paragraphs?: string[]; bullets?: string[] };
export type LegalDocument = {
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
};

export const privacyPolicy: LegalDocument = {
  title: "Privacy policy",
  intro:
    "This page explains what personal information Go Lanka collects through this website, why, who sees it, and the choices you have.",
  updated: "2 December 2026",
  sections: [
    {
      title: "Who we are",
      paragraphs: [
        "Go Lanka plans private tours in Sri Lanka. In this policy, “we”, “us” and “our” mean Go Lanka. You can reach us at any time through the contact page of this website.",
      ],
    },
    {
      title: "What we collect",
      paragraphs: [
        "We only collect what you choose to send us, plus a small amount of technical data to keep the site safe.",
      ],
      bullets: [
        "Enquiries and bookings: your name, email address, phone or WhatsApp number, country, travel dates, number of travellers and the message you write.",
        "AI tour builder: the places, trip length, travellers, budget, hotel level, meal plan, vehicle and notes you enter. If you ask the team to send you a quote, we also keep the contact details you give us.",
        "Photos you share: the picture, and the name or caption you choose to add.",
        "Technical data: your IP address and browser details are turned into a scrambled code (a hash) that we use to limit spam and abuse. We do not keep your plain IP address for this purpose.",
        "Cookies: one small cookie that remembers your chosen currency. Staff who sign in to our admin area also receive a sign-in cookie. We do not use advertising or analytics cookies.",
      ],
    },
    {
      title: "How we use your information",
      bullets: [
        "To reply to your questions and prepare quotations, itineraries and bookings.",
        "To arrange your trip with the hotels, drivers and guides involved.",
        "To protect the website from spam, fraud and misuse.",
        "To keep records we are required to keep, and to handle complaints.",
      ],
      paragraphs: ["We do not sell your personal information."],
    },
    {
      title: "The AI tour builder",
      paragraphs: [
        "When you use the tour builder, the trip choices and notes you type are sent to an AI service (DeepSeek) so it can draft a day-by-day route. We do not send your name, email address or phone number to the AI service. Please do not put sensitive personal details in the notes box.",
        "The draft is checked by our own pricing rules and by our team. It is an estimate and not a confirmed booking.",
      ],
    },
    {
      title: "Who we share it with",
      paragraphs: [
        "We use trusted service providers to run the website. They may only use your information to provide their service to us:",
      ],
      bullets: [
        "Our hosting provider, which stores the website and its database.",
        "Resend, which sends our emails.",
        "Cloudflare Turnstile, which checks that a form is filled in by a person and not a bot.",
        "DeepSeek, the AI service described above.",
        "WhatsApp (Meta), if you choose to message us there.",
        "Hotels, drivers and guides, but only the details needed to carry out your booking.",
      ],
    },
    {
      title: "Where your information goes",
      paragraphs: [
        "Some of these providers are based outside Sri Lanka, so your information may be processed in other countries. We choose providers that protect information to a reasonable standard.",
      ],
    },
    {
      title: "How long we keep it",
      bullets: [
        "AI tour builder drafts are deleted after about 30 days.",
        "Links to quotation PDFs stop working after 30 days, and the files are deleted.",
        "Enquiries, quotes and bookings are kept for as long as we need them to look after your trip, answer questions and meet legal and accounting duties.",
        "Photos you share stay on the site until you ask us to remove them.",
      ],
    },
    {
      title: "Your choices and rights",
      paragraphs: [
        "You can ask us to show you the information we hold about you, correct it, delete it, or stop using it for a purpose you do not agree with. You may have further rights under Sri Lankan data protection law. Write to us through the contact page and we will answer as soon as we reasonably can.",
      ],
    },
    {
      title: "Keeping your information safe",
      paragraphs: [
        "The website uses HTTPS. Access to personal information is limited to our team, and staff accounts are protected with multi-factor sign-in. No system is perfectly secure, but we work to keep your information safe and will act quickly if something goes wrong.",
      ],
    },
    {
      title: "Children",
      paragraphs: [
        "This website is meant for adults planning a trip. You may tell us how many children are travelling, but please do not send us personal details about children beyond what a booking needs.",
      ],
    },
    {
      title: "Changes to this policy",
      paragraphs: [
        "If we change this policy, we will post the new version here and update the date at the top.",
      ],
    },
  ],
};

export const termsOfUse: LegalDocument = {
  title: "Terms and conditions",
  intro:
    "These terms apply when you use this website, the AI tour builder or ask Go Lanka to plan a trip. Please read them before you book.",
  updated: "2 December 2026",
  sections: [
    {
      title: "About these terms",
      paragraphs: [
        "By using this website you agree to these terms. If you do not agree, please do not use it. Your written booking confirmation may add details that apply to your trip.",
      ],
    },
    {
      title: "Our service",
      paragraphs: [
        "Go Lanka plans private tours in Sri Lanka and arranges hotels, transport and guides with local providers. Information on the website is for general guidance and may change.",
      ],
    },
    {
      title: "AI itineraries and quotations",
      paragraphs: [
        "The AI tour builder drafts a route and an estimated price from the choices you make. These are suggestions and estimates, not offers or confirmed bookings. Distances, hotels, activities, availability and prices must be confirmed by our team before anything is booked. The final price is the one we confirm to you in writing.",
      ],
    },
    {
      title: "Prices and currency",
      paragraphs: [
        "Prices are set in Sri Lankan rupees (LKR). Amounts shown in other currencies are only a guide, based on recent exchange rates, and can differ from the amount you pay.",
      ],
    },
    {
      title: "Bookings and payment",
      paragraphs: [
        "A booking is confirmed only when our team confirms it to you in writing. Payment amounts, deadlines and methods are agreed in that confirmation.",
      ],
    },
    {
      title: "Changes and cancellations",
      paragraphs: [
        "If you need to change or cancel a trip, tell us as soon as you can. The conditions that apply, including any charges, are those in your written booking confirmation.",
      ],
    },
    {
      title: "Your responsibilities",
      bullets: [
        "Give us accurate information about who is travelling and what you need.",
        "Hold a valid passport and any visa or travel authorisation required to enter Sri Lanka.",
        "Arrange travel insurance that suits your trip, including medical cover.",
        "Respect local laws, customs and the people you meet, including dress and behaviour at temples and religious sites.",
      ],
    },
    {
      title: "Photos you share",
      paragraphs: [
        "If you submit a photo, you confirm that you took it or have permission to share it, and you allow Go Lanka to show it on this website. Photos are reviewed before they appear, and we may decline or remove any photo. You can ask us to remove yours at any time.",
      ],
    },
    {
      title: "Our content",
      paragraphs: [
        "The Go Lanka name, logo and the text on this website belong to Go Lanka. Destination photographs are shared by their photographers under open licences and are credited on the photo credits page.",
      ],
    },
    {
      title: "Things outside our control",
      paragraphs: [
        "Weather, road conditions, closures, strikes, health emergencies and other events outside our control can affect a trip. We will help you find a sensible alternative, but we cannot be responsible for costs caused by such events.",
        "Hotels, drivers and guides are independent providers. To the extent the law allows, our responsibility is limited to the services we agreed to arrange for you. Nothing in these terms limits any right you have that the law does not allow us to limit.",
      ],
    },
    {
      title: "Using the website",
      paragraphs: [
        "Please do not misuse the website, try to break into it, send spam through its forms, or use automated tools to copy it. We may block access if this happens.",
      ],
    },
    {
      title: "Governing law",
      paragraphs: ["These terms are governed by the laws of Sri Lanka."],
    },
    {
      title: "Changes and contact",
      paragraphs: [
        "We may update these terms from time to time. The version on this page, with its date, is the one that applies. Questions? Write to us through the contact page.",
      ],
    },
  ],
};
