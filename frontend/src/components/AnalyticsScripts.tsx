import Script from "next/script";

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";

function isConfiguredGaId(id: string): boolean {
  const trimmed = id.trim();
  return Boolean(trimmed) && /^G-[A-Z0-9]+$/i.test(trimmed) && !trimmed.includes("XXXX");
}

export function AnalyticsScripts() {
  if (!isConfiguredGaId(GA_MEASUREMENT_ID)) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="repomind-ga4" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
