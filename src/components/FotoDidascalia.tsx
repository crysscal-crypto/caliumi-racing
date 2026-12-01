import imageUrlBuilder from "@sanity/image-url";
import { client } from "@/sanity/lib/client";

const builder = imageUrlBuilder(client);

// Foto di Sanity con didascalia sotto (usata nelle pagine dei campionati e delle stagioni)
export default function FotoDidascalia({
  foto,
  altDefault,
  className = "",
  priorita = false,
}: {
  foto: any;
  altDefault: string;
  className?: string;
  priorita?: boolean;
}) {
  if (!foto?.asset) return null;
  return (
    <figure className={className}>
      <img
        src={builder.image(foto).width(1400).fit("max").auto("format").url()}
        alt={foto.alt || altDefault}
        loading={priorita ? "eager" : "lazy"}
        className="w-full rounded-lg border border-racing-yellow/30 shadow-2xl"
      />
      {foto.didascalia && <figcaption className="mt-2 text-center text-sm italic text-white/60">{foto.didascalia}</figcaption>}
    </figure>
  );
}
