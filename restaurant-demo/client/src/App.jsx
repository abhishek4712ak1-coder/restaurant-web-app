import { useState, useEffect } from "react";
import {
  ArrowUpRight,
  ChefHat,
  Clock,
  MapPin,
  Menu,
  Phone,
  Star,
  UtensilsCrossed,
  X,
  Sun,
  Moon,
} from "lucide-react";
import {
  createReservation,
  sendContactMessage,
} from "./services/api.js";

const dishes = [
  {
    name: "Wild Mushroom Risotto",
    price: "₹549",
    tag: "Chef's favourite",
    image:
      "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=85",
    description:
      "Creamy arborio rice, seasonal mushrooms, parmesan, and fresh herbs.",
  },
  {
    name: "Garden Harvest Salad",
    price: "₹349",
    tag: "Fresh & light",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85",
    description:
      "Garden greens, roasted vegetables, toasted seeds, and citrus dressing.",
  },
  {
    name: "Signature Grilled Steak",
    price: "₹899",
    tag: "House signature",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85",
    description:
      "Flame-grilled steak with seasonal vegetables and our signature sauce.",
  },
  {
    name: "Truffle Cream Pasta",
    price: "₹499",
    tag: "Guest favourite",
    image:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85",
    description:
      "Fresh pasta tossed in a silky cream sauce with herbs and truffle aroma.",
  },
  {
    name: "Wood-Fired Artisan Pizza",
    price: "₹449",
    tag: "Wood-fired",
    image:
      "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85",
    description:
      "Hand-stretched dough, slow-cooked tomato sauce, basil, and mozzarella.",
  },
  {
    name: "Chocolate Lava Delight",
    price: "₹299",
    tag: "Sweet ending",
    image:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85",
    description:
      "Warm chocolate cake with a molten centre and a scoop of vanilla ice cream.",
  },
];

const galleryImages = [
  {
    src: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1100&q=85",
    alt: "Elegant restaurant dining room",
  },
  {
    src: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=85",
    alt: "Warm restaurant interior",
  },
  {
    src: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=85",
    alt: "Beautifully presented restaurant table",
  },
  {
    src: "https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=900&q=85",
    alt: "Freshly prepared gourmet food",
  },
  {
    src: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=900&q=85",
    alt: "Restaurant dining atmosphere",
  },
];

const navigation = [
  { label: "Home", href: "#home" },
  { label: "Our Story", href: "#story" },
  { label: "Menu", href: "#menu" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "#contact" },
];

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/* ───────────────────── Global Styles ───────────────────── */
const GlobalStyles = ({ theme }) => (
  <style>{`
    :root {
      --font-main: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --radius: 16px;
      --radius-sm: 10px;
      --transition: 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      --shadow: 0 10px 40px -12px rgba(0,0,0,0.18);
      --shadow-hover: 0 20px 50px -15px rgba(0,0,0,0.25);
    }

    /* LIGHT THEME */
    [data-theme="light"] {
      --bg: #faf8f5;
      --bg-alt: #ffffff;
      --bg-card: #ffffff;
      --bg-soft: #f3efe9;
      --text: #1a1612;
      --text-muted: #6b5e52;
      --text-light: #9a8b7a;
      --accent: #c45c26;
      --accent-hover: #a84a1c;
      --accent-soft: rgba(196, 92, 38, 0.12);
      --border: #e8e0d5;
      --border-strong: #d4c9b8;
      --hero-overlay: linear-gradient(135deg, rgba(26,22,18,0.55) 0%, rgba(26,22,18,0.25) 100%);
      --header-bg: rgba(250, 248, 245, 0.92);
      --modal-bg: #ffffff;
      --input-bg: #faf8f5;
      --success: #2d6a4f;
      --error: #9b2226;
      --quote-bg: #1a1612;
      --quote-text: #faf8f5;
    }

    /* DARK THEME */
    [data-theme="dark"] {
      --bg: #0f0d0b;
      --bg-alt: #1a1612;
      --bg-card: #1f1b17;
      --bg-soft: #2a241e;
      --text: #f5f0e8;
      --text-muted: #c4b5a5;
      --text-light: #8a7a6a;
      --accent: #e07a3d;
      --accent-hover: #f08a4d;
      --accent-soft: rgba(224, 122, 61, 0.18);
      --border: #2f2922;
      --border-strong: #3d352c;
      --hero-overlay: linear-gradient(135deg, rgba(15,13,11,0.75) 0%, rgba(15,13,11,0.4) 100%);
      --header-bg: rgba(15, 13, 11, 0.92);
      --modal-bg: #1f1b17;
      --input-bg: #151210;
      --success: #52b788;
      --error: #f07178;
      --quote-bg: #1a1612;
      --quote-text: #f5f0e8;
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      font-family: var(--font-main);
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      transition: background 0.3s ease, color 0.3s ease;
    }

    img {
      max-width: 100%;
      display: block;
      object-fit: cover;
    }

    a {
      color: inherit;
      text-decoration: none;
    }

    button {
      font-family: inherit;
      cursor: pointer;
      border: none;
      background: none;
    }

    input, select, textarea {
      font-family: inherit;
      font-size: 1rem;
    }

    /* ───── Layout ───── */
    .container {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      padding: 0 1.25rem;
    }

    .section {
      padding: 5rem 0;
    }

    .section-heading {
      font-size: clamp(2rem, 4vw, 2.75rem);
      font-weight: 700;
      line-height: 1.15;
      letter-spacing: -0.02em;
      margin-bottom: 1rem;
    }

    .section-heading span {
      color: var(--accent);
    }

    .section-copy {
      color: var(--text-muted);
      font-size: 1.05rem;
      max-width: 540px;
      line-height: 1.7;
    }

    .eyebrow {
      display: inline-block;
      font-size: 0.8rem;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 0.75rem;
    }

    .center {
      text-align: center;
      margin-bottom: 3rem;
    }

    .center .section-copy {
      margin: 0 auto;
    }

    .mt-20 {
      margin-top: 1.5rem;
    }

    /* ───── Buttons ───── */
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: var(--accent);
      color: #fff;
      padding: 0.85rem 1.5rem;
      border-radius: 999px;
      font-weight: 600;
      font-size: 0.95rem;
      transition: all var(--transition);
      white-space: nowrap;
    }

    .btn:hover {
      background: var(--accent-hover);
      transform: translateY(-2px);
      box-shadow: 0 8px 25px -8px var(--accent);
    }

    .btn:disabled {
      opacity: 0.65;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }

    .btn-outline {
      background: transparent;
      color: var(--text);
      border: 1.5px solid var(--border-strong);
    }

    .btn-outline:hover {
      background: var(--bg-soft);
      border-color: var(--accent);
      color: var(--accent);
      box-shadow: none;
    }

    .btn-small {
      padding: 0.6rem 1.15rem;
      font-size: 0.875rem;
    }

    .w-full {
      width: 100%;
      justify-content: center;
    }

    .text-link {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-weight: 600;
      color: var(--accent);
      transition: gap var(--transition);
    }

    .text-link:hover {
      gap: 0.55rem;
    }

    /* ───── Header ───── */
    .header {
      position: sticky;
      top: 0;
      z-index: 100;
      background: var(--header-bg);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border);
      transition: background 0.3s ease;
    }

    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 72px;
      gap: 1rem;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      flex-shrink: 0;
    }

    .brand-mark {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: var(--accent-soft);
      color: var(--accent);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .brand-name {
      display: flex;
      flex-direction: column;
      font-weight: 700;
      font-size: 1.15rem;
      letter-spacing: -0.01em;
      line-height: 1.15;
    }

    .brand-name small {
      font-weight: 500;
      font-size: 0.7rem;
      color: var(--text-light);
      letter-spacing: 0.04em;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 1.75rem;
    }

    .nav-links a {
      font-size: 0.925rem;
      font-weight: 500;
      color: var(--text-muted);
      transition: color var(--transition);
      position: relative;
    }

    .nav-links a:hover {
      color: var(--accent);
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .theme-toggle {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-soft);
      color: var(--text);
      transition: all var(--transition);
    }

    .theme-toggle:hover {
      background: var(--accent-soft);
      color: var(--accent);
    }

    .menu-toggle {
      display: none;
      width: 42px;
      height: 42px;
      border-radius: 10px;
      align-items: center;
      justify-content: center;
      color: var(--text);
      background: var(--bg-soft);
    }

    /* ───── Hero ───── */
    .hero {
      position: relative;
      min-height: 88vh;
      display: flex;
      align-items: center;
      background:
        var(--hero-overlay),
        url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1800&q=85') center/cover no-repeat;
      color: #fff;
      padding: 6rem 0 4rem;
    }

    .hero-content {
      max-width: 640px;
    }

    .hero-kicker {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.85rem;
      font-weight: 500;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 1.5rem;
      opacity: 0.9;
    }

    .hero-kicker span {
      width: 36px;
      height: 2px;
      background: var(--accent);
    }

    .hero h1 {
      font-size: clamp(2.6rem, 6vw, 4.2rem);
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -0.03em;
      margin-bottom: 1.25rem;
    }

    .hero h1 span {
      color: var(--accent);
    }

    .hero p {
      font-size: 1.15rem;
      opacity: 0.9;
      max-width: 480px;
      margin-bottom: 2rem;
      line-height: 1.7;
    }

    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 2.5rem;
    }

    .hero-actions .btn-outline {
      color: #fff;
      border-color: rgba(255,255,255,0.4);
    }

    .hero-actions .btn-outline:hover {
      background: rgba(255,255,255,0.12);
      border-color: #fff;
      color: #fff;
    }

    .hero-bottom {
      display: flex;
      flex-wrap: wrap;
      gap: 1.5rem;
      font-size: 0.875rem;
      opacity: 0.85;
    }

    .hero-bottom span {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    /* ───── Info Strip ───── */
    .info-strip {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1px;
      background: var(--border);
      border-bottom: 1px solid var(--border);
    }

    .info-item {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      padding: 1.75rem 1.5rem;
      background: var(--bg-alt);
    }

    .info-item svg {
      color: var(--accent);
      flex-shrink: 0;
      margin-top: 2px;
    }

    .info-item h3 {
      font-size: 0.95rem;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }

    .info-item p {
      font-size: 0.875rem;
      color: var(--text-muted);
    }

    /* ───── Story ───── */
    .story-grid {
      display: grid;
      grid-template-columns: 1.05fr 1fr;
      gap: 4rem;
      align-items: center;
    }

    .story-images {
      position: relative;
    }

    .story-image-main {
      width: 100%;
      height: 420px;
      border-radius: var(--radius);
      object-fit: cover;
    }

    .story-image-small {
      position: absolute;
      bottom: -30px;
      right: -30px;
      width: 200px;
      height: 200px;
      border-radius: var(--radius);
      border: 6px solid var(--bg);
      object-fit: cover;
      box-shadow: var(--shadow);
    }

    .story-badge {
      position: absolute;
      top: 24px;
      left: 24px;
      background: var(--accent);
      color: #fff;
      padding: 0.85rem 1.1rem;
      border-radius: 14px;
      text-align: center;
      box-shadow: var(--shadow);
    }

    .story-badge strong {
      display: block;
      font-size: 1.4rem;
      line-height: 1;
    }

    .story-badge span {
      font-size: 0.75rem;
      opacity: 0.9;
    }

    .story-copy .section-copy {
      margin-bottom: 1.25rem;
    }

    .signature {
      font-family: Georgia, serif;
      font-style: italic;
      font-size: 1.35rem;
      color: var(--accent);
      margin: 1.5rem 0 1.25rem;
    }

    /* ───── Menu ───── */
    .menu-section {
      background: var(--bg-alt);
    }

    .section-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 2rem;
      margin-bottom: 3rem;
      flex-wrap: wrap;
    }

    .dish-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.75rem;
    }

    .dish-card {
      background: var(--bg-card);
      border-radius: var(--radius);
      overflow: hidden;
      border: 1px solid var(--border);
      transition: all var(--transition);
    }

    .dish-card:hover {
      transform: translateY(-6px);
      box-shadow: var(--shadow-hover);
      border-color: transparent;
    }

    .dish-image-wrap {
      position: relative;
      height: 200px;
      overflow: hidden;
    }

    .dish-image-wrap img {
      width: 100%;
      height: 100%;
      transition: transform 0.4s ease;
    }

    .dish-card:hover .dish-image-wrap img {
      transform: scale(1.06);
    }

    .dish-tag {
      position: absolute;
      top: 12px;
      left: 12px;
      background: rgba(0,0,0,0.7);
      color: #fff;
      font-size: 0.7rem;
      font-weight: 600;
      padding: 0.3rem 0.7rem;
      border-radius: 999px;
      backdrop-filter: blur(4px);
    }

    .dish-content {
      padding: 1.25rem 1.35rem 1.5rem;
    }

    .dish-title-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.75rem;
      margin-bottom: 0.5rem;
    }

    .dish-title-row h3 {
      font-size: 1.05rem;
      font-weight: 600;
    }

    .dish-price {
      font-weight: 700;
      color: var(--accent);
      white-space: nowrap;
    }

    .dish-content p {
      font-size: 0.875rem;
      color: var(--text-muted);
      margin-bottom: 0.85rem;
      line-height: 1.55;
    }

    .dish-rating {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.75rem;
      color: var(--text-light);
    }

    .dish-rating svg {
      color: var(--accent);
    }

    /* ───── Quote ───── */
    .quote-section {
      background: var(--quote-bg);
      color: var(--quote-text);
      padding: 5rem 1.25rem;
      text-align: center;
    }

    .quote-inner {
      max-width: 700px;
      margin: 0 auto;
    }

    .quote-mark {
      font-size: 5rem;
      line-height: 0.6;
      color: var(--accent);
      font-family: Georgia, serif;
      margin-bottom: 1rem;
    }

    .quote-section blockquote {
      font-size: clamp(1.35rem, 3vw, 1.85rem);
      font-weight: 500;
      line-height: 1.45;
      margin-bottom: 1.5rem;
    }

    .quote-section p {
      font-size: 0.9rem;
      opacity: 0.7;
      letter-spacing: 0.04em;
    }

    /* ───── Gallery ───── */
    .gallery-grid {
      display: grid;
      grid-template-columns: 1.4fr 1fr 1fr;
      grid-template-rows: 240px 240px;
      gap: 1rem;
    }

    .gallery-item {
      border-radius: var(--radius-sm);
      overflow: hidden;
      position: relative;
    }

    .gallery-item:first-child {
      grid-row: 1 / 3;
    }

    .gallery-item img {
      width: 100%;
      height: 100%;
      transition: transform 0.5s ease;
    }

    .gallery-item:hover img {
      transform: scale(1.05);
    }

    /* ───── Reservation Banner ───── */
    .reservation-banner {
      background: var(--bg-soft);
      border-radius: var(--radius);
      padding: 3rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 2rem;
      border: 1px solid var(--border);
    }

    .reservation-banner h2 {
      font-size: clamp(1.6rem, 3vw, 2.1rem);
      font-weight: 700;
      margin-bottom: 0.75rem;
      letter-spacing: -0.02em;
    }

    .reservation-banner h2 em {
      font-style: normal;
      color: var(--accent);
    }

    .reservation-banner p {
      color: var(--text-muted);
      max-width: 420px;
    }

    /* ───── Contact ───── */
    .contact-section {
      background: var(--bg-alt);
    }

    .contact-grid {
      display: grid;
      grid-template-columns: 1fr 1.1fr;
      gap: 4rem;
      align-items: start;
    }

    .contact-details {
      margin-top: 2.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .contact-detail {
      display: flex;
      gap: 1rem;
    }

    .contact-detail-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--accent-soft);
      color: var(--accent);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .contact-detail h3 {
      font-size: 0.95rem;
      font-weight: 600;
      margin-bottom: 0.2rem;
    }

    .contact-detail p {
      font-size: 0.875rem;
      color: var(--text-muted);
    }

    .contact-form {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 2rem;
      box-shadow: var(--shadow);
    }

    .contact-form h3 {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .form-field {
      margin-bottom: 1.1rem;
    }

    .form-field label {
      display: block;
      font-size: 0.85rem;
      font-weight: 500;
      margin-bottom: 0.4rem;
      color: var(--text-muted);
    }

    .form-field input,
    .form-field select,
    .form-field textarea {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 1.5px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--input-bg);
      color: var(--text);
      transition: border-color var(--transition);
      outline: none;
    }

    .form-field input:focus,
    .form-field select:focus,
    .form-field textarea:focus {
      border-color: var(--accent);
    }

    .form-field textarea {
      min-height: 120px;
      resize: vertical;
    }

    .form-message {
      padding: 0.85rem 1rem;
      border-radius: var(--radius-sm);
      font-size: 0.9rem;
      margin-bottom: 1rem;
      background: var(--accent-soft);
      color: var(--accent);
    }

    /* ───── Footer ───── */
    .footer {
      background: var(--bg-alt);
      border-top: 1px solid var(--border);
      padding: 4rem 0 2rem;
    }

    .footer-main {
      display: grid;
      grid-template-columns: 1.6fr 1fr 1fr 1fr;
      gap: 2.5rem;
      margin-bottom: 3rem;
    }

    .footer-about p {
      color: var(--text-muted);
      font-size: 0.9rem;
      margin-top: 1rem;
      max-width: 280px;
      line-height: 1.65;
    }

    .footer-column h3 {
      font-size: 0.85rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 1rem;
      color: var(--text-light);
    }

    .footer-column a,
    .footer-column p {
      display: block;
      font-size: 0.9rem;
      color: var(--text-muted);
      margin-bottom: 0.55rem;
      transition: color var(--transition);
    }

    .footer-column a:hover {
      color: var(--accent);
    }

    .footer-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 1.75rem;
      border-top: 1px solid var(--border);
      font-size: 0.85rem;
      color: var(--text-light);
      flex-wrap: wrap;
      gap: 1rem;
    }

    .footer-socials {
      display: flex;
      gap: 1.5rem;
    }

    .footer-socials a:hover {
      color: var(--accent);
    }

    /* ───── Modal ───── */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.65);
      backdrop-filter: blur(6px);
      z-index: 200;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.25rem;
      animation: fadeIn 0.2s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .modal {
      background: var(--modal-bg);
      border-radius: var(--radius);
      width: 100%;
      max-width: 520px;
      max-height: 90vh;
      overflow-y: auto;
      padding: 2rem;
      position: relative;
      box-shadow: 0 25px 60px -15px rgba(0,0,0,0.4);
      animation: slideUp 0.3s ease;
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .modal-close {
      position: absolute;
      top: 1.1rem;
      right: 1.1rem;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-soft);
      color: var(--text);
      transition: all var(--transition);
    }

    .modal-close:hover {
      background: var(--accent-soft);
      color: var(--accent);
    }

    .modal h2 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    .modal > p {
      color: var(--text-muted);
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
    }

    .modal-notice {
      font-size: 0.8rem;
      color: var(--text-light);
      text-align: center;
      margin-top: 1rem;
    }

    /* ───── Responsive ───── */
    @media (max-width: 1024px) {
      .dish-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .story-grid {
        gap: 2.5rem;
      }
      .gallery-grid {
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 220px 220px 220px;
      }
      .gallery-item:first-child {
        grid-row: 1 / 2;
        grid-column: 1 / 3;
      }
      .footer-main {
        grid-template-columns: 1fr 1fr;
      }
    }

    @media (max-width: 768px) {
      .nav-links {
        position: fixed;
        top: 72px;
        left: 0;
        right: 0;
        background: var(--header-bg);
        backdrop-filter: blur(14px);
        flex-direction: column;
        padding: 1.5rem;
        gap: 1.25rem;
        border-bottom: 1px solid var(--border);
        transform: translateY(-120%);
        opacity: 0;
        pointer-events: none;
        transition: all 0.3s ease;
        z-index: 99;
      }

      .nav-links.open {
        transform: translateY(0);
        opacity: 1;
        pointer-events: auto;
      }

      .menu-toggle {
        display: flex;
      }

      .nav-actions .btn-small {
        display: none;
      }

      .info-strip {
        grid-template-columns: 1fr;
      }

      .story-grid {
        grid-template-columns: 1fr;
      }

      .story-image-small {
        width: 140px;
        height: 140px;
        right: 16px;
        bottom: -20px;
      }

      .dish-grid {
        grid-template-columns: 1fr;
      }

      .gallery-grid {
        grid-template-columns: 1fr;
        grid-template-rows: repeat(5, 200px);
      }

      .gallery-item:first-child {
        grid-column: 1;
        grid-row: auto;
      }

      .reservation-banner {
        flex-direction: column;
        text-align: center;
        padding: 2.25rem 1.5rem;
      }

      .reservation-banner p {
        margin: 0 auto 1.5rem;
      }

      .contact-grid {
        grid-template-columns: 1fr;
        gap: 2.5rem;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .footer-main {
        grid-template-columns: 1fr;
        gap: 2rem;
      }

      .section {
        padding: 3.5rem 0;
      }

      .hero {
        min-height: auto;
        padding: 5rem 0 3.5rem;
      }
    }

    @media (max-width: 480px) {
      .hero-actions {
        flex-direction: column;
      }

      .hero-actions .btn,
      .hero-actions .btn-outline {
        width: 100%;
        justify-content: center;
      }

      .contact-form {
        padding: 1.5rem;
      }

      .modal {
        padding: 1.5rem;
      }
    }
  `}</style>
);

/* ───────────────────── Components ───────────────────── */

function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Ember and Olive home">
      <span className="brand-mark">
        <UtensilsCrossed size={21} strokeWidth={1.5} />
      </span>
      <span className="brand-name">
        Ember & Olive
        <small>Dining reimagined</small>
      </span>
    </a>
  );
}

function Header({ onReserve, theme, toggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleReserve() {
    closeMenu();
    onReserve();
  }

  return (
    <header className="header">
      <div className="container navbar">
        <Brand />

        <nav
          className={`nav-links ${menuOpen ? "open" : ""}`}
          aria-label="Main navigation"
        >
          {navigation.map((item) => (
            <a key={item.href} href={item.href} onClick={closeMenu}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button className="btn btn-small" onClick={handleReserve}>
            Reserve a Table <ArrowUpRight size={15} />
          </button>

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero({ onReserve }) {
  return (
    <section className="hero" id="home">
      <div className="container">
        <div className="hero-content">
          <div className="hero-kicker">
            <span />
            A little extraordinary, every day
          </div>

          <h1>
            Good food.
            <br />
            Great company.
            <br />
            <span>Beautiful moments.</span>
          </h1>

          <p>
            Discover thoughtfully crafted flavours, a welcoming atmosphere,
            and dining experiences designed to bring people closer together.
          </p>

          <div className="hero-actions">
            <button className="btn" onClick={onReserve}>
              Reserve Your Experience <ArrowUpRight size={17} />
            </button>
            <a className="btn btn-outline" href="#menu">
              Explore Our Menu
            </a>
          </div>

          <div className="hero-bottom">
            <span>
              <Star size={15} /> Thoughtfully crafted cuisine
            </span>
            <span>
              <ChefHat size={17} /> Made with passion
            </span>
            <span>
              <UtensilsCrossed size={15} /> An experience to savour
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function InfoStrip() {
  return (
    <section className="info-strip" aria-label="Restaurant highlights">
      <div className="info-item">
        <Clock size={25} />
        <div>
          <h3>Opening Hours</h3>
          <p>Daily · 12 PM – 11 PM (sample)</p>
        </div>
      </div>
      <div className="info-item">
        <MapPin size={25} />
        <div>
          <h3>Find Our Table</h3>
          <p>Restaurant address to be updated</p>
        </div>
      </div>
      <div className="info-item">
        <ChefHat size={26} />
        <div>
          <h3>Made With Passion</h3>
          <p>Fresh flavours, memorable moments</p>
        </div>
      </div>
    </section>
  );
}

function Story() {
  return (
    <section className="section" id="story">
      <div className="container story-grid">
        <div className="story-images">
          <img
            className="story-image-main"
            src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=85"
            alt="Carefully prepared food at Ember and Olive"
            loading="lazy"
          />
          <img
            className="story-image-small"
            src="https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=700&q=85"
            alt="Fresh ingredients ready to be served"
            loading="lazy"
          />
          <div className="story-badge">
            <strong>100%</strong>
            <span>Made with care</span>
          </div>
        </div>

        <div className="story-copy">
          <span className="eyebrow">Our story</span>
          <h2 className="section-heading">
            More than a meal.
            <br />
            <span>A feeling.</span>
          </h2>
          <p className="section-copy">
            At Ember & Olive, we believe the best memories are often made
            around a table. Our concept brings together expressive flavours,
            thoughtful presentation, and the simple joy of sharing a meal.
          </p>
          <p className="section-copy">
            From a relaxed lunch to a special evening, every detail is
            imagined to make your time with us feel warm, personal, and
            unforgettable.
          </p>
          <div className="signature">Made with heart.</div>
          <a className="text-link" href="#contact">
            Get to know us <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}

function MenuSection() {
  return (
    <section className="section menu-section" id="menu">
      <div className="container">
        <div className="section-top">
          <div>
            <span className="eyebrow">From our kitchen</span>
            <h2 className="section-heading">
              Crafted to <span>delight.</span>
            </h2>
            <p className="section-copy">
              A sample menu inspired by fresh ingredients, comforting
              classics, and creative flavours.
            </p>
          </div>
          <a className="text-link" href="#contact">
            Ask about our menu <ArrowUpRight size={16} />
          </a>
        </div>

        <div className="dish-grid">
          {dishes.map((dish) => (
            <article className="dish-card" key={dish.name}>
              <div className="dish-image-wrap">
                <img src={dish.image} alt={dish.name} loading="lazy" />
                <span className="dish-tag">{dish.tag}</span>
              </div>
              <div className="dish-content">
                <div className="dish-title-row">
                  <h3>{dish.name}</h3>
                  <span className="dish-price">{dish.price}</span>
                </div>
                <p>{dish.description}</p>
                <div className="dish-rating">
                  <Star size={13} />
                  Sample menu item
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="section-copy mt-20">
          Menu items and prices are illustrative demo content and must be
          verified before this website is used for a real restaurant.
        </p>
      </div>
    </section>
  );
}

function QuoteSection() {
  return (
    <section className="quote-section">
      <div className="quote-inner">
        <div className="quote-mark">“</div>
        <blockquote>
          The best conversations begin with a seat at the table and something
          wonderful to share.
        </blockquote>
        <p>The Ember & Olive philosophy</p>
      </div>
    </section>
  );
}

function Gallery() {
  return (
    <section className="section" id="gallery">
      <div className="container">
        <div className="center">
          <span className="eyebrow">A glimpse inside</span>
          <h2 className="section-heading">
            Moments worth <span>savouring.</span>
          </h2>
          <p className="section-copy">
            Explore the atmosphere, the details, and the dining inspiration
            behind our restaurant concept.
          </p>
        </div>

        <div className="gallery-grid">
          {galleryImages.map((image) => (
            <div className="gallery-item" key={image.src}>
              <img src={image.src} alt={image.alt} loading="lazy" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReservationBanner({ onReserve }) {
  return (
    <section className="section">
      <div className="container">
        <div className="reservation-banner">
          <div>
            <span className="eyebrow">Your table awaits</span>
            <h2>
              Make time for something <em>beautiful.</em>
            </h2>
            <p>
              Planning a dinner, a celebration, or a quiet evening out?
              Send us a reservation request and let us know what you have
              in mind.
            </p>
          </div>
          <button className="btn" onClick={onReserve}>
            Request a Reservation <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (feedback) setFeedback(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const result = await sendContactMessage(form);
      setFeedback({
        type: "success",
        message: result.message || "Your message has been submitted.",
      });
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message || "Unable to send your message.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="section contact-section" id="contact">
      <div className="container contact-grid">
        <div>
          <span className="eyebrow">Let's connect</span>
          <h2 className="section-heading">
            We'd love to
            <br />
            <span>hear from you.</span>
          </h2>
          <p className="section-copy">
            Have a question, a special request, or an idea for your next
            visit? Send us a message through the form.
          </p>

          <div className="contact-details">
            <div className="contact-detail">
              <div className="contact-detail-icon">
                <MapPin size={20} />
              </div>
              <div>
                <h3>Visit Us</h3>
                <p>Restaurant address to be added</p>
                <p>Update this with the real location before launch.</p>
              </div>
            </div>
            <div className="contact-detail">
              <div className="contact-detail-icon">
                <Clock size={20} />
              </div>
              <div>
                <h3>Opening Hours</h3>
                <p>Daily · 12 PM – 11 PM (sample)</p>
              </div>
            </div>
            <div className="contact-detail">
              <div className="contact-detail-icon">
                <Phone size={20} />
              </div>
              <div>
                <h3>Get in Touch</h3>
                <p>Use the contact form to reach the restaurant.</p>
                <p>No real restaurant phone number has been configured.</p>
              </div>
            </div>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <h3>Send us a message</h3>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="contact-name">Your name *</label>
              <input
                id="contact-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your name"
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="contact-email">Email address *</label>
              <input
                id="contact-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="contact-phone">Phone number</label>
              <input
                id="contact-phone"
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Optional"
                autoComplete="tel"
              />
            </div>
            <div className="form-field">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                placeholder="How can we help?"
                maxLength={150}
              />
            </div>
          </div>
          <div className="form-field">
            <label htmlFor="contact-message">Your message *</label>
            <textarea
              id="contact-message"
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Write your message here..."
              maxLength={3000}
              required
            />
          </div>
          {feedback && (
            <div className="form-message" role="status" aria-live="polite">
              {feedback.message}
            </div>
          )}
          <button className="btn w-full" type="submit" disabled={loading}>
            {loading ? "Sending message..." : "Send Message"}
            {!loading && <ArrowUpRight size={16} />}
          </button>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-about">
            <Brand />
            <p>
              Thoughtfully imagined dining, expressive flavours, and
              meaningful moments around the table. A premium restaurant
              website concept by Weblytics Studio.
            </p>
          </div>
          <div className="footer-column">
            <h3>Explore</h3>
            <a href="#home">Home</a>
            <a href="#story">Our Story</a>
            <a href="#menu">Our Menu</a>
            <a href="#gallery">Gallery</a>
          </div>
          <div className="footer-column">
            <h3>Plan a Visit</h3>
            <a href="#contact">Contact Us</a>
            <a href="#contact">Opening Hours</a>
            <a href="#home">Location</a>
            <a href="#contact">Send an Enquiry</a>
          </div>
          <div className="footer-column">
            <h3>Website by</h3>
            <p>Weblytics Studio</p>
            <a
              href="https://www.instagram.com/team.weblytics/"
              target="_blank"
              rel="noreferrer"
            >
              Instagram ↗
            </a>
            <a
              href="https://www.youtube.com/@team.weblytics"
              target="_blank"
              rel="noreferrer"
            >
              YouTube ↗
            </a>
            <a href="mailto:team.weblytics@outlook.com">
              Email Weblytics Studio
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Ember & Olive. Demo website.</p>
          <div className="footer-socials">
            <a href="#home">Back to top ↑</a>
            <a
              href="https://www.instagram.com/team.weblytics/"
              target="_blank"
              rel="noreferrer"
            >
              Built by Weblytics Studio
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function ReservationModal({ open, onClose }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    guests: "2",
    occasion: "Regular dining",
    requests: "",
  });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  if (!open) return null;

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (feedback) setFeedback(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const result = await createReservation({
        ...form,
        guests: Number(form.guests),
      });
      setFeedback({
        type: "success",
        message:
          result.message ||
          "Your reservation request has been received. It is not confirmed yet.",
      });
      setForm({
        name: "",
        email: "",
        phone: "",
        date: "",
        time: "",
        guests: "2",
        occasion: "Regular dining",
        requests: "",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message || "Unable to submit your reservation.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onClose();
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reservation-title"
      >
        <button
          className="modal-close"
          onClick={onClose}
          type="button"
          aria-label="Close reservation form"
          disabled={loading}
        >
          <X size={20} />
        </button>

        <span className="eyebrow">A table for you</span>
        <h2 id="reservation-title">Request a reservation</h2>
        <p>
          Share your preferred date and time. Your request will be saved for
          the restaurant to review; submission does not confirm a table.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="reservation-name">Full name *</label>
            <input
              id="reservation-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your full name"
              autoComplete="name"
              maxLength={100}
              required
            />
          </div>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="reservation-email">Email *</label>
              <input
                id="reservation-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="reservation-phone">Phone *</label>
              <input
                id="reservation-phone"
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Your phone number"
                autoComplete="tel"
                required
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="reservation-date">Preferred date *</label>
              <input
                id="reservation-date"
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                min={getToday()}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="reservation-time">Preferred time *</label>
              <select
                id="reservation-time"
                name="time"
                value={form.time}
                onChange={handleChange}
                required
              >
                <option value="">Select time</option>
                <option value="12:00">12:00 PM</option>
                <option value="13:00">1:00 PM</option>
                <option value="14:00">2:00 PM</option>
                <option value="15:00">3:00 PM</option>
                <option value="18:00">6:00 PM</option>
                <option value="19:00">7:00 PM</option>
                <option value="20:00">8:00 PM</option>
                <option value="21:00">9:00 PM</option>
                <option value="22:00">10:00 PM</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="reservation-guests">Number of guests *</label>
              <select
                id="reservation-guests"
                name="guests"
                value={form.guests}
                onChange={handleChange}
                required
              >
                {Array.from({ length: 30 }, (_, index) => index + 1).map(
                  (count) => (
                    <option key={count} value={String(count)}>
                      {count} {count === 1 ? "guest" : "guests"}
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="reservation-occasion">Occasion</label>
              <select
                id="reservation-occasion"
                name="occasion"
                value={form.occasion}
                onChange={handleChange}
              >
                <option value="Regular dining">Regular dining</option>
                <option value="Birthday">Birthday</option>
                <option value="Anniversary">Anniversary</option>
                <option value="Business dinner">Business dinner</option>
                <option value="Family gathering">Family gathering</option>
                <option value="Other celebration">Other celebration</option>
              </select>
            </div>
          </div>
          <div className="form-field">
            <label htmlFor="reservation-requests">
              Special requests (optional)
            </label>
            <textarea
              id="reservation-requests"
              name="requests"
              value={form.requests}
              onChange={handleChange}
              placeholder="Dietary requirements, seating preferences..."
              maxLength={1000}
            />
          </div>
          {feedback && (
            <div className="form-message" role="status" aria-live="polite">
              {feedback.message}
            </div>
          )}
          <button className="btn w-full" type="submit" disabled={loading}>
            {loading ? "Submitting request..." : "Submit Reservation Request"}
            {!loading && <ArrowUpRight size={16} />}
          </button>
          <p className="modal-notice">
            Your requested time is subject to availability. The restaurant
            must confirm the reservation separately.
          </p>
        </form>
      </section>
    </div>
  );
}

/* ───────────────────── App ───────────────────── */
export default function App() {
  const [reservationOpen, setReservationOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("ember-theme") || "light";
    }
    return "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("ember-theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }

  return (
    <>
      <GlobalStyles theme={theme} />
      <Header
        onReserve={() => setReservationOpen(true)}
        theme={theme}
        toggleTheme={toggleTheme}
      />
      <main>
        <Hero onReserve={() => setReservationOpen(true)} />
        <InfoStrip />
        <Story />
        <MenuSection />
        <QuoteSection />
        <Gallery />
        <ReservationBanner onReserve={() => setReservationOpen(true)} />
        <ContactSection />
      </main>
      <Footer />
      <ReservationModal
        open={reservationOpen}
        onClose={() => setReservationOpen(false)}
      />
    </>
  );
}