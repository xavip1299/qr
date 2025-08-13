import { useEffect } from "react";

/**
 * Google AdSense banner (responsivo)
 */
export function AdBanner({ slot, className, style }) {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.warn("AdSense push error:", e?.message || e);
    }
  }, []);

  return (
    <ins
      className={`adsbygoogle ${className || ""}`}
      style={{ display: "block", ...(style || {}) }}
      data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"   // <-- TROCAR
      data-ad-slot={slot}                        // <-- TROCAR
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
