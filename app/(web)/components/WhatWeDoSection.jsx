import WorkShowcase from "./WorkShowcase";

const MAX_ITEMS = 4;

/* ---------- API te data na thakle eta dekhabe ---------- */
const FALLBACK_ITEMS = [
  { title: "Welfare Schemes", text: "Helping families access government benefits, pensions and support programs." },
  { title: "Water & Sanitation", text: "Clean drinking water, drainage and sanitation works for every ward." },
  { title: "Roads & Infrastructure", text: "Building and maintaining village roads, lighting and public spaces." },
  { title: "Education & Health", text: "Supporting schools, health camps and awareness drives in the community." },
];

const DEFAULT_TEXT = "View project progress and activity highlights.";

/* ---------- API ---------- */
async function getActivities() {
  const headers = {
    "x-api-key": process.env.API_KEY,
    "office-id": process.env.OFFICE,
  };

  try {
    const res = await fetch(`${process.env.BACKLINK}/public/activity`, {
      headers,
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      console.error(`[what-we-do] activity API failed: ${res.status}`);
      return [];
    }
    const json = await res.json();
    const d = json?.data;
    return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
  } catch (error) {
    console.error("[what-we-do] error:", error.message);
    return [];
  }
}

// API item -> card item (image ignore kora hoyeche)
const mapItem = (item) => ({
  title: item?.title || item?.name || item?.heading || "Untitled",
  text: item?.description || item?.desc || item?.details || item?.text || DEFAULT_TEXT,
});

/* ---------- COMPONENT ---------- */
export default async function WhatWeDoSection() {
  const data = await getActivities();

  const items = data.length
    ? data.slice(0, MAX_ITEMS).map(mapItem)
    : FALLBACK_ITEMS;

  return <WorkShowcase items={items} />;
}
