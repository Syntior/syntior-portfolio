import { logoFacets } from "@/components/brand/logo";

/** The mark's three pieces, bottom up: the order they land in. */
const pieces = [
  { name: "lower layer", facets: logoFacets.slice(4, 6) },
  { name: "upper layer", facets: logoFacets.slice(2, 4) },
  { name: "diamond", facets: logoFacets.slice(0, 2) },
];

/**
 * Decides before the first paint whether the opening animation plays. It is
 * skipped in /admin and after the first page load in a browser tab, so a
 * refresh does not replay it. Runs in <head>; see `.splash` in globals.css.
 */
export const splashScript = `try{if(/^\\/admin(\\/|$)/.test(location.pathname)||sessionStorage.getItem("splash")){document.documentElement.dataset.splash="off"}else{sessionStorage.setItem("splash","1")}}catch(e){}`;

/**
 * Opening animation: the logo stacks itself up on a white screen, which then
 * fades to the page. CSS only, so it starts with the first paint and always
 * ends, even if JavaScript is slow or off. The page loads underneath it.
 */
export function LogoSplash() {
  return (
    <div
      aria-hidden="true"
      className="splash fixed inset-0 z-[90] grid place-items-center bg-background"
    >
      <svg viewBox="0 0 24 24" className="splash-mark size-20 overflow-visible sm:size-24">
        {pieces.map((piece, index) => (
          <g
            key={piece.name}
            className="splash-piece"
            style={{ animationDelay: `${100 + index * 160}ms` }}
          >
            {piece.facets.map((facet) => (
              <polygon key={facet.points} {...facet} />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
