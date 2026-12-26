import AboutSlideshow from "../components/AboutSlideshow";
import StatsCardGrid from "../components/StatsCardGrid";

/* ---------- API helpers ---------- */
const getHeaders = () => ({
  "x-api-key": process.env.API_KEY,
  "office-id": process.env.OFFICE,
});

// Office data ekbar fetch, counter ar gallery duto-te use hobe
async function getOfficeData() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/officeData`, {
      headers: getHeaders(),
      next: { revalidate: 1000 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("[officeData] error:", error.message);
    return null;
  }
}

async function getCountData(office) {
  try {
    const isActive = office?.enabled_services?.includes("counter");
    if (!isActive) return [];

    const res = await fetch(`${process.env.BACKLINK}/public/counter`, {
      headers: getHeaders(),
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      console.error(`Failed to fetch counter data: ${res.statusText}`);
      return [];
    }

    const payload = await res.json();
    return Array.isArray(payload?.data?.counter) ? payload.data.counter : [];
  } catch (error) {
    console.error("Error:", error.message);
    return [];
  }
}

// Gallery: "gallery" service enabled thakle /public/gallery fetch
async function getGalleryData(office) {
  try {
    const isActive = office?.enabled_services?.includes("gallery");
    if (!isActive) return [];

    const res = await fetch(`${process.env.BACKLINK}/public/gallery`, {
      headers: getHeaders(),
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      console.error(`Failed to fetch gallery data: ${res.statusText}`);
      return [];
    }

    const json = await res.json();
    const d = json?.data;
    return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
  } catch (error) {
    console.error("Gallery Error:", error.message);
    return [];
  }
}

// About Us: { description, image, video }
async function getAboutData() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/about`, {
      headers: getHeaders(),
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    const d = json?.data;
    return d && !Array.isArray(d) ? d : Array.isArray(d) ? d[0] || null : null;
  } catch (error) {
    console.error("[about] error:", error.message);
    return null;
  }
}

// Founder: { accordions: [{ title, text }] } (Mission / Vision cards ekhan theke)
async function getFounderData() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/founder`, {
      headers: getHeaders(),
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

/* ---------- Helpers ---------- */
// Full URL hole direct, na hole BACKPUBLIC jure
const resolveSrc = (value) => {
  if (typeof value !== "string" || !value.trim()) return "";
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v;
  const back = process.env.NEXT_PUBLIC_BACKPUBLIC || "";
  return `${back}/${v.replace(/^public\//, "").replace(/^\/+/, "")}`;
};

const getGalleryImage = (item) =>
  resolveSrc(item?.image || item?.photo || item?.img || item?.url || "");

/* ============ ABOUT: fallback (API te data na thakle) ============ */
const aboutDefaults = {
  image: "/about.png",
  kicker: "About Us",
  title: "Working together for a stronger village",
  paragraphs: [
    "We are a community-driven office dedicated to serving the people of our village with transparency and care.",
    "From certificates to infrastructure, our team works every day to make public services simple and accessible.",
  ],
  facts: [
    { value: "25+", label: "Years of service" },
    { value: "1200+", label: "Families supported" },
    { value: "70+", label: "Projects completed" },
  ],
  cards: [
    {
      title: "Our Mission",
      text: "To deliver fast, fair and transparent services that improve everyday life for every resident.",
    },
    {
      title: "Our Vision",
      text: "A self-reliant, clean and prosperous village where every family has opportunity.",
    },
    {
      title: "Our Values",
      text: "Transparency, integrity, inclusion and service first.",
    },
  ],
};

// description ke paragraph e bhag kore (new line diye)
const splitParagraphs = (text) =>
  String(text || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

const formatFact = (item) => ({
  value: `${Number(item?.value ?? 0).toLocaleString("en-IN")}+`,
  label: item?.text || item?.label || "",
});

export default async function StatsCard({ afterStats = null }) {
  // Office data ekbar, tarpor baki shob parallel e
  const office = await getOfficeData();

  const [data, aboutApi, founderApi, galleryData] = await Promise.all([
    getCountData(office),
    getAboutData(),
    getFounderData(),
    getGalleryData(office),
  ]);

  const baseMetrics = Array.isArray(data) ? data.slice(0, 9) : [];

  /* ---------- Gallery chhobi (API theke) ---------- */
  const galleryImages = (Array.isArray(galleryData) ? galleryData : [])
    .map(getGalleryImage)
    .filter(Boolean);

  /* ---------- Protita stats card e gallery chhobi jure dewa ---------- */
  // Chhobi kom hole prothom theke abar repeat hobe
  const metrics = baseMetrics.map((m, i) => {
    if (!galleryImages.length) return m;
    const img = galleryImages[i % galleryImages.length];
    return { ...m, image: img, src: img, img };
  });

  /* ---------- About data (API + fallback) ---------- */
  const apiParagraphs = splitParagraphs(aboutApi?.description);

  const about = {
    image: aboutApi?.image || aboutDefaults.image,
    kicker: aboutDefaults.kicker,
    title: aboutDefaults.title,
    paragraphs: apiParagraphs.length ? apiParagraphs : aboutDefaults.paragraphs,
    // Counter API theke prothom 3 ta
    facts: baseMetrics.length
      ? baseMetrics.slice(0, 3).map(formatFact)
      : aboutDefaults.facts,
    // Founder API er accordion theke prothom 3 ta
    cards: founderApi?.accordions?.length
      ? founderApi.accordions
          .slice(0, 3)
          .map((a) => ({ title: a.title, text: a.text }))
      : aboutDefaults.cards,
  };

  return (
    <>
      {/* ================= STATS (chhobi gallery API theke) ================= */}
      <section className="vu-stories" aria-labelledby="stats-title">
        <div className="vu-stories__head">
          <h2 id="stats-title" className="vu-stories__title">
            Civic progress at a <span>glance</span>
          </h2>
          <p className="vu-stories__sub">
            Key public counters arranged in a cleaner dashboard format for quick
            review by residents and officials.
          </p>
        </div>

        <StatsCardGrid metrics={metrics} images={galleryImages} />

        <div className="vu-stories__actions">
          {/* Header er Services / Contact er sathe same section id */}
          <a
            href="/#services"
            className="vu-stories__btn vu-stories__btn--solid"
          >
            Our Services
          </a>
          <a
            href="/#contact"
            className="vu-stories__btn vu-stories__btn--outline"
          >
            Contact Us
          </a>
        </div>
      </section>

      {/* What we do (Home theke prop hishebe ashe) */}
      {afterStats}

      <AboutSlideshow about={about} />
    </>
  );
}