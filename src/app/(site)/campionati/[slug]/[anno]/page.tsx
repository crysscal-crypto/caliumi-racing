import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import imageUrlBuilder from "@sanity/image-url";
import { client } from "@/sanity/lib/client";
import { racingFont } from "@/sanity/lib/fonts";
import GalleryGrid from "@/components/GalleryGrid";
import Pubblicita from "@/components/Pubblicita";
import Testo from "@/components/Testo";
import FotoDidascalia from "@/components/FotoDidascalia";
import { getStagioneCampionato, getStagioniCampionato } from "@/sanity/lib/campionati";

export const revalidate = 60;

const builder = imageUrlBuilder(client);

type Props = { params: Promise<{ slug: string; anno: string }> };

async function carica(params: Props["params"]) {
  const { slug, anno } = await params;
  const n = Number(anno);
  if (!Number.isInteger(n)) return null;
  const st = await getStagioneCampionato(slug, n);
  return st ? { slug, st } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await carica(params);
  if (!r) return { title: "Stagione non trovata" };
  const { slug, st } = r;
  const vincitori = (st.campioni ?? []).map((k) => k.pilota).filter(Boolean).join(", ");
  return {
    title: `${st.titolo}: gare, campioni e moto | Caliumi Racing`,
    description:
      st.riassunto || `${st.titolo}: com'è andata la stagione, gara per gara${vincitori ? `. Campioni: ${vincitori}` : ""}.`,
    alternates: { canonical: `/campionati/${slug}/${st.anno}` },
    openGraph: st.foto?.asset ? { images: [builder.image(st.foto).width(1200).height(630).url()] } : undefined,
  };
}

export default async function StagionePage({ params }: Props) {
  const r = await carica(params);
  if (!r) notFound();
  const { slug, st } = r;

  const tutte = await getStagioniCampionato(slug);
  const i = tutte.findIndex((x) => x.anno === st.anno);
  const prima = i > 0 ? tutte[i - 1] : null;
  const dopo = i >= 0 && i < tutte.length - 1 ? tutte[i + 1] : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: st.titolo,
    description: st.riassunto,
    inLanguage: "it",
    author: { "@type": "Organization", name: "Caliumi Racing" },
    image: st.foto?.asset ? builder.image(st.foto).width(1200).url() : undefined,
    about: {
      "@type": "SportsEvent",
      name: st.titolo,
      sport: "Motociclismo",
      startDate: `${st.anno}`,
      location: { "@type": "Country", name: "Italia" },
    },
  };

  const galleria = (st.galleria ?? []).filter((f: any) => f?.asset);

  return (
    <section className="carbon-bg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="content-panel mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <nav className="mb-6 text-sm text-white/50">
          <Link href="/campionati" className="hover:text-racing-yellow">Campionati</Link>
          {" / "}
          <Link href={`/campionati/${slug}`} className="hover:text-racing-yellow">{st.campionato.nome}</Link>
          {" / "}
          <span className="text-white/70">{st.anno}</span>
        </nav>

        <h1 className={`${racingFont.className} text-center text-3xl text-racing-yellow sm:text-5xl`}>{st.titolo}</h1>
        {st.sottotitolo && <p className="mt-2 text-center text-white/70">{st.sottotitolo}</p>}

        <FotoDidascalia foto={st.foto} altDefault={st.titolo} className="mx-auto mt-8 max-w-3xl" priorita />

        <div className="mx-auto mt-10 max-w-3xl text-white/85">
          {st.riassunto && <p className="mb-8 text-lg text-white">{st.riassunto}</p>}

          {(st.campioni?.length ?? 0) > 0 && (
            <div className="mb-10 overflow-hidden rounded-lg bg-carbon-800">
              <table className="w-full text-sm text-white">
                <thead className="border-b border-white/10">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs uppercase tracking-wider text-white/50">Classe</th>
                    <th className="px-3 py-2 text-left text-xs uppercase tracking-wider text-white/50">Campione</th>
                    <th className="px-3 py-2 text-left text-xs uppercase tracking-wider text-white/50">Moto</th>
                  </tr>
                </thead>
                <tbody>
                  {st.campioni!.map((k) => (
                    <tr key={k._key} className="border-b border-white/5">
                      <td className="px-3 py-2 text-white/70">{k.classe}</td>
                      <td className="px-3 py-2 font-bold text-racing-yellow">{k.pilota}</td>
                      <td className="px-3 py-2 text-white/70">{k.moto}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {(st.sezioni ?? []).map((s, n) => (
            <div key={s._key} className="mb-8">
              {s.titolo && <h2 className={`${racingFont.className} mb-3 text-2xl text-racing-yellow`}>{s.titolo}</h2>}
              <FotoDidascalia foto={s.foto} altDefault={s.titolo || st.titolo} className="mb-5" />
              {s.testo && <Testo testo={s.testo} />}
              {n === 1 && <Pubblicita posizione="articolo-fondo" className="mt-8" />}
            </div>
          ))}

          {st.esperienza && (
            <div className="mb-10 rounded-lg border border-racing-yellow/40 bg-carbon-900 p-5">
              <h2 className={`${racingFont.className} mb-2 text-xl text-racing-yellow`}>La mia esperienza</h2>
              <FotoDidascalia foto={st.fotoEsperienza} altDefault={`Cristian Caliumi – ${st.titolo}`} className="mb-4" />
              <Testo testo={st.esperienza} className="italic" />
            </div>
          )}
        </div>

        {galleria.length > 0 && (
          <div className="mb-12">
            <h2 className={`${racingFont.className} mb-4 text-2xl text-racing-yellow`}>Foto della stagione</h2>
            <GalleryGrid
              foto={galleria.map((f: any, n: number) => ({
                id: f._key || `${n}`,
                titolo: f.didascalia || st.titolo,
                anno: st.anno,
                descrizione: f.didascalia,
                alt: f.alt || f.didascalia || st.titolo,
                anteprima: builder.image(f).width(600).height(450).url(),
                grande: builder.image(f).width(2000).fit("max").auto("format").url(),
              }))}
            />
          </div>
        )}

        <div className="mx-auto flex max-w-3xl flex-wrap justify-between gap-3">
          {prima ? (
            <Link href={`/campionati/${slug}/${prima.anno}`} className="rounded-lg bg-carbon-800 px-4 py-3 text-white transition hover:bg-carbon-700 hover:text-racing-yellow">
              ← {prima.anno}
            </Link>
          ) : (
            <span />
          )}
          <Link href={`/campionati/${slug}`} className="rounded-lg bg-carbon-800 px-4 py-3 text-white transition hover:bg-carbon-700 hover:text-racing-yellow">
            Tutte le stagioni
          </Link>
          {dopo ? (
            <Link href={`/campionati/${slug}/${dopo.anno}`} className="rounded-lg bg-carbon-800 px-4 py-3 text-white transition hover:bg-carbon-700 hover:text-racing-yellow">
              {dopo.anno} →
            </Link>
          ) : (
            <span />
          )}
        </div>

        <Pubblicita posizione="articolo-fondo" className="mt-12" />
      </div>
    </section>
  );
}
