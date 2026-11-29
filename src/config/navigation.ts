import { privateProducts, businessProducts } from "@/content/products";

export type NavLink = { label: string; href: string; description?: string };

export type NavItem = NavLink & { children?: NavLink[] };

/**
 * Primary navigation. Kept deliberately short — a megamenu is not justified
 * until the content volume demands it.
 */
export const mainNav: NavItem[] = [
  // Plain links, as in the reference. The visitor chooses a segment once and
  // lands on that segment's page; product and industry pages are in the footer.
  { label: "Privat", href: "/privat" },
  { label: "Erhverv", href: "/erhverv" },
  { label: "Guides", href: "/guides" },
  { label: "Om os", href: "/om" },
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Sider",
    links: [
      { label: "Privatforsikringer", href: "/privat" },
      { label: "Erhvervsforsikringer", href: "/erhverv" },
      { label: "Brancher", href: "/brancher" },
      { label: "Guides", href: "/guides" },
      { label: "Om Forsikringxperten", href: "/om" },
      { label: "Kontakt", href: "/kontakt" },
      { label: "Book møde", href: "/book" },
    ],
  },
  {
    title: "Privat",
    links: privateProducts.map((p) => ({
      label: p.title,
      href: `/privat/${p.slug}`,
    })),
  },
  {
    title: "Erhverv",
    links: businessProducts.map((p) => ({
      label: p.title,
      href: `/erhverv/${p.slug}`,
    })),
  },
];

export const legalNav: NavLink[] = [
  { label: "Privatlivspolitik", href: "/privatlivspolitik" },
  { label: "Cookiepolitik", href: "/cookiepolitik" },
  { label: "Vilkår", href: "/vilkaar" },
];
