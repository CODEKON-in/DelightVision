import { useState } from "react";

/* A photo tile. The gradient + floral motif is painted underneath, so if an
   image is missing, slow or fails to load, the tile still looks designed
   rather than blank. Pass `src` to show a photograph on top. */

/* Warm neutrals only — six steps between ivory and sand, with the motif
   drawn in champagne or warm grey. A tile has to sit in a white card on a
   warm-ivory page without introducing a colour the palette does not have. */
const palettes = [
  { from: "#f4f1ea", to: "#ddd4c2", ink: "#7e6329" },
  { from: "#f1efe9", to: "#d5cfc2", ink: "#6f6b64" },
  { from: "#f6f2e9", to: "#e2d7bf", ink: "#8a6a2b" },
  { from: "#eeece7", to: "#cdc8bd", ink: "#5c584f" },
  { from: "#f3efe5", to: "#d9ceb6", ink: "#7e6329" },
  { from: "#f0eee8", to: "#d2cbbc", ink: "#6f6b64" },
];

/* Unsplash resizes on the fly, so hand the browser a set of widths and let
   it pick one. Any other URL - a real photo dropped into `public/` - is
   used exactly as given. */
const UNSPLASH = "images.unsplash.com";
const WIDTHS = [200, 320, 480, 640, 800, 1200];

function buildSrcSet(src: string): string | undefined {
  if (!src.includes(UNSPLASH)) return undefined;
  return WIDTHS.map((w) => {
    const url = src
      .replace(/([?&])w=\d+/, `$1w=${w}`)
      .replace(/([?&])h=\d+/, `$1h=${Math.round(w * 1.25)}`);
    return `${url} ${w}w`;
  }).join(", ");
}

type Props = {
  index: number;
  /* Sample photos are placeholders — the real ones are set in content/*.json */
  src?: string;
  alt?: string;
  className?: string;
  /* Width this image occupies at each breakpoint, so the browser can
     choose a source. Defaults to the two-up card layout. */
  sizes?: string;
  loading?: "lazy" | "eager";
};

export function PlaceholderPhoto({
  index,
  src,
  alt,
  className = "",
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 48vw",
  loading = "lazy",
}: Props) {
  const p = palettes[index % palettes.length];
  const normalizedSrc = src || undefined;
  const [imageSrc, setImageSrc] = useState<string | undefined>(normalizedSrc);
  const [loaded, setLoaded] = useState(false);
  /* A tile reused for a different photo would otherwise keep showing the
     old one — and keep hiding a photo that failed once. */
  const [lastSrc, setLastSrc] = useState(normalizedSrc);
  if (normalizedSrc !== lastSrc) {
    setLastSrc(normalizedSrc);
    setImageSrc(normalizedSrc);
    setLoaded(false);
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={loaded ? undefined : { background: `linear-gradient(145deg, ${p.from} 0%, ${p.to} 100%)` }}
      {...(!imageSrc
        ? { role: "img", "aria-label": alt || `Wedding photo ${index + 1}` }
        : {})}
    >
      {/* Decorative rings + floral mark, rotated per tile so a grid of
          fallbacks does not look like copies of one image. Unmounted once the
          opaque photograph has painted over it. */}
      {!loaded && (
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 size-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g fill="none" stroke={p.ink} strokeOpacity="0.28" strokeWidth="1.5">
            <circle cx={40 + (index % 3) * 20} cy="42" r="30" />
            <circle cx="168" cy={150 - (index % 4) * 12} r="44" />
          </g>
          <g
            transform={`translate(100 104) rotate(${(index % 4) * 12 - 18}) scale(1.7)`}
            fill="none"
            stroke={p.ink}
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <path d="M0 -14C7 -9 7 -1 0 4C-7 -1 -7 -9 0 -14Z" />
            <path d="M0 4C0 12 0 16 0 20" />
            <path d="M0 10C-5 8 -8 4 -9 0" />
            <path d="M0 13C5 11 8 7 9 3" />
          </g>
        </svg>
      )}

      {imageSrc && (
        <img
          src={imageSrc}
          srcSet={buildSrcSet(imageSrc)}
          sizes={sizes}
          alt={alt ?? ""}
          loading={loading}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setImageSrc(undefined);
            setLoaded(false);
          }}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  );
}
