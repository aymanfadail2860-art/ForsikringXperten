import type { Metadata } from "next";
import { PrivatPage } from "@/components/marketing/SegmentPages";
import { privatSideCopy } from "@/content/sider";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { searchParams: Promise<{ forsikring?: string | string[] }> };

const isCar = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) === "bil";

/**
 * The privat landing page — reached from the menu, the front page and ads.
 *
 * `?forsikring=bil` (the car ad) opens the pristjek on the car amount and
 * swaps the headline for the car question. The canonical URL stays /privat,
 * so the variant never competes with the page in search.
 */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const car = isCar((await searchParams).forsikring);
  return buildMetadata({
    title: car ? "Bilforsikring: hvad betaler du om året? | ForsikringsXperten" : privatSideCopy.meta.title,
    description: car
      ? "Skriv, hvad du betaler for din bilforsikring, og se årsprisen med det samme. En rådgiver kan gennemgå pris, selvrisiko og dækning med dig."
      : privatSideCopy.meta.description,
    path: "/privat",
    absoluteTitle: true,
  });
}

export default async function PrivatRoute({ searchParams }: Props) {
  const car = isCar((await searchParams).forsikring);
  return <PrivatPage preset={car ? "bil" : undefined} />;
}
