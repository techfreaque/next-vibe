/**
 * Copies of badges whose directory wants its own image address in the page,
 * shown when that address does not load. They come with the document: on a line
 * that lost the badge a second request is lost too (prod 3A6zoOu_8NZ8t4sE: no
 * answer for 30 s, then our own file took 67 s).
 */

interface BadgeCopy {
  light: string;
  dark: string;
}

const svgUrl = (svg: string): string =>
  `data:image/svg+xml,${encodeURIComponent(svg)}`;

const launchNest = (colors: {
  background: string;
  border: string;
  tile: string;
  label: string;
  name: string;
}): string =>
  // The official badge embeds a 20 KB font. textLength keeps its proportions.
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="590" height="150" viewBox="0 0 590 150">
<rect x=".75" y=".75" width="588.5" height="148.5" rx="28" fill="${colors.background}" stroke="${colors.border}"/>
<rect x="41" y="27" width="96" height="96" rx="22" fill="#F0F0F0"/>
<rect x="55" y="41" width="31" height="31" rx="5" fill="${colors.tile}"/>
<rect x="92" y="41" width="31" height="31" rx="5" fill="#D8D2C2"/>
<rect x="55" y="78" width="31" height="31" rx="5" fill="#D8D2C2"/>
<rect x="92" y="78" width="31" height="31" rx="5" fill="#FFA42A"/>
<rect x="163" y="31" width="1" height="88" fill="${colors.border}"/>
<g font-family="Verdana, 'DejaVu Sans', sans-serif" font-weight="700">
<text x="273" y="55" font-size="15" textLength="165" fill="${colors.label}">FEATURED ON</text>
<text x="190" y="105" font-size="38" textLength="201" lengthAdjust="spacingAndGlyphs" fill="${colors.name}">LAUNCH</text>
<text x="393" y="105" font-size="38" textLength="128" lengthAdjust="spacingAndGlyphs" fill="#FFA42A">NEST</text>
</g>
</svg>`);

export const LAUNCHNEST_COPY: BadgeCopy = {
  light: launchNest({
    background: "#F7F6F4",
    border: "#E5E0D2",
    tile: "#000000",
    label: "#a39c8a",
    name: "#181A20",
  }),
  dark: launchNest({
    background: "#181A20",
    border: "#3a3d47",
    tile: "#181A20",
    label: "#8a8f9a",
    name: "#F7F3EA",
  }),
};

const anotherDirectory = (colors: {
  background: string;
  border: string;
  label: string;
  name: string;
}): string =>
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="214" height="48" viewBox="0 0 214 48">
<rect x=".5" y=".5" width="213" height="47" rx="12" fill="${colors.background}" stroke="${colors.border}"/>
<g transform="translate(11 11)">
<rect width="26" height="26" rx="8" fill="#FFE45C"/>
<rect x="6" y="7" width="14" height="3" rx="1.5" fill="#141413"/>
<rect x="6" y="11.5" width="10" height="3" rx="1.5" fill="#141413"/>
<rect x="6" y="16" width="6" height="3" rx="1.5" fill="#141413"/>
</g>
<g font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif">
<text x="47" y="20" fill="${colors.label}" font-size="8.5" font-weight="700" letter-spacing="0.9">LISTED ON</text>
<text x="46.5" y="36.5" fill="${colors.name}" font-size="16.5" font-weight="800" letter-spacing="-0.3">Another Directory</text>
</g>
</svg>`);

export const ANOTHER_DIRECTORY_COPY: BadgeCopy = {
  light: anotherDirectory({
    background: "#FFFFFF",
    border: "#CDC9C0",
    label: "#64615B",
    name: "#141413",
  }),
  dark: anotherDirectory({
    background: "#141413",
    border: "#3A3834",
    label: "#A8A49C",
    name: "#FBFAF8",
  }),
};
