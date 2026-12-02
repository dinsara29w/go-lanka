-- Up Migration
-- Starter travel information so the Travel info page is useful on day one. Everything here can be
-- edited or unpublished in /admin/travel-info. Existing sections are never overwritten.
INSERT INTO travel_info_sections (slug, title, summary, content, faqs, sort_order, is_published)
VALUES
(
  'best-time-to-visit',
  'Best time to visit',
  'There is good weather somewhere on the island all year.',
  jsonb_build_object(
    'body', 'Sri Lanka has two monsoons, so the best coast depends on the month. That is why we plan your route around the season you travel in.',
    'bullets', jsonb_build_array(
      'West and south coast (Colombo, Galle, Mirissa): best from December to March.',
      'East coast: best from April to September.',
      'Hill country (Kandy, Nuwara Eliya, Ella): driest from January to April. Mornings are clear and clouds often roll in later in the day.',
      'Cultural Triangle (Sigiriya, Anuradhapura): driest from February to September, and very hot in April and May.'
    )
  ),
  jsonb_build_array(
    jsonb_build_object(
      'question', 'Can I travel in the rainy season?',
      'answer', 'Yes. Rain moves around the island with the two monsoons, so we plan your route towards the drier side of the country for the month you travel.'
    )
  ),
  10, true
),
(
  'entry-and-visas',
  'Entry and visas',
  'Check the entry rules before you book flights.',
  jsonb_build_object(
    'body', 'Most visitors need an Electronic Travel Authorisation (ETA) or a visa before arriving in Sri Lanka. Rules, fees and eligible countries change, so always confirm them on the official Sri Lankan immigration website before you travel.',
    'bullets', jsonb_build_array(
      'Your passport should usually be valid for at least six months from arrival.',
      'Keep your approval printed or saved on your phone.',
      'Carry proof of onward travel and your hotel details for the first night.'
    )
  ),
  jsonb_build_array(
    jsonb_build_object(
      'question', 'Do I need a visa for Sri Lanka?',
      'answer', 'Most travellers need an ETA or a visa. The rules and fees change, so check the official Sri Lankan immigration website before you book flights.'
    )
  ),
  20, true
),
(
  'money-and-tipping',
  'Money and tipping',
  'The local currency is the Sri Lankan rupee (LKR).',
  jsonb_build_object(
    'body', 'Cards work in cities and larger hotels, but cash is useful almost everywhere else.',
    'bullets', jsonb_build_array(
      'Carry some cash for villages, markets, tuk-tuks and entrance fees.',
      'ATMs are common in towns. Withdraw in a larger town before heading to rural areas.',
      'Many hotels and restaurants add a service charge. A small extra tip for your driver and guides is appreciated but never required.',
      'Prices on this website can be shown in LKR, USD, EUR or GBP with the currency switch.'
    )
  ),
  jsonb_build_array(
    jsonb_build_object(
      'question', 'Is tipping expected?',
      'answer', 'Tipping is appreciated but not required. Many restaurants and hotels add a service charge, and a small tip for your driver or guide is a kind way to say thank you.'
    )
  ),
  30, true
),
(
  'getting-around',
  'Getting around',
  'Your private driver takes care of the roads.',
  jsonb_build_object(
    'body', 'Distances look short on the map, but mountain and coastal roads are slow, and the island drives on the left.',
    'bullets', jsonb_build_array(
      'Allow three to four hours for most drives between the main sights.',
      'The hill country train between Kandy and Ella is a highlight. Ask us about tickets, which sell out early.',
      'Self-drive guests need a licence that is accepted in Sri Lanka. Ask our team what you need before you travel.'
    )
  ),
  '[]'::jsonb,
  40, true
),
(
  'health-and-safety',
  'Health and safety',
  'Simple habits keep a trip trouble-free.',
  jsonb_build_object(
    'body', 'Sri Lanka is welcoming and most trips are trouble-free. Use the same care you would anywhere you travel.',
    'bullets', jsonb_build_array(
      'Drink bottled or filtered water.',
      'Ask a travel clinic which vaccinations are recommended for you.',
      'Take out travel insurance that includes medical cover.',
      'Use sun protection and insect repellent.',
      'Emergency numbers: police 119 and ambulance 1990. Your driver will help you in an emergency.'
    )
  ),
  jsonb_build_array(
    jsonb_build_object(
      'question', 'Is Sri Lanka safe for tourists?',
      'answer', 'Most visitors have a safe, trouble-free trip. Use normal travel care, keep valuables out of sight and follow your driver''s advice. Check your own government''s travel advice before you go.'
    ),
    jsonb_build_object(
      'question', 'Can children join the trip?',
      'answer', 'Yes. Children are welcome and pay a reduced hotel rate in our price estimates. Tell us their ages in the tour builder or the contact form.'
    )
  ),
  50, true
),
(
  'what-to-pack',
  'What to pack',
  'Light clothes, plus one warm layer for the hills.',
  jsonb_build_object(
    'body', 'Pack for heat and humidity on the coast and cool evenings in the hill country.',
    'bullets', jsonb_build_array(
      'Light, breathable clothes and a warm layer for Nuwara Eliya evenings.',
      'Cover shoulders and knees at temples. You also remove shoes and hats there.',
      'Comfortable walking shoes for Sigiriya, Ella and Kandy.',
      'Sun hat, sunglasses, sunscreen and a reusable water bottle.',
      'A light rain jacket outside the dry season.',
      'A plug adapter: Sri Lanka uses 230 V and D, G and M type sockets.'
    )
  ),
  '[]'::jsonb,
  60, true
)
ON CONFLICT (slug) DO NOTHING;
