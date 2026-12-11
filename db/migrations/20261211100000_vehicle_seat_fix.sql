-- Up Migration
-- The first rate card seated a tuk tuk at 2 and a car at 3, so a family of 3 (tuk tuk) or 4 (car)
-- saw no vehicle at all. A standard Sri Lankan tuk tuk carries 3 passengers and a car carries 4.
-- Only rows still on the old seeded values are changed, so anything the client edited is kept.
UPDATE vehicles SET max_pax = 3 WHERE name = 'Tuk tuk' AND max_pax = 2;
UPDATE vehicles SET max_pax = 4 WHERE name = 'Car' AND max_pax = 3;

-- Down Migration
UPDATE vehicles SET max_pax = 2 WHERE name = 'Tuk tuk' AND max_pax = 3;
UPDATE vehicles SET max_pax = 3 WHERE name = 'Car' AND max_pax = 4;
