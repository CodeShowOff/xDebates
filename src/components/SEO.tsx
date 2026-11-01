import { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  openGraph?: {
    title?: string;
    description?: string;
    type?: string;
    image?: string;
    url?: string;
  };
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
  noindex?: boolean;
}

export function SEO({
  title = "xDebates",
  description = "xDebates is an evidence-led online debate platform combining structured argument analysis with community-driven discourse.",
  canonicalUrl,
  openGraph,
  jsonLd,
  noindex = false,
}: SEOProps) {
  const defaultImage = "/hero-discussion-dark.webp";
  const siteUrl = "https://xdebates.in";
  const fullCanonical = canonicalUrl ? `${siteUrl}${canonicalUrl}` : undefined;

  const ogTitle = openGraph?.title || title;
  const ogDescription = openGraph?.description || description;
  const ogImage = openGraph?.image
    ? `${siteUrl}${openGraph.image}`
    : `${siteUrl}${defaultImage}`;
  const ogUrl = openGraph?.url
    ? `${siteUrl}${openGraph.url}`
    : fullCanonical || siteUrl;
  const ogType = openGraph?.type || "website";

  useEffect(() => {
    document.title = title;

    const setMeta = (
      nameOrProperty: "name" | "property",
      key: string,
      content?: string
    ) => {
      let element = document.querySelector(`meta[${nameOrProperty}="${key}"]`);
      if (!content) {
        if (element) element.remove();
        return;
      }
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(nameOrProperty, key);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    setMeta("name", "description", description);
    setMeta("property", "og:type", ogType);
    setMeta("property", "og:url", ogUrl);
    setMeta("property", "og:title", ogTitle);
    setMeta("property", "og:description", ogDescription);
    setMeta("property", "og:image", ogImage);
    setMeta("property", "og:site_name", "xDebates");

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:url", ogUrl);
    setMeta("name", "twitter:title", ogTitle);
    setMeta("name", "twitter:description", ogDescription);
    setMeta("name", "twitter:image", ogImage);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (fullCanonical) {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.appendChild(canonical);
      }
      canonical.setAttribute("href", fullCanonical);
    } else if (canonical) {
      canonical.remove();
    }

    if (noindex) {
      setMeta("name", "robots", "noindex, nofollow");
    } else {
      setMeta("name", "robots", undefined);
    }
  }, [title, description, fullCanonical, ogTitle, ogDescription, ogImage, ogUrl, ogType, noindex]);

  return (
    <>
      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </>
  );
}
