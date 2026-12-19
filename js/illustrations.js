/* ==========================================================================
   RoadSense — RoadQuest Custom SVG Icons & Malaysian-Inspired Illustrations
   Cohesive editorial vector art: left-hand traffic, warm natural palette,
   vehicle-aware scenario scenes, personality emblems, and animated hero road.
   ========================================================================== */

const RQ_ICONS = {
  brand: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M5 19L9 5h6l4 14"/>
    <path d="M12 8v2.5M12 14v2.5"/>
    <circle cx="12" cy="4" r="1.2" fill="currentColor" stroke="none"/>
  </svg>`,

  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>`,
  arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>`,
  checkCircle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>`,
  info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="1" fill="currentColor" stroke="none"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M4 19h16"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 10-2.3 5.6"/><path d="M20 4v7h-7"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>`,
  chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16"/><rect x="6" y="11" width="3" height="8" rx="1"/><rect x="11" y="7" width="3" height="12" rx="1"/><rect x="16" y="4" width="3" height="15" rx="1"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M3 19a6 6 0 0112 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14a4.5 4.5 0 014 4.5"/></svg>`,
  fileText: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l5 5v13a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>`,
  database: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13a1 1 0 001 1h8a1 1 0 001-1l1-13"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  panelLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/></svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>`,
  printer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V4h12v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/></svg>`,
  car: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15l1.5-5a2 2 0 011.9-1.4h9.2a2 2 0 011.9 1.4L20 15"/><rect x="3" y="14" width="18" height="5" rx="2"/><circle cx="7" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/></svg>`,
  motorcycle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l4-6h4l4 6"/><path d="M13 8h3l1 3"/><path d="M9 11l-2-2"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
  qr: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2"/></svg>`,

  /* Five Driving Personality Custom SVG Icons */
  defensive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6l7-3z"/>
    <path d="M9 12l2 2 4-4"/>
  </svg>`,
  riskTaker: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3l9 16H3L12 3z"/>
    <path d="M12 9v4"/>
    <circle cx="12" cy="16" r="0.9" fill="currentColor" stroke="none"/>
  </svg>`,
  aggressive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>
  </svg>`,
  speeder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 17a8 8 0 1116 0"/>
    <path d="M12 15l4-5"/>
    <circle cx="12" cy="15" r="1.5" fill="currentColor"/>
    <path d="M6 17h2M16 17h2"/>
  </svg>`,
  cautious: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9"/>
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>
  </svg>`
};

function getRQIcon(name, cls) {
  const svg = RQ_ICONS[name] || RQ_ICONS.compass;
  return `<span class="${cls || "icon"}">${svg}</span>`;
}

/* ==========================================================================
   SMALL VEHICLE SPRITES (Used in progress road & vehicle selector cards)
   ========================================================================== */
function getMiniVehicleSVG(vehicleType) {
  if (vehicleType === "motorcycle") {
    return `<svg viewBox="0 0 64 38" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="14" cy="27" r="7.5" fill="#202B27"/>
      <circle cx="14" cy="27" r="3.5" fill="#E3EDE3"/>
      <circle cx="50" cy="27" r="7.5" fill="#202B27"/>
      <circle cx="50" cy="27" r="3.5" fill="#E3EDE3"/>
      <path d="M14 27L24 18H38L49 27" stroke="#183D36" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M22 17C26 14 34 14 39 17L44 13H49" stroke="#FFB648" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="30" cy="9" r="4.5" fill="#183D36"/>
      <path d="M29 14L35 18L42 15" stroke="#183D36" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="53" cy="17" r="2.5" fill="#FFB648"/>
    </svg>`;
  }
  if (vehicleType === "both") {
    return `<svg viewBox="0 0 76 42" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4" y="16" width="38" height="14" rx="5" fill="#183D36"/>
      <path d="M11 16L16 8H31L36 16H11Z" fill="#25564D"/>
      <rect x="16" y="10" width="8" height="5" rx="1.5" fill="#E3EDE3"/>
      <rect x="26" y="10" width="7" height="5" rx="1.5" fill="#E3EDE3"/>
      <circle cx="13" cy="30" r="4.5" fill="#202B27"/><circle cx="13" cy="30" r="2" fill="#F8F7F2"/>
      <circle cx="33" cy="30" r="4.5" fill="#202B27"/><circle cx="33" cy="30" r="2" fill="#F8F7F2"/>
      <circle cx="51" cy="30" r="4.5" fill="#202B27"/><circle cx="51" cy="30" r="2" fill="#F8F7F2"/>
      <circle cx="68" cy="30" r="4.5" fill="#202B27"/><circle cx="68" cy="30" r="2" fill="#F8F7F2"/>
      <path d="M51 30L56 22H63L68 30" stroke="#FFB648" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="58" cy="15" r="3" fill="#183D36"/>
    </svg>`;
  }
  // Default: friendly forest-green compact sedan
  return `<svg viewBox="0 0 68 38" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="6" y="16" width="54" height="14" rx="6" fill="#183D36"/>
    <path d="M15 16L22 7H43L51 16H15Z" fill="#265A50"/>
    <path d="M23 9.5H32V15H19L23 9.5Z" fill="#E3EDE3"/>
    <path d="M34 9.5H42L47 15H34V9.5Z" fill="#E3EDE3"/>
    <rect x="55" y="19" width="5" height="3.5" rx="1.5" fill="#FFB648"/>
    <rect x="6" y="19" width="3.5" height="3.5" rx="1" fill="#EF4444"/>
    <circle cx="19" cy="30" r="5.5" fill="#202B27"/>
    <circle cx="19" cy="30" r="2.5" fill="#F8F7F2"/>
    <circle cx="48" cy="30" r="5.5" fill="#202B27"/>
    <circle cx="48" cy="30" r="2.5" fill="#F8F7F2"/>
  </svg>`;
}

/* ==========================================================================
   LANDING PAGE ANIMATED MALAYSIAN ROAD LANDSCAPE
   ========================================================================== */
function getHeroRoadLandscapeSVG() {
  return `<svg viewBox="0 0 560 360" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Animated Malaysian-inspired road landscape with illustrated cars and a motorcycle moving gently through tropical hills">
    <defs>
      <linearGradient id="rqSky" x1="0" y1="0" x2="0" y2="210" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#DCEEE3"/>
        <stop offset="100%" stop-color="#F8F7F2"/>
      </linearGradient>
      <clipPath id="rqSceneClip">
        <rect width="560" height="360" rx="18"/>
      </clipPath>
    </defs>

    <g clip-path="url(#rqSceneClip)">
      <!-- Sky -->
      <rect width="560" height="360" fill="url(#rqSky)"/>

      <!-- Warm Sun -->
      <circle cx="458" cy="68" r="30" fill="#FFB648" opacity="0.9"/>
      <circle cx="458" cy="68" r="44" fill="#FFB648" opacity="0.22"/>

      <!-- Drifting Clouds -->
      <g class="anim-cloud-slow" opacity="0.9">
        <rect x="64" y="48" width="74" height="20" rx="10" fill="#FFFFFF"/>
        <circle cx="88" cy="48" r="14" fill="#FFFFFF"/>
        <circle cx="112" cy="46" r="11" fill="#FFFFFF"/>

        <rect x="260" y="36" width="66" height="17" rx="8.5" fill="#FFFFFF"/>
        <circle cx="284" cy="36" r="12" fill="#FFFFFF"/>
      </g>

      <!-- Distant Tropical Hills -->
      <path d="M-20 210 Q110 118 250 185 T580 165 L580 230 L-20 230 Z" fill="#C9DEC9"/>
      <path d="M-20 225 Q160 155 340 198 T580 188 L580 245 L-20 245 Z" fill="#A9C8B2"/>

      <!-- Stylized KL / Malaysian Horizon Silhouette (subtle) -->
      <g fill="#8BB09A" opacity="0.65">
        <rect x="196" y="128" width="10" height="62" rx="2"/>
        <rect x="214" y="128" width="10" height="62" rx="2"/>
        <rect x="205" y="152" width="10" height="4"/>
        <path d="M201 116 L201 128 M219 116 L219 128" stroke="#8BB09A" stroke-width="2"/>
        <rect x="234" y="146" width="14" height="44" rx="2"/>
        <rect x="174" y="152" width="16" height="38" rx="2"/>
      </g>

      <!-- Malaysian Green Expressway Signboard -->
      <g transform="translate(362, 134)">
        <rect x="34" y="34" width="4" height="48" fill="#52695E"/>
        <rect x="86" y="34" width="4" height="48" fill="#52695E"/>
        <rect x="0" y="0" width="124" height="38" rx="6" fill="#183D36" stroke="#FFFFFF" stroke-width="2"/>
        <rect x="8" y="8" width="32" height="12" rx="3" fill="#FFB648"/>
        <text x="24" y="17" text-anchor="middle" fill="#183D36" font-family="Plus Jakarta Sans, sans-serif" font-size="8" font-weight="800">E2</text>
        <text x="48" y="17" fill="#FFFFFF" font-family="DM Sans, sans-serif" font-size="8.5" font-weight="700">ROADSENSE</text>
        <text x="48" y="29" fill="#C9E2D4" font-family="DM Sans, sans-serif" font-size="7.5">30 CHECKPOINTS</text>
      </g>

      <!-- Roadside Trees -->
      <g>
        <rect x="44" y="182" width="6" height="34" rx="3" fill="#6F5B48"/>
        <circle cx="47" cy="174" r="19" fill="#3B6E5C"/>
        <circle cx="58" cy="180" r="13" fill="#2A5848"/>

        <rect x="114" y="188" width="5" height="28" rx="2.5" fill="#6F5B48"/>
        <circle cx="116" cy="179" r="15" fill="#4D826D"/>

        <rect x="512" y="180" width="6" height="36" rx="3" fill="#6F5B48"/>
        <circle cx="515" cy="170" r="20" fill="#2E6150"/>
        <circle cx="502" cy="178" r="14" fill="#3E7662"/>
      </g>

      <!-- Green Verge -->
      <rect x="0" y="210" width="560" height="24" fill="#95BA9E"/>

      <!-- Asphalt Dual-Lane Road (Malaysian Left-Hand Traffic) -->
      <rect x="0" y="226" width="560" height="102" fill="#364640"/>
      <!-- Top & bottom kerb lines -->
      <rect x="0" y="226" width="560" height="4" fill="#E9EDE8"/>
      <rect x="0" y="324" width="560" height="4" fill="#E9EDE8"/>
      <!-- Center dashed lane divider -->
      <line x1="0" y1="277" x2="560" y2="277" stroke="#FFB648" stroke-width="3" stroke-dasharray="18 14"/>

      <!-- Foreground Grass Strip -->
      <rect x="0" y="328" width="560" height="32" fill="#82AC8E"/>

      <!-- Animated Vehicle 1: Oncoming Sedan (Upper Lane, moving Right -> Left) -->
      <g class="anim-car-return">
        <g transform="translate(0, 232)">
          <rect x="8" y="13" width="62" height="15" rx="6" fill="#E3EDE3" stroke="#183D36" stroke-width="1.5"/>
          <path d="M18 13L25 4H47L55 13H18Z" fill="#FFFFFF" stroke="#183D36" stroke-width="1.5"/>
          <rect x="26" y="6.5" width="9" height="5.5" rx="1.5" fill="#B8D2C5"/>
          <rect x="38" y="6.5" width="9" height="5.5" rx="1.5" fill="#B8D2C5"/>
          <rect x="8" y="16" width="5" height="3.5" rx="1" fill="#FFB648"/>
          <circle cx="22" cy="28" r="5.5" fill="#202B27"/><circle cx="22" cy="28" r="2.2" fill="#F8F7F2"/>
          <circle cx="56" cy="28" r="5.5" fill="#202B27"/><circle cx="56" cy="28" r="2.2" fill="#F8F7F2"/>
        </g>
      </g>

      <!-- Animated Vehicle 2: Forest Green Car (Lower Left-Hand Lane, moving Left -> Right) -->
      <g class="anim-car-forward">
        <g transform="translate(0, 282)">
          <ellipse cx="42" cy="34" rx="34" ry="4" fill="#202B27" opacity="0.28"/>
          <rect x="6" y="13" width="72" height="17" rx="7" fill="#183D36"/>
          <path d="M18 13L27 3H51L61 13H18Z" fill="#25564D"/>
          <path d="M28 5.5H38V12H23L28 5.5Z" fill="#E3EDE3"/>
          <path d="M40 5.5H50L56 12H40V5.5Z" fill="#E3EDE3"/>
          <rect x="72" y="17" width="6" height="4" rx="1.5" fill="#FFB648"/>
          <rect x="6" y="17" width="4" height="4" rx="1" fill="#EF4444"/>
          <circle cx="23" cy="30" r="6" fill="#202B27"/><circle cx="23" cy="30" r="2.6" fill="#F8F7F2"/>
          <circle cx="60" cy="30" r="6" fill="#202B27"/><circle cx="60" cy="30" r="2.6" fill="#F8F7F2"/>
        </g>
      </g>

      <!-- Animated Vehicle 3: Amber Motorcycle Rider (Lower Lane, moving Left -> Right) -->
      <g class="anim-moto-forward">
        <g transform="translate(0, 287)">
          <ellipse cx="26" cy="29" rx="22" ry="3.5" fill="#202B27" opacity="0.25"/>
          <circle cx="10" cy="23" r="6.5" fill="#202B27"/><circle cx="10" cy="23" r="2.8" fill="#E3EDE3"/>
          <circle cx="42" cy="23" r="6.5" fill="#202B27"/><circle cx="42" cy="23" r="2.8" fill="#E3EDE3"/>
          <path d="M10 23L19 14H31L42 23" stroke="#FFB648" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M31 14L37 9H41" stroke="#183D36" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="24" cy="6.5" r="4" fill="#183D36"/>
          <path d="M23 11L29 15L36 12" stroke="#183D36" stroke-width="2.8" stroke-linecap="round"/>
        </g>
      </g>
    </g>
  </svg>`;
}

/* ==========================================================================
   THREE-STEP "HOW IT WORKS" MINI ILLUSTRATIONS
   ========================================================================== */
function getHowItWorksIllustration(stepNum) {
  if (stepNum === 1) {
    return `<svg viewBox="0 0 220 100" fill="none" aria-hidden="true">
      <rect x="20" y="16" width="180" height="68" rx="14" fill="#FFFFFF" stroke="#DCE3DC" stroke-width="1.5"/>
      <circle cx="56" cy="50" r="18" fill="#E3EDE3"/>
      <circle cx="56" cy="45" r="6" fill="#183D36"/>
      <path d="M44 61c2.5-6 21.5-6 24 0" fill="#183D36"/>
      <rect x="86" y="34" width="90" height="8" rx="4" fill="#183D36" opacity="0.85"/>
      <rect x="86" y="48" width="64" height="7" rx="3.5" fill="#C5D1C7"/>
      <rect x="86" y="61" width="44" height="10" rx="5" fill="#FFB648"/>
    </svg>`;
  }
  if (stepNum === 2) {
    return `<svg viewBox="0 0 220 100" fill="none" aria-hidden="true">
      <rect x="14" y="54" width="192" height="22" rx="11" fill="#364640"/>
      <line x1="26" y1="65" x2="194" y2="65" stroke="#FFB648" stroke-width="2" stroke-dasharray="8 8"/>
      <circle cx="44" cy="42" r="8" fill="#183D36"/><path d="M41 42l2 2 4-4" stroke="#FFF" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="94" cy="42" r="8" fill="#183D36"/><path d="M91 42l2 2 4-4" stroke="#FFF" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="144" cy="42" r="9.5" fill="#FFB648" stroke="#183D36" stroke-width="2"/>
      <circle cx="186" cy="42" r="7" fill="#FFFFFF" stroke="#C5D1C7" stroke-width="2"/>
      <rect x="128" y="16" width="32" height="14" rx="5" fill="#183D36"/>
      <circle cx="136" cy="30" r="3" fill="#202B27"/><circle cx="152" cy="30" r="3" fill="#202B27"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 220 100" fill="none" aria-hidden="true">
    <circle cx="68" cy="50" r="28" stroke="#E3EDE3" stroke-width="10"/>
    <circle cx="68" cy="50" r="28" stroke="#10b981" stroke-width="10" stroke-dasharray="78 176" stroke-dashoffset="0" transform="rotate(-90 68 50)"/>
    <circle cx="68" cy="50" r="28" stroke="#FFB648" stroke-width="10" stroke-dasharray="44 176" stroke-dashoffset="-78" transform="rotate(-90 68 50)"/>
    <circle cx="68" cy="50" r="28" stroke="#6366f1" stroke-width="10" stroke-dasharray="32 176" stroke-dashoffset="-122" transform="rotate(-90 68 50)"/>
    <rect x="116" y="28" width="76" height="9" rx="4.5" fill="#183D36"/>
    <rect x="116" y="45" width="58" height="7" rx="3.5" fill="#10b981"/>
    <rect x="116" y="59" width="44" height="7" rx="3.5" fill="#FFB648"/>
    <rect x="116" y="73" width="66" height="7" rx="3.5" fill="#6366f1" opacity="0.65"/>
  </svg>`;
}

/* ==========================================================================
   8 MALAYSIAN-INSPIRED ROAD SCENARIO ILLUSTRATIONS (LEFT-HAND TRAFFIC)
   Adapts user's decorative vehicle (car / motorcycle) neutrally.
   ========================================================================== */
function userVehicleOnRoad(vehicleType, x, y, scale) {
  const s = scale || 1;
  if (vehicleType === "motorcycle") {
    return `<g transform="translate(${x}, ${y}) scale(${s})">
      <ellipse cx="26" cy="30" rx="22" ry="3.5" fill="#202B27" opacity="0.22"/>
      <circle cx="10" cy="23" r="6.5" fill="#202B27"/><circle cx="10" cy="23" r="2.8" fill="#E3EDE3"/>
      <circle cx="42" cy="23" r="6.5" fill="#202B27"/><circle cx="42" cy="23" r="2.8" fill="#E3EDE3"/>
      <path d="M10 23L19 14H31L42 23" stroke="#183D36" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M29 14L36 9H41" stroke="#FFB648" stroke-width="3" stroke-linecap="round"/>
      <circle cx="24" cy="6.5" r="4.2" fill="#183D36"/>
      <path d="M23 11L29 15L35 12" stroke="#183D36" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="44" cy="15" r="2.5" fill="#FFB648"/>
    </g>`;
  }
  return `<g transform="translate(${x}, ${y}) scale(${s})">
    <ellipse cx="38" cy="31" rx="34" ry="4" fill="#202B27" opacity="0.22"/>
    <rect x="4" y="13" width="68" height="15" rx="6.5" fill="#183D36"/>
    <path d="M15 13L23 4H46L56 13H15Z" fill="#25564D"/>
    <path d="M24 6H34V12H20L24 6Z" fill="#E3EDE3"/>
    <path d="M36 6H45L51 12H36V6Z" fill="#E3EDE3"/>
    <rect x="66" y="16" width="6" height="4" rx="1.5" fill="#FFB648"/>
    <rect x="4" y="16" width="4" height="4" rx="1" fill="#EF4444"/>
    <circle cx="19" cy="28" r="5.5" fill="#202B27"/><circle cx="19" cy="28" r="2.4" fill="#F8F7F2"/>
    <circle cx="55" cy="28" r="5.5" fill="#202B27"/><circle cx="55" cy="28" r="2.4" fill="#F8F7F2"/>
  </g>`;
}

function neutralOtherCar(x, y, fill) {
  const body = fill || "#D5E0D8";
  return `<g transform="translate(${x}, ${y})">
    <ellipse cx="35" cy="30" rx="30" ry="3.8" fill="#202B27" opacity="0.2"/>
    <rect x="4" y="13" width="62" height="14" rx="6" fill="${body}" stroke="#4E6359" stroke-width="1.3"/>
    <path d="M14 13L21 5H43L52 13H14Z" fill="#FFFFFF" stroke="#4E6359" stroke-width="1.3"/>
    <rect x="22" y="7" width="9" height="5" rx="1.2" fill="#C4D6CC"/>
    <rect x="33" y="7" width="9" height="5" rx="1.2" fill="#C4D6CC"/>
    <circle cx="18" cy="27" r="5" fill="#202B27"/><circle cx="18" cy="27" r="2.2" fill="#F8F7F2"/>
    <circle cx="51" cy="27" r="5" fill="#202B27"/><circle cx="51" cy="27" r="2.2" fill="#F8F7F2"/>
  </g>`;
}

function getScenarioIllustration(qid, cosmeticVehicle) {
  const v = cosmeticVehicle === "motorcycle" ? "motorcycle" : "car";

  const scenes = {
    // Q1: Amber traffic light at a Malaysian intersection
    q1: `<svg viewBox="0 0 600 185" fill="none" role="img" aria-label="Road intersection with an illuminated amber traffic light ahead">
      <rect width="600" height="185" fill="#EBF3EC"/>
      <path d="M0 116 Q160 88 330 108 T600 100 L600 130 L0 130 Z" fill="#C9DEC9"/>
      <!-- Road & Intersection -->
      <rect x="0" y="114" width="600" height="71" fill="#374741"/>
      <line x1="0" y1="150" x2="365" y2="150" stroke="#F8F7F2" stroke-width="2.5" stroke-dasharray="16 12"/>
      <!-- Stop line & zebra crossing -->
      <rect x="368" y="116" width="6" height="67" fill="#FFFFFF"/>
      <g fill="#FFFFFF" opacity="0.85">
        <rect x="386" y="120" width="28" height="8" rx="2"/>
        <rect x="386" y="136" width="28" height="8" rx="2"/>
        <rect x="386" y="152" width="28" height="8" rx="2"/>
        <rect x="386" y="168" width="28" height="8" rx="2"/>
      </g>
      <!-- Traffic Signal Pole (left side for LHT visibility) -->
      <rect x="434" y="42" width="7" height="76" fill="#465A52"/>
      <rect x="421" y="22" width="33" height="66" rx="10" fill="#202B27"/>
      <circle cx="437.5" cy="37" r="7.5" fill="#5A3333"/>
      <circle cx="437.5" cy="55" r="8.5" fill="#FFB648"/>
      <circle cx="437.5" cy="55" r="15" fill="#FFB648" opacity="0.28"/>
      <circle cx="437.5" cy="73" r="7.5" fill="#284A3E"/>
      <!-- User vehicle approaching -->
      ${userVehicleOnRoad(v, 196, 134, 1.05)}
    </svg>`,

    // Q2: Multi-lane Malaysian expressway with 110 km/h speed limit signage
    q2: `<svg viewBox="0 0 600 185" fill="none" role="img" aria-label="Multi-lane highway with a 110 km/h speed limit sign">
      <rect width="600" height="185" fill="#E8F2EC"/>
      <path d="M0 105 Q180 62 390 95 T600 84 L600 118 L0 118 Z" fill="#C4DBC6"/>
      <!-- Highway Gantry Sign -->
      <rect x="394" y="64" width="5" height="54" fill="#52695E"/>
      <rect x="348" y="26" width="98" height="40" rx="7" fill="#183D36" stroke="#FFFFFF" stroke-width="2"/>
      <text x="397" y="43" text-anchor="middle" fill="#FFB648" font-family="Plus Jakarta Sans, sans-serif" font-size="9" font-weight="800">LEBUHRAYA</text>
      <text x="397" y="57" text-anchor="middle" fill="#FFFFFF" font-family="DM Sans, sans-serif" font-size="8.5">KL · 42 KM</text>
      <!-- 110 Speed Limit Sign -->
      <rect x="494" y="66" width="5" height="52" fill="#52695E"/>
      <circle cx="496.5" cy="48" r="21" fill="#FFFFFF" stroke="#DC2626" stroke-width="5"/>
      <text x="496.5" y="53" text-anchor="middle" fill="#202B27" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="800">110</text>
      <!-- Three-lane road -->
      <rect x="0" y="108" width="600" height="77" fill="#374741"/>
      <line x1="0" y1="134" x2="600" y2="134" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="18 14" opacity="0.7"/>
      <line x1="0" y1="160" x2="600" y2="160" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="18 14" opacity="0.7"/>
      ${neutralOtherCar(392, 112, "#D8E4DC")}
      ${userVehicleOnRoad(v, 165, 137, 1.05)}
    </svg>`,

    // Q3: Vehicle preparing to change lanes (turn signal context)
    q3: `<svg viewBox="0 0 600 185" fill="none" role="img" aria-label="Vehicle positioned on a two-lane road preparing to change lanes">
      <rect width="600" height="185" fill="#ECF3EE"/>
      <rect x="0" y="96" width="600" height="89" fill="#374741"/>
      <rect x="0" y="96" width="600" height="4" fill="#E3EDE3"/>
      <line x1="0" y1="140" x2="600" y2="140" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="16 14" opacity="0.8"/>
      <!-- Curved neutral lane-change guide arc -->
      <path d="M286 154 C330 154, 344 122, 396 122" stroke="#FFB648" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>
      <polygon points="396,116 408,122 396,128" fill="#FFB648"/>
      <!-- Amber indicator pulse dots -->
      <circle cx="288" cy="146" r="6" fill="#FFB648" opacity="0.9"/>
      <circle cx="288" cy="146" r="12" fill="#FFB648" opacity="0.28"/>
      <!-- Adjacent lane car slightly behind -->
      ${neutralOtherCar(96, 102, "#D5E1D9")}
      ${userVehicleOnRoad(v, 212, 141, 1.05)}
    </svg>`,

    // Q4: Two vehicles travelling close together (tailgating scenario)
    q4: `<svg viewBox="0 0 600 185" fill="none" role="img" aria-label="Two vehicles travelling close together on a highway">
      <rect width="600" height="185" fill="#EBF2EC"/>
      <path d="M0 108 Q220 75 430 100 T600 94 L600 120 L0 120 Z" fill="#C7DCC8"/>
      <rect x="0" y="108" width="600" height="77" fill="#374741"/>
      <line x1="0" y1="146" x2="600" y2="146" stroke="#FFB648" stroke-width="2.5" stroke-dasharray="16 14"/>
      <!-- Tailgating vehicle close behind -->
      ${neutralOtherCar(206, 139, "#E6B8A2")}
      <!-- Visual closeness indicator lines (neutral) -->
      <path d="M279 148 L286 144 M279 156 L286 156 M279 164 L286 168" stroke="#FFB648" stroke-width="2.2" stroke-linecap="round"/>
      <!-- User vehicle ahead -->
      ${userVehicleOnRoad(v, 294, 138, 1.05)}
    </svg>`,

    // Q5: Vehicles demonstrating following distance
    q5: `<svg viewBox="0 0 600 185" fill="none" role="img" aria-label="Two vehicles travelling in the same lane with a measurable gap between them">
      <rect width="600" height="185" fill="#E9F2EC"/>
      <rect x="0" y="104" width="600" height="81" fill="#374741"/>
      <line x1="0" y1="144" x2="600" y2="144" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="16 14" opacity="0.75"/>
      <!-- User vehicle behind -->
      ${userVehicleOnRoad(v, 142, 138, 1.05)}
      <!-- Neutral distance bracket -->
      <line x1="230" y1="126" x2="386" y2="126" stroke="#FFB648" stroke-width="2" stroke-dasharray="5 5"/>
      <line x1="230" y1="119" x2="230" y2="133" stroke="#FFB648" stroke-width="2"/>
      <line x1="386" y1="119" x2="386" y2="133" stroke="#FFB648" stroke-width="2"/>
      <rect x="274" y="114" width="68" height="22" rx="11" fill="#183D36"/>
      <text x="308" y="128" text-anchor="middle" fill="#FFFFFF" font-family="DM Sans, sans-serif" font-size="10" font-weight="700">GAP</text>
      <!-- Lead vehicle -->
      ${neutralOtherCar(392, 139, "#D5E2DA")}
    </svg>`,

    // Q6: Congested urban traffic
    q6: `<svg viewBox="0 0 600 185" fill="none" role="img" aria-label="Congested multi-lane city road with several vehicles">
      <rect width="600" height="185" fill="#EBF1EC"/>
      <!-- City skyline blocks -->
      <g fill="#C6D9CC">
        <rect x="34" y="42" width="44" height="62" rx="4"/>
        <rect x="92" y="26" width="52" height="78" rx="4"/>
        <rect x="160" y="50" width="38" height="54" rx="4"/>
        <rect x="404" y="34" width="54" height="70" rx="4"/>
        <rect x="472" y="48" width="46" height="56" rx="4"/>
        <rect x="530" y="24" width="40" height="80" rx="4"/>
      </g>
      <rect x="0" y="100" width="600" height="85" fill="#374741"/>
      <line x1="0" y1="142" x2="600" y2="142" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="14 12" opacity="0.75"/>
      <!-- Dense traffic vehicles -->
      ${neutralOtherCar(84, 104, "#CEDCD3")}
      ${neutralOtherCar(262, 104, "#DCE6DF")}
      ${neutralOtherCar(428, 104, "#C5D5CB")}
      ${neutralOtherCar(342, 144, "#D7E2DB")}
      ${neutralOtherCar(482, 144, "#CBD8D0")}
      ${userVehicleOnRoad(v, 162, 143, 1.02)}
    </svg>`,

    // Q7: Driver/rider experiencing a stressful traffic situation
    q7: `<svg viewBox="0 0 600 185" fill="none" role="img" aria-label="Busy late-afternoon traffic scene with clock and rain clouds symbolizing stress">
      <rect width="600" height="185" fill="#EAECE6"/>
      <!-- Overcast clouds -->
      <g fill="#CBD6CE">
        <rect x="62" y="28" width="90" height="22" rx="11"/>
        <circle cx="92" cy="28" r="16"/>
        <circle cx="122" cy="26" r="13"/>
        <rect x="410" y="34" width="102" height="22" rx="11"/>
        <circle cx="445" cy="34" r="16"/>
        <circle cx="478" cy="32" r="14"/>
      </g>
      <!-- Subtle clock icon in sky representing schedule pressure -->
      <g transform="translate(274, 24)">
        <circle cx="26" cy="26" r="22" fill="#FFFFFF" stroke="#183D36" stroke-width="2.5"/>
        <path d="M26 14v12l8 5" stroke="#FFB648" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <!-- Busy road -->
      <rect x="0" y="106" width="600" height="79" fill="#374741"/>
      <line x1="0" y1="145" x2="600" y2="145" stroke="#FFB648" stroke-width="2.5" stroke-dasharray="14 12"/>
      ${neutralOtherCar(376, 139, "#D5DFD8")}
      ${neutralOtherCar(484, 139, "#C6D3CB")}
      ${userVehicleOnRoad(v, 224, 138, 1.05)}
    </svg>`,

    // Q8: Overtaking situation on a two-way road (Malaysian LHT: overtake on the RIGHT)
    q8: `<svg viewBox="0 0 600 185" fill="none" role="img" aria-label="Two-way road with a gentle curve and a slower vehicle ahead in an overtaking scenario">
      <rect width="600" height="185" fill="#E9F2EC"/>
      <path d="M0 102 Q180 68 350 96 T600 84 L600 112 L0 112 Z" fill="#C4DBC6"/>
      <!-- Road -->
      <rect x="0" y="102" width="600" height="83" fill="#374741"/>
      <line x1="0" y1="143" x2="600" y2="143" stroke="#FFB648" stroke-width="2.5" stroke-dasharray="16 14"/>
      <!-- Slower vehicle in left-hand lane -->
      ${neutralOtherCar(334, 144, "#D7E3DB")}
      <!-- Neutral dotted overtaking path arc (moving to right lane in LHT) -->
      <path d="M236 158 C264 158, 272 118, 336 118 C400 118, 412 158, 446 158" stroke="#FFB648" stroke-width="2.6" stroke-dasharray="6 6" fill="none"/>
      <!-- Distant oncoming car in opposite lane -->
      <g transform="translate(494, 107) scale(0.85)">
        <rect x="4" y="13" width="62" height="14" rx="6" fill="#E3EDE3" stroke="#4E6359" stroke-width="1.3"/>
        <path d="M14 13L21 5H43L52 13H14Z" fill="#FFFFFF" stroke="#4E6359" stroke-width="1.3"/>
        <circle cx="18" cy="27" r="5" fill="#202B27"/><circle cx="51" cy="27" r="5" fill="#202B27"/>
      </g>
      ${userVehicleOnRoad(v, 152, 143, 1.04)}
    </svg>`
  };

  // Map 30 workplace assessment questions (numeric or string) to the most relevant scene
  const Q30_SCENE_MAP = {
    1: 'q7', 2: 'q3', 3: 'q1', 4: 'q6', 5: 'q5',
    6: 'q7', 7: 'q8', 8: 'q7', 9: 'q6', 10: 'q7',
    11: 'q4', 12: 'q1', 13: 'q5', 14: 'q4', 15: 'q3',
    16: 'q8', 17: 'q6', 18: 'q1', 19: 'q4', 20: 'q2',
    21: 'q3', 22: 'q3', 23: 'q1', 24: 'q3', 25: 'q6',
    26: 'q8', 27: 'q8', 28: 'q5', 29: 'q7', 30: 'q6'
  };
  const numId = typeof qid === 'number' ? qid : (/^\d+$/.test(String(qid)) ? Number(qid) : null);
  const mappedKey = numId && Q30_SCENE_MAP[numId] ? Q30_SCENE_MAP[numId] : qid;
  return scenes[mappedKey] || scenes.q1;
}

/* ==========================================================================
   FIVE UNIQUE PERSONALITY ILLUSTRATIONS (Results & Landing Explorer)
   ========================================================================== */
function getPersonalityIllustration(key) {
  const art = {
    defensive: `<svg viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <circle cx="90" cy="70" r="56" fill="#10b981" opacity="0.14"/>
      <path d="M90 22l40 16v30c0 27-17 47-40 56-23-9-40-29-40-56V38l40-16z" fill="#FFFFFF" stroke="#10b981" stroke-width="3.5"/>
      <path d="M90 32l31 12v24c0 21-13 36-31 44-18-8-31-23-31-44V44l31-12z" fill="#E3EDE3"/>
      <path d="M74 72l11 11 22-24" stroke="#183D36" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    riskTaker: `<svg viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <circle cx="90" cy="70" r="56" fill="#ef4444" opacity="0.12"/>
      <path d="M36 108 Q90 32 144 108" stroke="#374741" stroke-width="14" stroke-linecap="round" fill="none"/>
      <path d="M36 108 Q90 32 144 108" stroke="#FFB648" stroke-width="2.5" stroke-dasharray="8 8" fill="none"/>
      <polygon points="90,26 116,72 64,72" fill="#FFFFFF" stroke="#ef4444" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M90 43v13" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
      <circle cx="90" cy="63" r="2.8" fill="#ef4444"/>
    </svg>`,
    aggressive: `<svg viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <circle cx="90" cy="70" r="56" fill="#f97316" opacity="0.13"/>
      <rect x="44" y="34" width="92" height="36" rx="18" fill="#FFFFFF" stroke="#f97316" stroke-width="3"/>
      <circle cx="72" cy="36" r="18" fill="#FFFFFF" stroke="#f97316" stroke-width="3"/>
      <circle cx="104" cy="34" r="20" fill="#FFFFFF" stroke="#f97316" stroke-width="3"/>
      <rect x="47" y="37" width="86" height="30" rx="15" fill="#FFFFFF"/>
      <path d="M94 56L76 86h16l-8 30 26-36H93l1-24z" fill="#f97316"/>
    </svg>`,
    speeder: `<svg viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <circle cx="90" cy="70" r="56" fill="#f59e0b" opacity="0.14"/>
      <path d="M40 96a50 50 0 11100 0" stroke="#183D36" stroke-width="10" stroke-linecap="round"/>
      <path d="M40 96a50 50 0 0190-30" stroke="#f59e0b" stroke-width="10" stroke-linecap="round"/>
      <line x1="90" y1="92" x2="124" y2="58" stroke="#183D36" stroke-width="5" stroke-linecap="round"/>
      <circle cx="90" cy="92" r="8" fill="#FFB648" stroke="#183D36" stroke-width="3"/>
      <path d="M36 112h28M74 112h40M122 112h18" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`,
    cautious: `<svg viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <circle cx="90" cy="70" r="56" fill="#0284C7" opacity="0.13"/>
      <circle cx="90" cy="70" r="42" fill="#FFFFFF" stroke="#0284C7" stroke-width="3.5"/>
      <circle cx="90" cy="70" r="28" fill="#E0F2FE" stroke="#0284C7" stroke-width="2" stroke-dasharray="5 5"/>
      <polygon points="108,52 96,76 72,88 84,64" fill="#183D36"/>
      <polygon points="108,52 96,76 84,64" fill="#0284C7"/>
      <circle cx="90" cy="70" r="4.5" fill="#FFB648"/>
    </svg>`
  };
  // V4 4-profile IDs + backward aliases
  const aliases = {
    'defensive': art.defensive,
    'rule-compliant': art.cautious,
    'distracted-reactive': art.speeder,
    'risk-taker': art.riskTaker,
    'safety-conscious': art.cautious,
    'situational': art.speeder,
    'risk-taking': art.riskTaker,
    'high-risk': art.aggressive
  };
  return art[key] || aliases[key] || art.defensive;
}

const RQ_CLASS_ICONS = {
  'defensive': 'defensive',
  'rule-compliant': 'cautious',
  'distracted-reactive': 'compass',
  'risk-taker': 'riskTaker',
  'safety-conscious': 'cautious',
  'situational': 'compass',
  'risk-taking': 'riskTaker',
  'high-risk': 'aggressive'
};
