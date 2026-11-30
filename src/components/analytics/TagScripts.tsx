"use client";

import Script from "next/script";
import { useEffect } from "react";
import { siteConfig } from "@/config/site";
import { toGoogleConsent } from "@/lib/analytics/consent";
import { useConsent } from "@/lib/analytics/useConsent";
import { flushQueue } from "@/lib/analytics/track";

/**
 * Marketing and analytics tags.
 *
 * Nothing here renders until the visitor has made a choice, and each tag is
 * gated on its own category. IDs come from environment variables — an unset ID
 * simply means that tool is not active, which is the correct default.
 */
export function TagScripts() {
  const consent = useConsent();

  // Events fired before consent are held in a queue; once analytics is
  // granted they are released so the funnel stays coherent.
  useEffect(() => {
    if (consent?.analytics) flushQueue();
  }, [consent]);

  if (!consent) return null;

  const { gtmId, ga4Id, metaPixelId, linkedInPartnerId, clarityId } = siteConfig.analytics;
  const google = toGoogleConsent(consent);

  return (
    <>
      {consent.analytics && gtmId ? (
        <Script id="gtm" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
gtag('consent','default',${JSON.stringify(google)});
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      ) : null}

      {/* GA4 direct — only when GTM is not the delivery mechanism. */}
      {consent.analytics && ga4Id && !gtmId ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
gtag('consent','default',${JSON.stringify(google)});
gtag('js',new Date());
gtag('config','${ga4Id}',{send_page_view:false});`}
          </Script>
        </>
      ) : null}

      {consent.analytics && clarityId ? (
        <Script id="clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script','${clarityId}');`}
        </Script>
      ) : null}

      {/* Meta Pixel: marketing consent only. autoConfig is off so the Pixel
          never collects button texts or form fields on its own; the only
          conversion is the explicit "Lead" after a confirmed save
          (src/lib/analytics/meta.ts), deduplicated with the server-side
          Conversions API by event ID. */}
      {consent.marketing && metaPixelId ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('set','autoConfig',false,'${metaPixelId}');fbq('init','${metaPixelId}');fbq('track','PageView');`}
        </Script>
      ) : null}

      {consent.marketing && linkedInPartnerId ? (
        <Script id="linkedin-insight" strategy="afterInteractive">
          {`_linkedin_partner_id="${linkedInPartnerId}";
window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];
window._linkedin_data_partner_ids.push(_linkedin_partner_id);
(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[]}
var s=document.getElementsByTagName("script")[0];var b=document.createElement("script");
b.type="text/javascript";b.async=true;b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";
s.parentNode.insertBefore(b,s);})(window.lintrk);`}
        </Script>
      ) : null}
    </>
  );
}
