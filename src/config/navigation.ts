import { privateProducts, businessProducts } from "@/content/products";

export type NavLink = { label: string; href: string; description?: string };

export type NavItem = NavLink & { children?: NavLink[] };

/**
 * Primary navigation. Kept deliberately short — a megamenu is not justified
 * until the content volume demands it.
 */
export const mainNav: NavItem[] = [
  // The original's top bar. Privat and Erhverv are this project's landing
  // pages; "Beregn besparelse" and "Kundehistorier" are sections on the front
  // page; "Blog" is the guides.
  { label: "Privat", href: "/privat" },
  { label: "Erhverv", href: "/erhverv" },
  { label: "Beregn besparelse", href: "/#beregner" },
  { label: "Kundehistorier", href: "/#kundehistorier" },
  { label: "Blog", href: "/guides" },
  { label: "Om os", href: "/om" },
];

/** The original's footer "Sider" column, mapped to this project's routes. */
export const footerPages: NavLink[] = [
  { label: "Privatforsikringer", href: "/privat" },
  { label: "Erhvervsforsikringer", href: "/erhverv" },
  { label: "Beregn besparelse", href: "/#beregner" },
  { label: "Kundehistorier", href: "/#kundehistorier" },
  { label: "FAQ", href: "/kontakt#faq" },
  { label: "Guides", href: "/guides" },
  { label: "Blog", href: "/guides" },
  { label: "Om Forsikringxperten", href: "/om" },
  { label: "Kontakt", href: "/kontakt" },
  { label: "Book møde", href: "/book" },
];

/** Product pages — this project's addition, kept so they stay linked. */
export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Privat",
    links: privateProducts.map((p) => ({ label: p.title, href: `/privat/${p.slug}` })),
  },
  {
    title: "Erhverv",
    links: businessProducts.map((p) => ({ label: p.title, href: `/erhverv/${p.slug}` })),
  },
];

export const legalNav: NavLink[] = [
  { label: "Privatlivspolitik", href: "/privatlivspolitik" },
  { label: "Cookiepolitik", href: "/cookiepolitik" },
  { label: "Vilkår", href: "/vilkaar" },
];
