import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
const guides: Record<
  string,
  { title: string; intro: string; sections: { title: string; body: string }[]; notice?: string }
> = {
  authenticity: {
    title: "AUTHENTICITY GUIDE.",
    intro:
      "The details tell the story. Panduan ini menjelaskan hal yang perlu diperhatikan, bukan sertifikasi atas produk yang belum tersedia.",
    sections: [
      {
        title: "Labels & product codes",
        body: "Periksa label leher, label perawatan dan kode produk jika tersedia. Bandingkan detail dengan informasi rilis yang dapat diverifikasi.",
      },
      {
        title: "Stitching & design",
        body: "Perhatikan jahitan, material, pola, dan detail desain. Satu ciri saja tidak membuktikan keaslian jersey.",
      },
      {
        title: "Condition & original photographs",
        body: "Listing vintage harus menunjukkan foto unit yang dijual, kondisi, cacat, dan informasi rilis asli. Reissue resmi harus dibedakan dari rilisan vintage original.",
      },
    ],
    notice:
      "Store inspection is not independent third-party certification. No product verification records are available in this empty catalog.",
  },
  size: {
    title: "FIND YOUR FIT.",
    intro:
      "Ukuran pada label dapat berbeda antar era dan produsen. Bandingkan ukuran aktual dengan jersey yang nyaman Anda pakai.",
    sections: [
      {
        title: "01 / Pit-to-pit width",
        body: "Bentangkan jersey di permukaan datar. Ukur lurus dari jahitan ketiak kiri ke jahitan ketiak kanan, tanpa menarik kain.",
      },
      {
        title: "02 / Garment length",
        body: "Ukur dari titik bahu tertinggi di dekat kerah hingga ujung bawah jersey. Catat satuan sentimeter.",
      },
      {
        title: "03 / Compare before purchasing",
        body: "Bandingkan hasil pengukuran dengan jersey milik Anda. Jersey vintage dapat memiliki ukuran berbeda meskipun labelnya sama.",
      },
    ],
    notice:
      "Measurements must be supplied for each actual vintage inventory unit. This is a measuring guide, not a fabricated size chart.",
  },
  shipping: {
    title: "SHIPPING & RETURNS.",
    intro:
      "Informasi pengiriman dan pengembalian akan mengikuti kebijakan toko yang telah dikonfirmasi.",
    sections: [],
    notice:
      "Store policies have not been supplied yet. Delivery regions, shipping charges, delivery estimates, return eligibility and return periods are not confirmed. Please do not place an order until these policies are available.",
  },
  faq: {
    title: "GOOD QUESTIONS.",
    intro: "A few things to know before finding your next jersey.",
    sections: [
      {
        title: "Are the campaign jerseys available to buy?",
        body: "No. The campaign photographs are generated editorial illustrations, not inventory. Only actual products listed in the shop can be purchased.",
      },
      {
        title: "Do I need an account?",
        body: "No. Guest checkout is supported for available products through Shopify.",
      },
      {
        title: "Where are the products?",
        body: "The store is currently awaiting its real catalog. Product prices, original photographs, condition details and available sizes will come from the actual inventory.",
      },
      {
        title: "What are your shipping and return policies?",
        body: "These policies have not yet been provided by the store owner. No delivery times or return guarantees are currently confirmed.",
      },
    ],
  },
  contact: {
    title: "LET’S TALK FOOTBALL.",
    intro: "Customer contact details have not yet been supplied.",
    sections: [],
    notice:
      "The store owner needs to provide a verified support email or contact channel before customer support can receive messages. No contact form is active.",
  },
  tracking: {
    title: "TRACK YOUR STORY.",
    intro: "Order tracking is not activated yet.",
    sections: [],
    notice:
      "There are no live store orders to track. Once real orders are available, use the order-status link delivered by Shopify. This page does not simulate tracking results.",
  },
  privacy: {
    title: "PRIVACY POLICY.",
    intro: "The store’s privacy policy is awaiting owner review.",
    sections: [],
    notice:
      "This is not a final legal policy. The owner must provide an approved privacy policy describing the store’s actual data handling before launch.",
  },
  terms: {
    title: "TERMS & CONDITIONS.",
    intro: "The store’s terms are awaiting owner review.",
    sections: [],
    notice:
      "This is not a final legal agreement. The owner must supply approved terms reflecting actual merchandise, fulfillment and return policies before accepting orders.",
  },
};
export const Route = createFileRoute("/guide/$slug")({
  loader: ({ params }) => {
    const guide = guides[params.slug];
    if (!guide) throw notFound();
    return guide;
  },
  head: ({ loaderData: g }) => ({
    meta: [
      { title: `${g?.title ?? "Guide not found"} — The Locker Room` },
      { name: "description", content: g?.intro ?? "The Locker Room customer guide." },
      { property: "og:title", content: g?.title ?? "The Locker Room" },
      { property: "og:description", content: g?.intro ?? "The Locker Room customer guide." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Guide,
  notFoundComponent: () => (
    <div className="wrap section">
      <h1>Guide not found.</h1>
      <Link to="/">Back home</Link>
    </div>
  ),
  errorComponent: () => (
    <div className="wrap section">
      <h1>The guide could not load.</h1>
      <Link to="/">Back home</Link>
    </div>
  ),
});
function Guide() {
  const g = Route.useLoaderData();
  return (
    <main className="wrap guide-page">
      <Link to="/" className="eyebrow muted">
        ← THE LOCKER ROOM / CUSTOMER CARE
      </Link>
      <h1>{g.title}</h1>
      <p>{g.intro}</p>
      {g.sections.map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          <p className="mt-4 text-muted-foreground leading-8">{s.body}</p>
        </section>
      ))}
      {g.notice && <div className="guide-notice">{g.notice}</div>}
      <Link to="/shop" className="btn">
        Explore the collections <ArrowUpRight size={18} />
      </Link>
    </main>
  );
}
