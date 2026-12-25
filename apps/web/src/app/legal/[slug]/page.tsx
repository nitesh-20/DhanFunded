import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LEGAL_DOCUMENTS } from "@/lib/data";

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = LEGAL_DOCUMENTS[slug];
  if (!doc) notFound();

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
          {doc.version}
        </span>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">{doc.title}</h1>
        <p className="mt-1 text-xs text-slate-500">Last updated: {doc.updatedAt}</p>

        <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-8">
          {doc.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-base font-bold text-slate-900">{s.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
