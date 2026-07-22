import { BRAND } from '../theme/palette';

/** Hand-built flat-illustration people in the brand's blue/turquoise/purple palette — no external assets/network dependency, no realistic skin tones (figures are brand-colored silhouettes, consistent with the rest of the UI). */

interface IllustrationProps {
  size?: number;
}

/** A person at a desk with a laptop, a floating magnifying glass and chart bars — the search page's welcome header. */
export function SearchHeroIllustration({ size = 130 }: IllustrationProps) {
  return (
    <svg width={size} height={(size * 220) / 240} viewBox="0 0 240 220" fill="none" aria-hidden="true">
      <circle cx="120" cy="108" r="100" fill={BRAND.blue.tint} />

      {/* floating chart bars */}
      <rect x="24" y="82" width="11" height="26" rx="4" fill={BRAND.turquoise.main} />
      <rect x="40" y="66" width="11" height="42" rx="4" fill={BRAND.purple.main} />
      <rect x="56" y="90" width="11" height="18" rx="4" fill={BRAND.orange.main} />

      {/* floating magnifying glass */}
      <circle cx="193" cy="66" r="19" fill="#ffffff" stroke={BRAND.turquoise.main} strokeWidth="6" />
      <line x1="206" y1="79" x2="220" y2="93" stroke={BRAND.turquoise.main} strokeWidth="7" strokeLinecap="round" />

      {/* pink sparkle accent */}
      <path d="M205 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill={BRAND.pink.main} />
      <circle cx="30" cy="50" r="5" fill={BRAND.orange.light} />

      {/* desk */}
      <rect x="30" y="150" width="180" height="12" rx="6" fill={BRAND.indigo.light} />
      <rect x="44" y="162" width="10" height="34" rx="3" fill={BRAND.blue.light} />
      <rect x="186" y="162" width="10" height="34" rx="3" fill={BRAND.blue.light} />

      {/* person torso peeking above the desk */}
      <path
        d="M85 150 V116 Q85 84 120 84 Q155 84 155 116 V150 Z"
        fill={BRAND.blue.main}
      />
      <circle cx="120" cy="60" r="26" fill={BRAND.purple.main} />

      {/* laptop on the desk, in front of the person */}
      <rect x="90" y="112" width="60" height="38" rx="5" fill="#ffffff" stroke={BRAND.purple.main} strokeWidth="3" />
      <rect x="98" y="121" width="20" height="5" rx="2.5" fill={BRAND.turquoise.main} />
      <rect x="98" y="130" width="30" height="5" rx="2.5" fill={BRAND.purple.light} />
      <rect x="98" y="139" width="16" height="5" rx="2.5" fill={BRAND.purple.light} />
      <rect x="82" y="149" width="76" height="7" rx="3.5" fill={BRAND.purple.main} />
    </svg>
  );
}

/** A person shrugging beside an empty open box with a magnifying glass hovering over it — used wherever a search/list comes back with nothing. */
export function EmptyResultsIllustration({ size = 150 }: IllustrationProps) {
  return (
    <svg width={size} height={(size * 220) / 240} viewBox="0 0 240 220" fill="none" aria-hidden="true">
      <circle cx="120" cy="108" r="100" fill={BRAND.blue.tint} />

      {/* empty open box */}
      <path d="M32 145 L58 113 H112 L138 145 Z" fill={BRAND.purple.light} />
      <path
        d="M32 145 H138 V168 Q138 176 130 176 H40 Q32 176 32 168 Z"
        fill={BRAND.purple.tint}
        stroke={BRAND.purple.main}
        strokeWidth="3"
      />

      {/* magnifying glass hovering over the box */}
      <circle cx="85" cy="88" r="15" fill="none" stroke={BRAND.purple.main} strokeWidth="5" />
      <line x1="95" y1="99" x2="105" y2="109" stroke={BRAND.purple.main} strokeWidth="6" strokeLinecap="round" />

      {/* person standing, shrugging */}
      <path
        d="M160 176 V145 Q160 118 185 118 Q210 118 210 145 V176 Z"
        fill={BRAND.blue.main}
      />
      <circle cx="185" cy="98" r="22" fill={BRAND.turquoise.main} />
      <path d="M160 138 Q142 142 138 128" stroke={BRAND.blue.main} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M210 138 Q228 142 232 126" stroke={BRAND.blue.main} strokeWidth="11" strokeLinecap="round" fill="none" />

      {/* orange + pink accent dots */}
      <circle cx="45" cy="60" r="6" fill={BRAND.orange.main} />
      <circle cx="200" cy="45" r="5" fill={BRAND.pink.main} />
    </svg>
  );
}

/** A person pinning a bookmark onto an empty board — used where the saved-queries list is empty. */
export function EmptySavedQueriesIllustration({ size = 150 }: IllustrationProps) {
  return (
    <svg width={size} height={(size * 220) / 240} viewBox="0 0 240 220" fill="none" aria-hidden="true">
      <circle cx="120" cy="108" r="100" fill={BRAND.blue.tint} />

      {/* board */}
      <rect x="34" y="55" width="105" height="132" rx="12" fill="#ffffff" stroke={BRAND.indigo.light} strokeWidth="3" />
      <rect x="50" y="76" width="72" height="10" rx="5" fill={BRAND.blue.tint} />
      <rect x="50" y="97" width="72" height="10" rx="5" fill={BRAND.blue.tint} />
      <rect x="50" y="118" width="46" height="10" rx="5" fill={BRAND.blue.tint} />

      {/* bookmark ribbon on the board */}
      <path d="M96 140 h22 v36 l-11 -9 l-11 9 Z" fill={BRAND.purple.main} />

      {/* person pinning it */}
      <path
        d="M152 190 V158 Q152 130 180 130 Q208 130 208 158 V190 Z"
        fill={BRAND.turquoise.main}
      />
      <circle cx="180" cy="112" r="21" fill={BRAND.purple.main} />
      <path d="M152 152 Q136 148 133 132" stroke={BRAND.turquoise.main} strokeWidth="11" strokeLinecap="round" fill="none" />

      {/* orange + pink accent dots */}
      <circle cx="210" cy="75" r="6" fill={BRAND.orange.main} />
      <circle cx="45" cy="170" r="5" fill={BRAND.pink.main} />
    </svg>
  );
}

/** A person with a speech bubble containing a sparkle — used at the top of the free-text NL query page. */
export function NlQueryHeroIllustration({ size = 130 }: IllustrationProps) {
  return (
    <svg width={size} height={(size * 220) / 240} viewBox="0 0 240 220" fill="none" aria-hidden="true">
      <circle cx="120" cy="108" r="100" fill={BRAND.purple.tint} />

      {/* person, seated (torso only, legs hidden) */}
      <path
        d="M60 190 V158 Q60 128 92 128 Q124 128 124 158 V190 Z"
        fill={BRAND.blue.main}
      />
      <circle cx="92" cy="108" r="24" fill={BRAND.turquoise.main} />

      {/* speech bubble */}
      <path
        d="M130 60 H210 Q220 60 220 70 V108 Q220 118 210 118 H160 L146 132 V118 H130 Q120 118 120 108 V70 Q120 60 130 60 Z"
        fill="#ffffff"
        stroke={BRAND.purple.main}
        strokeWidth="3"
      />
      {/* sparkle inside the bubble */}
      <path
        d="M170 74 L175 86 187 91 175 96 170 108 165 96 153 91 165 86 Z"
        fill={BRAND.purple.main}
      />

      {/* orange + pink accent dots */}
      <circle cx="200" cy="150" r="7" fill={BRAND.orange.main} />
      <circle cx="40" cy="70" r="5" fill={BRAND.pink.main} />
    </svg>
  );
}

/* ---------------------------------------------------------------------- */
/* Home-page-only illustrations — deliberately distinct from the ones     */
/* above (not reused), denser/more detailed, bolder .dark color steps.    */
/* ---------------------------------------------------------------------- */

/** Hero illustration: a person beside a big dashboard screen showing colorful bars and a trend line, with a magnifying glass and sparkle floating nearby — a "data at a glance" scene for the home page's top banner. */
export function HomeHeroIllustration({ size = 280 }: IllustrationProps) {
  return (
    <svg width={size} height={(size * 240) / 300} viewBox="0 0 300 240" fill="none" aria-hidden="true">
      <circle cx="150" cy="120" r="118" fill={BRAND.blue.tint} />

      {/* monitor stand + base */}
      <rect x="140" y="178" width="20" height="16" fill={BRAND.indigo.light} />
      <rect x="115" y="192" width="70" height="10" rx="5" fill={BRAND.indigo.light} />

      {/* monitor screen */}
      <rect x="60" y="55" width="180" height="125" rx="10" fill="#ffffff" stroke={BRAND.blue.dark} strokeWidth="4" />
      <rect x="76" y="140" width="18" height="26" rx="4" fill={BRAND.turquoise.main} />
      <rect x="100" y="120" width="18" height="46" rx="4" fill={BRAND.purple.main} />
      <rect x="124" y="132" width="18" height="34" rx="4" fill={BRAND.orange.main} />
      <rect x="148" y="108" width="18" height="58" rx="4" fill={BRAND.pink.main} />
      <rect x="172" y="126" width="18" height="40" rx="4" fill={BRAND.blue.main} />
      <path
        d="M78 100 L100 84 L124 96 L148 70 L172 82 L196 66"
        stroke={BRAND.purple.dark}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* person, seated in front of the monitor */}
      <path d="M195 194 V162 Q195 134 225 134 Q255 134 255 162 V194 Z" fill={BRAND.blue.dark} />
      <circle cx="225" cy="116" r="23" fill={BRAND.turquoise.dark} />
      <path d="M204 152 Q188 156 184 172" stroke={BRAND.blue.dark} strokeWidth="10" strokeLinecap="round" fill="none" />

      {/* floating magnifying glass */}
      <circle cx="55" cy="45" r="18" fill="#ffffff" stroke={BRAND.turquoise.dark} strokeWidth="6" />
      <line x1="68" y1="58" x2="80" y2="70" stroke={BRAND.turquoise.dark} strokeWidth="7" strokeLinecap="round" />

      {/* sparkle + accent dots */}
      <path d="M255 40 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 Z" fill={BRAND.pink.main} />
      <circle cx="30" cy="150" r="7" fill={BRAND.orange.main} />
    </svg>
  );
}

/** Denser search-feature illustration for the home page card: person + laptop + document stack + filter funnel + magnifying glass. */
export function HomeSearchIllustration({ size = 110 }: IllustrationProps) {
  return (
    <svg width={size} height={(size * 220) / 240} viewBox="0 0 240 220" fill="none" aria-hidden="true">
      <circle cx="120" cy="108" r="100" fill={BRAND.blue.tint} />

      {/* filter funnel */}
      <path d="M26 48 h50 l-18 22 v24 l-14 8 v-32 Z" fill={BRAND.purple.dark} />

      {/* document stack */}
      <rect x="165" y="58" width="50" height="64" rx="6" fill="#ffffff" stroke={BRAND.blue.dark} strokeWidth="3" />
      <rect x="174" y="70" width="32" height="5" rx="2.5" fill={BRAND.blue.light} />
      <rect x="174" y="80" width="32" height="5" rx="2.5" fill={BRAND.blue.light} />
      <rect x="174" y="90" width="20" height="5" rx="2.5" fill={BRAND.blue.light} />

      {/* desk */}
      <rect x="45" y="150" width="150" height="12" rx="6" fill={BRAND.indigo.light} />
      <rect x="56" y="162" width="10" height="30" rx="3" fill={BRAND.blue.light} />
      <rect x="174" y="162" width="10" height="30" rx="3" fill={BRAND.blue.light} />

      {/* person + laptop */}
      <path d="M78 150 V118 Q78 90 108 90 Q138 90 138 118 V150 Z" fill={BRAND.blue.dark} />
      <circle cx="108" cy="72" r="24" fill={BRAND.purple.dark} />
      <rect x="85" y="112" width="56" height="36" rx="5" fill="#ffffff" stroke={BRAND.purple.dark} strokeWidth="3" />
      <rect x="93" y="120" width="18" height="5" rx="2.5" fill={BRAND.turquoise.main} />
      <rect x="93" y="129" width="28" height="5" rx="2.5" fill={BRAND.purple.light} />
      <rect x="77" y="148" width="72" height="6" rx="3" fill={BRAND.purple.dark} />

      {/* magnifying glass */}
      <circle cx="195" cy="150" r="16" fill="#ffffff" stroke={BRAND.turquoise.dark} strokeWidth="6" />
      <line x1="206" y1="161" x2="216" y2="171" stroke={BRAND.turquoise.dark} strokeWidth="6" strokeLinecap="round" />

      <circle cx="200" cy="42" r="6" fill={BRAND.orange.main} />
      <circle cx="32" cy="130" r="5" fill={BRAND.pink.main} />
    </svg>
  );
}

/** Denser saved-queries illustration for the home page card: open binder with multiple bookmark ribbons + a rerun arrow. */
export function HomeSavedQueriesIllustration({ size = 110 }: IllustrationProps) {
  return (
    <svg width={size} height={(size * 220) / 240} viewBox="0 0 240 220" fill="none" aria-hidden="true">
      <circle cx="120" cy="108" r="100" fill={BRAND.purple.tint} />

      <path
        d="M50 60 H190 V180 Q190 188 182 188 H58 Q50 188 50 180 Z"
        fill="#ffffff"
        stroke={BRAND.purple.dark}
        strokeWidth="3"
      />
      <line x1="120" y1="60" x2="120" y2="188" stroke={BRAND.indigo.light} strokeWidth="2" />
      <rect x="62" y="78" width="46" height="6" rx="3" fill={BRAND.purple.tint} />
      <rect x="62" y="92" width="46" height="6" rx="3" fill={BRAND.purple.tint} />
      <rect x="62" y="106" width="30" height="6" rx="3" fill={BRAND.purple.tint} />
      <rect x="132" y="78" width="46" height="6" rx="3" fill={BRAND.purple.tint} />
      <rect x="132" y="92" width="46" height="6" rx="3" fill={BRAND.purple.tint} />

      {/* bookmark ribbons */}
      <path d="M70 50 h16 v30 l-8 -7 l-8 7 Z" fill={BRAND.turquoise.dark} />
      <path d="M96 50 h16 v30 l-8 -7 l-8 7 Z" fill={BRAND.pink.main} />
      <path d="M122 50 h16 v30 l-8 -7 l-8 7 Z" fill={BRAND.orange.main} />

      {/* rerun arrow */}
      <path d="M150 140 a20 20 0 1 1 -6 -14" stroke={BRAND.blue.dark} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M146 118 l8 -4 l2 9 Z" fill={BRAND.blue.dark} />

      <path d="M195 95 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 Z" fill={BRAND.pink.main} />
      <circle cx="40" cy="150" r="6" fill={BRAND.orange.main} />
    </svg>
  );
}

/** Denser NL-query illustration for the home page card: person + speech bubble with question lines, converting via arrow into a structured data grid. */
export function HomeNlQueryIllustration({ size = 110 }: IllustrationProps) {
  return (
    <svg width={size} height={(size * 220) / 240} viewBox="0 0 240 220" fill="none" aria-hidden="true">
      <circle cx="120" cy="108" r="100" fill={BRAND.turquoise.tint} />

      <path d="M35 195 V163 Q35 133 67 133 Q99 133 99 163 V195 Z" fill={BRAND.blue.dark} />
      <circle cx="67" cy="113" r="24" fill={BRAND.turquoise.dark} />

      <path
        d="M110 55 H210 Q220 55 220 65 V108 Q220 118 210 118 H165 L150 133 V118 H110 Q100 118 100 108 V65 Q100 55 110 55 Z"
        fill="#ffffff"
        stroke={BRAND.purple.dark}
        strokeWidth="3"
      />
      <rect x="115" y="70" width="70" height="6" rx="3" fill={BRAND.purple.light} />
      <rect x="115" y="83" width="50" height="6" rx="3" fill={BRAND.purple.light} />

      <path d="M188 128 q10 12 24 12" stroke={BRAND.purple.dark} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M206 136 l8 4 l-6 6 Z" fill={BRAND.purple.dark} />

      {/* structured data grid */}
      <rect x="150" y="150" width="70" height="45" rx="6" fill="#ffffff" stroke={BRAND.blue.dark} strokeWidth="3" />
      <line x1="150" y1="165" x2="220" y2="165" stroke={BRAND.blue.light} strokeWidth="2" />
      <line x1="150" y1="180" x2="220" y2="180" stroke={BRAND.blue.light} strokeWidth="2" />
      <line x1="185" y1="150" x2="185" y2="195" stroke={BRAND.blue.light} strokeWidth="2" />

      <path d="M175 68 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill={BRAND.orange.main} />
      <circle cx="30" cy="70" r="6" fill={BRAND.pink.main} />
    </svg>
  );
}
