"use client";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import GoogleTranslate from "./GoogleTranslate";

/* Home page-er section id-gulo (page.js-er wrapper id-r sathe mil thakte hobe) */
const navLinks = [
  { label: "Home", id: "home" },
  { label: "Founder", id: "founder" },
  { label: "Notices", id: "notices" },
  { label: "Impact", id: "impact" },
  { label: "What We Do", id: "what-we-do" },
  { label: "Services", id: "services" },
];
const CONTACT_ID = "contact";
const SECTION_IDS = [...navLinks.map((l) => l.id), CONTACT_ID];

/* Fallback: office data te value na thakle */
const DEMO = {
  address: "Village Name, Post Office, District, West Bengal - 700000",
  phones: ["+91 98765 43210"],
  emails: ["info@example.com"],
};
const fallbackSocials = {
  facebook: "https://www.facebook.com/yourpage",
  youtube: "https://www.youtube.com/@yourchannel",
  instagram: "https://www.instagram.com/yourpage",
};

const toList = (...vals) => [
  ...new Set(
    vals
      .flatMap((v) =>
        Array.isArray(v) ? v : typeof v === "string" ? v.split(/[,;]/) : [],
      )
      .map((s) => String(s).trim())
      .filter(Boolean),
  ),
];

const Header = ({ data = {}, links = {}, bg = "" }) => {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";
  const [activeId, setActiveId] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  /* ---------- Dynamic contact ---------- */
  const name = data?.name || "TRUST WEBSITE";
  const logoSrc = data?.logo || bg;
  const address = data?.address || DEMO.address;

  const phones = toList(
    data?.phone,
    data?.mobile,
    data?.contact,
    data?.phone2,
  ).slice(0, 2);
  const phoneList = phones.length ? phones : DEMO.phones;

  const mails = toList(
    data?.emails,
    data?.email,
    data?.email1,
    data?.email2,
    data?.email3,
    data?.alternate_email,
  ).slice(0, 3);
  const mailList = mails.length ? mails : DEMO.emails;

  let waDigits = String(
    data?.whatsapp || data?.whatsapp_number || phoneList[0] || "",
  ).replace(/\D/g, "");
  if (waDigits.length === 10) waDigits = "91" + waDigits;
  const waLink = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello ${name}, I would like some information.`)}`
    : "";

  const resolveAssetSrc = (value) => {
    if (typeof value !== "string") return "";
    const cleaned = value.trim();
    if (!cleaned) return "";
    if (/^https?:\/\//i.test(cleaned)) return cleaned;
    return `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${cleaned.replace(/^public\//, "").replace(/^\/+/, "")}`;
  };

  const socials = [
    {
      key: "facebook",
      icon: "fab fa-facebook-f",
      href: links?.facebook || fallbackSocials.facebook,
    },
    {
      key: "youtube",
      icon: "fab fa-youtube",
      href: links?.youtube || fallbackSocials.youtube,
    },
    {
      key: "instagram",
      icon: "fab fa-instagram",
      href: links?.instagram || fallbackSocials.instagram,
    },
  ];

  /* ---------- Scroll state + progress line ---------- */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 24);
      setProgress(max > 0 ? Math.min(100, (y / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ---------- Scroll spy ---------- */
  useEffect(() => {
    if (!isHome) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveId(e.target.id);
        });
      },
      { rootMargin: "-35% 0px -60% 0px", threshold: 0 },
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [isHome]);

  /* close mobile menu on route change / Esc */
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (id) => isHome && activeId === id;
  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`header-root${scrolled ? " is-scrolled" : ""}${menuOpen ? " is-open" : ""}`}
    >
      <div className="header-inner">
        {/* ---------- INFO STRIP (collapses on scroll) ---------- */}
        <div className="hd-strip">
          <div className="hd-strip__in">
            <span className="hd-pill">
              <b /> {name}
            </span>
            <span className="hd-info hd-address" title={address}>
              <i className="fas fa-map-marker-alt"></i>
              {address}
            </span>
            <a href={`mailto:${mailList[0]}`} className="hd-info">
              <i className="far fa-envelope"></i>
              {mailList[0]}
            </a>
            {phoneList.map((p) => (
              <a
                key={p}
                href={`tel:${p.replace(/[^\d+]/g, "")}`}
                className="hd-info hd-phone"
              >
                <i className="fa fa-phone"></i>
                {p}
              </a>
            ))}
          </div>
        </div>

        {/* ---------- FLOATING GLASS BAR ---------- */}
        <div className="hd-bar">
          <Link href="/#home" className="hd-brand" onClick={closeMenu}>
            <span className="hd-brand__mark">
              <i className="hd-brand__ring" />
              <span className="hd-brand__logo">
                {logoSrc ? (
                  <img
                    src={resolveAssetSrc(logoSrc)}
                    alt=""
                    aria-hidden="true"
                  />
                ) : (
                  <span>GP</span>
                )}
              </span>
              <i className="hd-brand__beat" />
            </span>
            <span className="hd-brand__copy">
              <strong>{name}</strong>
              <small>With love, from our community</small>
            </span>
          </Link>

          <nav className="hd-nav" aria-label="Main navigation">
            {navLinks.map(({ label, id }) => (
              <Link
                key={id}
                href={`/#${id}`}
                className={`hd-link${isActive(id) ? " is-active" : ""}`}
              >
                <span>{label}</span>
              </Link>
            ))}

            <div className="hd-drop">
              <Link
                href={`/#${CONTACT_ID}`}
                className={`hd-link${isActive(CONTACT_ID) ? " is-active" : ""}`}
              >
                <span>
                  Contact <i className="fa fa-angle-down"></i>
                </span>
              </Link>
              <div className="hd-drop__menu">
                <div className="hd-drop__card">
                  {mailList.map((email) => (
                    <a
                      key={email}
                      href={`mailto:${email}`}
                      className="hd-drop__item"
                    >
                      <i className="far fa-envelope"></i>
                      {email}
                    </a>
                  ))}
                  {phoneList.map((p) => (
                    <a
                      key={p}
                      href={`tel:${p.replace(/[^\d+]/g, "")}`}
                      className="hd-drop__item"
                    >
                      <i className="fa fa-phone"></i>
                      {p}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </nav>

          <div className="hd-right">
            <div className="hd-translate">
              <GoogleTranslate />
            </div>

            <div className="hd-socials">
              {socials.map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={s.key}
                >
                  <i className={s.icon}></i>
                </a>
              ))}
            </div>

            {waLink && (
              <a
                href={waLink}
                className="hd-wa"
                target="_blank"
                rel="noreferrer noopener"
              >
                <i className="fab fa-whatsapp"></i>
                <span>Enquire</span>
              </a>
            )}

            <button
              type="button"
              className="hd-burger"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <i />
              <i />
              <i />
            </button>
          </div>

          <span className="hd-progress" style={{ width: `${progress}%` }} />
        </div>

        {/* ---------- MOBILE PANEL ---------- */}
        <div className="hd-panel" aria-hidden={!menuOpen}>
          <div className="hd-panel__in">
            {[...navLinks, { label: "Contact", id: CONTACT_ID }].map(
              ({ label, id }, i) => (
                <Link
                  key={id}
                  href={`/#${id}`}
                  onClick={closeMenu}
                  className={`hd-panel__link${isActive(id) ? " is-active" : ""}`}
                  style={{ "--i": i }}
                >
                  {label}
                  <em>→</em>
                </Link>
              ),
            )}
            <div className="hd-panel__foot">
              {socials.map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={s.key}
                >
                  <i className={s.icon}></i>
                </a>
              ))}
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hd-panel__wa"
                >
                  <i className="fab fa-whatsapp"></i> WhatsApp us
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* {waLink && (
        <a
          href={waLink}
          className="whatsapp-float"
          target="_blank"
          rel="noreferrer noopener"
          aria-label="Chat on WhatsApp"
        >
          <i className="fab fa-whatsapp"></i>
          <span>Chat on WhatsApp</span>
        </a>
      )} */}

            <style jsx>{`
        .header-root {
          --forest: #1f4d3f;
          --moss: #2f6b58;
          --sage: #8fb2a1;
          --mist: #e8f0ec;
          --ivory: #f8f9f6;
          --text: #2c3f38;
          --muted: #6b7f76;
          --line: rgba(31, 77, 63, 0.12);

          position: sticky;
          top: 0;
          z-index: 40;
          background: var(--ivory);
          font-family: "Inter", sans-serif;
          transition: background 0.4s ease;
        }
        .header-root.is-scrolled {
          background: linear-gradient(
            180deg,
            rgba(248, 249, 246, 0.94),
            rgba(248, 249, 246, 0)
          );
        }
        .header-inner {
          position: relative;
          width: min(1320px, calc(100% - 28px));
          margin: 0 auto;
          padding: 8px 0 6px;
        }

        /* ---------- INFO STRIP ---------- */
        .hd-strip {
          display: grid;
          grid-template-rows: 1fr;
          transition: grid-template-rows 0.45s ease, opacity 0.3s ease;
        }
        .is-scrolled .hd-strip {
          grid-template-rows: 0fr;
          opacity: 0;
        }
        .hd-strip__in {
          overflow: hidden;
          min-height: 0;
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px 20px;
          padding: 0 10px 8px;
        }
        .hd-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 4px 12px;
          border-radius: 999px;
          color: var(--forest);
          font-size: 0.6rem;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          background: var(--mist);
          border: 1px solid var(--line);
        }
        .hd-pill b {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--moss);
          animation: beat 2.4s ease-in-out infinite;
        }
        .hd-info {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: var(--muted);
          font-size: 0.72rem;
          font-weight: 500;
          text-decoration: none;
          white-space: nowrap;
          transition: color 0.2s;
        }
        .hd-info i {
          color: var(--sage);
        }
        a.hd-info:hover {
          color: var(--forest);
        }
        .hd-address {
          max-width: 300px;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* ---------- BAR ---------- */
        .hd-bar {
          position: relative;
          display: grid;
          grid-template-columns: auto minmax(0, 1fr) auto;
          align-items: center;
          gap: 14px;
          padding: 9px 14px 9px 12px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid var(--line);
          backdrop-filter: blur(16px) saturate(130%);
          -webkit-backdrop-filter: blur(16px) saturate(130%);
          box-shadow: 0 10px 34px rgba(31, 77, 63, 0.07);
          overflow: visible;
          transition: box-shadow 0.4s, background 0.4s;
        }
        .is-scrolled .hd-bar {
          background: rgba(255, 255, 255, 0.96);
          box-shadow: 0 14px 40px rgba(31, 77, 63, 0.11);
        }
        .hd-progress {
          position: absolute;
          left: 32px;
          bottom: -1px;
          height: 1.5px;
          max-width: calc(100% - 64px);
          border-radius: 2px;
          background: linear-gradient(90deg, var(--sage), var(--forest));
          transition: width 0.15s linear;
        }

        /* ---------- BRAND ---------- */
        .header-root :global(.hd-brand) {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: max-content;
          text-decoration: none;
        }
        .hd-brand__mark {
          position: relative;
          flex: 0 0 auto;
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
        }
        .hd-brand__ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--forest), var(--sage));
        }
        .hd-brand__logo {
          position: relative;
          width: 39px;
          height: 39px;
          border-radius: 50%;
          overflow: hidden;
          display: grid;
          place-items: center;
          background: #fff;
        }
        .hd-brand__logo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .hd-brand__logo span {
          color: var(--forest);
          font-weight: 700;
          font-size: 0.8rem;
          letter-spacing: 0.06em;
        }
        .hd-brand__beat {
          position: absolute;
          right: 0;
          bottom: 1px;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: var(--sage);
          border: 2px solid #fff;
          animation: beat 2.4s ease-in-out infinite;
        }
        .hd-brand__copy {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
          line-height: 1;
        }
        .hd-brand__copy strong {
          color: var(--forest);
          font-family: "Fraunces", "Playfair Display", Georgia, serif;
          font-size: 1.25rem;
          font-weight: 600;
          letter-spacing: 0;
          white-space: nowrap;
        }
        .hd-brand__copy small {
          color: var(--muted);
          font-size: 0.54rem;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          white-space: nowrap;
        }

        @keyframes beat {
          0%,
          100% {
            box-shadow: 0 0 0 0 rgba(143, 178, 161, 0.55);
          }
          50% {
            box-shadow: 0 0 0 7px rgba(143, 178, 161, 0);
          }
        }

        /* ---------- NAV ---------- */
        .hd-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0;
        }
        .header-root :global(.hd-link) {
          position: relative;
          display: inline-flex;
          align-items: center;
          padding: 8px 12px;
          border-radius: 999px;
          color: var(--muted);
          font-size: 0.68rem;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          text-decoration: none;
          white-space: nowrap;
          transition: color 0.25s, background 0.25s;
        }
        .header-root :global(.hd-link span) {
          position: relative;
        }
        .header-root :global(.hd-link span::after) {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -4px;
          height: 1px;
          background: var(--sage);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.3s ease;
        }
        .header-root :global(.hd-link:hover) {
          color: var(--forest);
        }
        .header-root :global(.hd-link:hover span::after) {
          transform: scaleX(1);
        }
        .header-root :global(.hd-link.is-active) {
          color: var(--forest);
          background: var(--mist);
        }
        .header-root :global(.hd-link.is-active span::after) {
          display: none;
        }

        /* ---------- CONTACT DROPDOWN ---------- */
        .hd-drop {
          position: relative;
        }
        .hd-drop__menu {
          position: absolute;
          top: 100%;
          left: 50%;
          min-width: 290px;
          padding-top: 14px;
          opacity: 0;
          visibility: hidden;
          transform: translate(-50%, 8px);
          transition: all 0.25s ease;
          z-index: 60;
        }
        .hd-drop:hover .hd-drop__menu,
        .hd-drop:focus-within .hd-drop__menu {
          opacity: 1;
          visibility: visible;
          transform: translate(-50%, 0);
        }
        .hd-drop__card {
          padding: 8px;
          border-radius: 22px;
          background: rgba(255, 255, 255, 0.98);
          border: 1px solid var(--line);
          box-shadow: 0 22px 50px rgba(31, 77, 63, 0.13);
        }
        .header-root :global(.hd-drop__item) {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 14px;
          border-radius: 14px;
          color: var(--text);
          font-size: 0.82rem;
          font-weight: 500;
          text-decoration: none;
          white-space: nowrap;
          transition: background 0.2s;
        }
        .header-root :global(.hd-drop__item i) {
          color: var(--moss);
          width: 16px;
          text-align: center;
        }
        .header-root :global(.hd-drop__item:hover) {
          background: var(--mist);
        }

        /* ---------- RIGHT ---------- */
        .hd-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .hd-translate {
          padding: 0 8px;
          border-radius: 999px;
          background: #fff;
          border: 1px solid var(--line);
          transition: border-color 0.25s;
        }
        .hd-translate:hover {
          border-color: var(--sage);
        }
        .hd-socials {
          display: flex;
          gap: 6px;
        }
        .hd-socials a {
          display: grid;
          place-items: center;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          color: var(--moss);
          font-size: 0.75rem;
          text-decoration: none;
          border: 1px solid var(--line);
          background: #fff;
          transition: all 0.25s;
        }
        .hd-socials a:hover {
          color: #fff;
          background: var(--forest);
          border-color: var(--forest);
        }
        .hd-wa {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 18px;
          border-radius: 999px;
          color: #fff;
          font-size: 0.68rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          text-decoration: none;
          background: var(--forest);
          box-shadow: 0 8px 20px rgba(31, 77, 63, 0.22);
          transition: background 0.25s, transform 0.25s;
        }
        .hd-wa i {
          font-size: 1rem;
        }
        .hd-wa:hover {
          background: var(--moss);
          transform: translateY(-1px);
        }

        /* ---------- BURGER ---------- */
        .hd-burger {
          display: none;
          position: relative;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1px solid var(--line);
          background: #fff;
          cursor: pointer;
        }
        .hd-burger i {
          position: absolute;
          left: 12px;
          right: 12px;
          height: 1.5px;
          border-radius: 2px;
          background: var(--forest);
          transition: transform 0.3s, opacity 0.2s, top 0.3s;
        }
        .hd-burger i:nth-child(1) {
          top: 14px;
        }
        .hd-burger i:nth-child(2) {
          top: 19px;
        }
        .hd-burger i:nth-child(3) {
          top: 24px;
        }
        .is-open .hd-burger i:nth-child(1) {
          top: 19px;
          transform: rotate(45deg);
        }
        .is-open .hd-burger i:nth-child(2) {
          opacity: 0;
        }
        .is-open .hd-burger i:nth-child(3) {
          top: 19px;
          transform: rotate(-45deg);
        }

        /* ---------- MOBILE PANEL ---------- */
        .hd-panel {
          display: none;
        }

        /* ---------- RESPONSIVE ---------- */
        @media (max-width: 1440px) {
          .hd-socials {
            display: none;
          }
        }
        @media (max-width: 1100px) {
          .hd-bar {
            grid-template-columns: minmax(0, 1fr) auto;
            border-radius: 30px;
          }
          .hd-nav {
            display: none;
          }
          .hd-burger {
            display: block;
          }
          .hd-panel {
            display: grid;
            grid-template-rows: 0fr;
            margin-top: 8px;
            transition: grid-template-rows 0.45s ease;
          }
          .is-open .hd-panel {
            grid-template-rows: 1fr;
          }
          .hd-panel__in {
            overflow: hidden;
            min-height: 0;
            border-radius: 26px;
            background: rgba(255, 255, 255, 0.98);
            border: 1px solid transparent;
            transition: border-color 0.3s;
          }
          .is-open .hd-panel__in {
            border-color: var(--line);
            padding: 10px;
            box-shadow: 0 18px 44px rgba(31, 77, 63, 0.12);
          }
          .header-root :global(.hd-panel__link) {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 14px 18px;
            border-radius: 16px;
            color: var(--text);
            font-family: "Fraunces", Georgia, serif;
            font-size: 1.1rem;
            font-weight: 500;
            text-decoration: none;
            opacity: 0;
            transform: translateY(10px);
            transition: background 0.2s, opacity 0.4s, transform 0.4s;
          }
          .is-open :global(.hd-panel__link) {
            opacity: 1;
            transform: none;
            transition-delay: calc(0.08s + var(--i) * 0.05s);
          }
          .header-root :global(.hd-panel__link em) {
            font-style: normal;
            color: var(--sage);
          }
          .header-root :global(.hd-panel__link:hover),
          .header-root :global(.hd-panel__link.is-active) {
            background: var(--mist);
            color: var(--forest);
          }
          .hd-panel__foot {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
            padding: 12px 8px 6px;
          }
          .hd-panel__foot a {
            display: grid;
            place-items: center;
            width: 38px;
            height: 38px;
            border-radius: 50%;
            color: var(--moss);
            text-decoration: none;
            border: 1px solid var(--line);
            background: #fff;
          }
          .hd-panel__foot a.hd-panel__wa {
            width: auto;
            padding: 0 16px;
            margin-left: auto;
            border-radius: 999px;
            display: inline-flex;
            gap: 8px;
            border: 0;
            color: #fff;
            font-size: 0.8rem;
            font-weight: 600;
            background: var(--forest);
          }
        }
        @media (max-width: 640px) {
          .hd-translate {
            display: none;
          }
          .hd-wa span {
            display: none;
          }
          .hd-wa {
            padding: 10px 12px;
          }
          .hd-brand__copy small {
            font-size: 0.48rem;
            letter-spacing: 0.1em;
          }
          .hd-brand__copy strong {
            font-size: 1.1rem;
            max-width: 150px;
          }
          .hd-strip__in {
            display: none;
          }
        }

        /* ---------- Floating WhatsApp ---------- */
        .whatsapp-float {
          position: fixed;
          right: 20px;
          bottom: 20px;
          z-index: 70;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 11px 18px;
          border-radius: 999px;
          background: var(--forest);
          color: #fff;
          font-size: 0.78rem;
          font-weight: 600;
          text-decoration: none;
          box-shadow: 0 10px 26px rgba(31, 77, 63, 0.3);
          transition: transform 0.2s, background 0.2s;
        }
        .whatsapp-float i {
          font-size: 1.4rem;
        }
        .whatsapp-float:hover {
          background: var(--moss);
          transform: translateY(-2px);
        }
        @media (max-width: 640px) {
          .whatsapp-float {
            padding: 14px;
          }
          .whatsapp-float span {
            display: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hd-brand__beat,
          .hd-pill b {
            animation: none;
          }
        }
      `}</style>
    </header>
  );
};

export default Header;