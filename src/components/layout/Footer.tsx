import Link from "next/link";
import { Logo } from "./Logo";
import { Container } from "@/components/ui/Layout";
import { ReopenConsentButton } from "@/components/analytics/ConsentBanner";
import { Mail, Phone } from "@/components/marketing/original/Icons";
import { footerNav, footerPages, legalNav } from "@/config/navigation";
import { originalContact, trustList } from "@/content/pageCopy";

/**
 * Footer — the original's layout and content: description, phone and e-mail,
 * "Sider", "Tryghed", and the copyright line with "Forsikringsformidling" and
 * the CVR.
 *
 * The product columns (Privat, Erhverv) and the legal links with cookie
 * settings are this project's additions: they keep the product pages linked
 * and the consent choice reachable.
 *
 * The phone number, e-mail and CVR are shown as in the original and listed
 * as documentation questions in docs/copy/arbejdsudkast.md.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-ink-100 bg-surface-muted/50">
      {/* Extra room at the bottom below sm: the sticky mobile bar is fixed to
          the bottom edge, and without this it would rest on the last links. */}
      <Container className="grid gap-10 py-16 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Logo variant="stacked" />
          <p className="mt-4 max-w-md text-small text-ink-500">{originalContact.footerDescription}</p>
          <div className="mt-6 flex flex-col gap-2 text-small">
            {/* Phone and e-mail appear only once they are confirmed (see
                originalContact); until then the way in is the callback form. */}
            {originalContact.tel ? (
              <a href={`tel:${originalContact.tel}`} className="inline-flex items-center gap-2 font-medium hover:text-accent-700">
                <Phone className="size-4" /> {originalContact.phone}
              </a>
            ) : (
              <Link href="/#ring-op" className="inline-flex items-center gap-2 font-medium hover:text-accent-700">
                <Phone className="size-4" /> Bliv ringet op af en rådgiver
              </Link>
            )}
            {originalContact.email ? (
              <a href={`mailto:${originalContact.email}`} className="inline-flex items-center gap-2 font-medium hover:text-accent-700">
                <Mail className="size-4" /> {originalContact.email}
              </a>
            ) : null}
          </div>
        </div>

        <nav aria-label="Sider">
          <h2 className="text-small font-semibold text-ink-900">Sider</h2>
          <ul className="mt-4 space-y-2 text-small text-ink-500">
            {footerPages.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="hover:text-ink-900">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-small font-semibold text-ink-900">Tryghed</h2>
          <ul className="mt-4 space-y-2 text-small text-ink-500">
            {trustList.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        {footerNav.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-small font-semibold text-ink-900">{group.title}</h2>
            <ul className="mt-4 space-y-2 text-small text-ink-500">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-ink-900">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>

      <div className="border-t border-ink-100">
        <Container className="flex flex-col gap-3 pb-28 pt-6 text-caption text-ink-500 sm:flex-row sm:items-center sm:justify-between sm:pb-6">
          <p>
            © {year} {originalContact.copyright}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legalNav.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-ink-900">
                {link.label}
              </Link>
            ))}
            <ReopenConsentButton />
          </div>
        </Container>
      </div>
    </footer>
  );
}
