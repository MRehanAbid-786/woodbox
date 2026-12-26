import type { Dict } from "@/lib/i18n";

const PHOTOS = [["gas-pair", 3], ["cooler-colours", 2], ["bin-pair", 1], ["gas-wide", 4]] as const;

export default function Showroom({ t }: { t: Dict["shop"] }) {
  return (
    <section id="gallery" className="showroom">
      <h2>{t.title}</h2>
      <div>
        {PHOTOS.map(([photo, name]) => (
          <a key={photo} href="#products" style={{ "--bg": `url(/real/${photo}.jpg)` } as React.CSSProperties}>
            <img src={`/real/${photo}.jpg`} alt="" loading="lazy" />
            <span>{t.names[name]}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
