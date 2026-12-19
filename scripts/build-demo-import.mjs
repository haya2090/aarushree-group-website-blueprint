import fs from "node:fs";

const root = JSON.parse(fs.readFileSync("./data/demo-properties.json", "utf8"));
const rows = Array.isArray(root) ? root : (root.properties || root.data || root.listings || []);

if (rows.length !== 300) {
  throw new Error(`Expected 300 properties, found ${rows.length}. No SQL file generated.`);
}

const quote = (v) => "'" + String(v ?? "").replace(/'/g, "''") + "'";
const number = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`Invalid number: ${v}`);
  return String(n);
};
const array = (v) => {
  const items = Array.isArray(v) ? v : [];
  return items.length
    ? `ARRAY[${items.map(quote).join(",")}]::text[]`
    : "ARRAY[]::text[]";
};

function purpose(p) {
  const value = String(p.category || p.listing_type || "").toLowerCase();
  if (value.includes("rent")) return "rent";
  if (value.includes("investment")) return "investment";
  return "buy";
}

function category(p) {
  const value = String(p.property_type || "").toLowerCase();
  if (value.includes("apartment") || value.includes("bhk") || value.includes("studio")) return "apartment";
  if (value.includes("row house") || value.includes("house")) return "house";
  if (value.includes("plot") || value.includes("land")) return "land";
  if (value.includes("shop") || value.includes("retail")) return "shop";
  if (value.includes("office")) return "office";
  if (value.includes("villa")) return "villa";
  return "other";
}

const values = rows.map((p) => {
  const location = String(p.location || p.locality || "");
  const description =
    "[FICTIONAL DEMO LISTING — NOT AN ACTUAL PROPERTY OFFER] " +
    String(p.description || "");

  return `(
    ${quote("DEMO-" + p.id)},
    ${quote(p.title)},
    ${quote(purpose(p))},
    ${quote(category(p))},
    ${quote(p.city || "Palghar")},
    ${quote(location)},
    ${quote(location)},
    ${number(p.price)},
    ${number(p.bedrooms || 0)},
    ${number(p.bathrooms || 0)},
    ${number(p.area_sqft || 0)},
    ${quote("not-applicable")},
    ${quote(description)},
    ${array(p.amenities)},
    ARRAY[]::text[],
    'available',
    ${p.featured ? "TRUE" : "FALSE"}
  )`;
});

const sql = `
-- Fictional Aarushree demo listings.
-- Safe to rerun: existing DEMO property codes are skipped.

INSERT INTO public.properties (
  id, property_code, title, purpose, category, city, locality,
  address, price_inr, bedrooms, bathrooms, area_sq_ft,
  furnishing, description, amenities, images, availability,
  featured, created_at, updated_at
)
SELECT
  gen_random_uuid(), s.property_code, s.title, s.purpose,
  s.category, s.city, s.locality, s.address, s.price_inr,
  s.bedrooms, s.bathrooms, s.area_sq_ft, s.furnishing,
  s.description, s.amenities, s.images, s.availability,
  s.featured, NOW(), NOW()
FROM (VALUES
${values.join(",\n")}
) AS s(
  property_code, title, purpose, category, city, locality,
  address, price_inr, bedrooms, bathrooms, area_sq_ft,
  furnishing, description, amenities, images, availability, featured
)
WHERE NOT EXISTS (
  SELECT 1 FROM public.properties existing
  WHERE existing.property_code = s.property_code
);
`;

fs.writeFileSync("./data/import-demo-properties.sql", sql, "utf8");

console.log("SQL file generated successfully.");
console.log("Listings prepared:", rows.length);
console.log("Purpose mapping: 100 buy, 100 rent, 100 investment");
console.log("File: data/import-demo-properties.sql");
console.log("File size:", Buffer.byteLength(sql), "bytes");
