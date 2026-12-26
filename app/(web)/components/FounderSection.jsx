import FounderPresentation from "./FounderPresentation";

/* ---------- API data na thakle eta dekhabe ---------- */
const defaults = {
  titleStart: "Led by service:",
  titleHighlight: "Meet our founder",
  image: "/founder.png",
  imageAlt: "Founder portrait",
  quote:
    "Write the founder's message here. A few honest sentences about why this work matters and what it means for the village.",
  attribution: "Founder Name, Founder",
  paragraphs: [
    "Write a short introduction about the founder and how the work began.",
    "Write a second short paragraph about the community and the mission.",
  ],
  accordions: [
    { title: "Our vision", text: "Describe the vision for the village and its people." },
    { title: "Our journey", text: "Describe how the organisation started and grew." },
    { title: "Our promise", text: "Describe the commitment made to the community." },
    { title: "What's next", text: "Describe the plans and goals ahead." },
  ],
};

async function getFounder() {
  const headers = {
    "x-api-key": process.env.API_KEY,
    "office-id": process.env.OFFICE,
  };

  try {
    const res = await fetch(`${process.env.BACKLINK}/public/founder`, {
      headers,
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch (error) {
    console.error("[founder] error:", error.message);
    return null;
  }
}

export default async function FounderSection() {
  const api = await getFounder();

  const founder = api
    ? {
        ...defaults,
        image: api.image || defaults.image,
        imageAlt: api.name ? `${api.name} portrait` : defaults.imageAlt,
        quote: api.quote || defaults.quote,
        attribution: [api.name, api.designation].filter(Boolean).join(", "),
        paragraphs: api.paragraphs?.length ? api.paragraphs : [],
        accordions: api.accordions?.length ? api.accordions : [],
      }
    : defaults;

  return <FounderPresentation founder={founder} />;
}
