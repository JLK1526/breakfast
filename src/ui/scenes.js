/**
 * scenes.js：三套营业场景的内联 SVG（含隐藏彩蛋节点）
 * 彩蛋节点统一使用 class="egg" data-action="egg" data-egg="..."；
 * 场景 defs 中的渐变 ID 需各场景独立，避免冲突。
 */

const COMMON_DEFS = `
  <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdd2d4"/><stop offset=".5" stop-color="#dfe2e3"/><stop offset="1" stop-color="#a9b0b3"/></linearGradient>
  <linearGradient id="tableTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0c089"/><stop offset=".5" stop-color="#dfa56a"/><stop offset="1" stop-color="#b87a41"/></linearGradient>
`;
const STREET_TRIM = `
  <linearGradient id="awning" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0807b"/><stop offset="1" stop-color="#d95d59"/></linearGradient>
  <linearGradient id="pillar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2c8378"/><stop offset=".45" stop-color="#4bb5a5"/><stop offset="1" stop-color="#2b7b70"/></linearGradient>
`;

const TABLES = `
  <g>
    <ellipse cx="332" cy="395" rx="120" ry="16" fill="#000" opacity=".12"/>
    <rect x="218" y="300" width="26" height="86" rx="6" fill="#a96f3e" stroke="#8a572e" stroke-width="2"/>
    <rect x="202" y="246" width="58" height="66" rx="8" fill="#cf955c" stroke="#9d6838" stroke-width="3"/>
    <g stroke="#ad7642" stroke-width="2.5"><path d="M212 262 H250 M212 276 H250 M212 290 H250"/></g>
    <ellipse cx="332" cy="330" rx="146" ry="54" fill="url(#tableTop)" stroke="#9d6838" stroke-width="5"/>
    <ellipse cx="332" cy="324" rx="132" ry="44" fill="none" stroke="#fff0cf" stroke-width="2" opacity=".55"/>
    <rect x="322" y="330" width="20" height="72" fill="#a56d3c" stroke="#87572e" stroke-width="2"/>
    <ellipse cx="332" cy="402" rx="46" ry="9" fill="#8f5b30"/>
    <rect x="648" y="300" width="26" height="86" rx="6" fill="#a96f3e" stroke="#8a572e" stroke-width="2"/>
    <rect x="632" y="246" width="58" height="66" rx="8" fill="#cf955c" stroke="#9d6838" stroke-width="3"/>
    <g stroke="#ad7642" stroke-width="2.5"><path d="M642 262 H680 M642 276 H680 M642 290 H680"/></g>
    <ellipse cx="762" cy="330" rx="146" ry="54" fill="url(#tableTop)" stroke="#9d6838" stroke-width="5"/>
    <ellipse cx="762" cy="324" rx="132" ry="44" fill="none" stroke="#fff0cf" stroke-width="2" opacity=".55"/>
    <rect x="752" y="330" width="20" height="72" fill="#a56d3c" stroke="#87572e" stroke-width="2"/>
    <ellipse cx="762" cy="402" rx="46" ry="9" fill="#8f5b30"/>
    <g><ellipse cx="270" cy="314" rx="10" ry="4" fill="#fff7e6" stroke="#d6bfa0" stroke-width="1.5"/><path d="M261 314 L263 325 Q270 328 277 325 L279 314 Z" fill="#fff" stroke="#d6bfa0" stroke-width="1.5"/></g>
    <g><ellipse cx="830" cy="314" rx="10" ry="4" fill="#fff7e6" stroke="#d6bfa0" stroke-width="1.5"/><path d="M821 314 L823 325 Q830 328 837 325 L839 314 Z" fill="#fff" stroke="#d6bfa0" stroke-width="1.5"/></g>
  </g>
`;

const AWNING = `
  <path d="M0 48 H1080 V92 H0 Z" fill="url(#awning)" />
  <path d="M0 92 Q45 118 90 92 Q135 118 180 92 Q225 118 270 92 Q315 118 360 92 Q405 118 450 92 Q495 118 540 92 Q585 118 630 92 Q675 118 720 92 Q765 118 810 92 Q855 118 900 92 Q945 118 990 92 Q1035 118 1080 92 Z" fill="#fff5e6" stroke="#f0d7b6" stroke-width="2"/>
  <g stroke="#d95d59" stroke-width="3" opacity=".45"><path d="M90 92 V108 M270 92 V108 M450 92 V108 M630 92 V108 M810 92 V108 M990 92 V108"/></g>
  <path d="M0 48 H1080" stroke="#ffb3a5" stroke-width="4" opacity=".8"/>
`;

const PILLARS = `
  <path d="M0 0 L88 0 L152 420 L0 420 Z" fill="url(#pillar)" stroke="#246b62" stroke-width="6" />
  <path d="M1080 0 L992 0 L928 420 L1080 420 Z" fill="url(#pillar)" stroke="#246b62" stroke-width="6" />
  <path d="M88 0 L152 420" stroke="#9ee6d5" stroke-width="4" opacity=".5"/>
  <path d="M992 0 L928 420" stroke="#9ee6d5" stroke-width="4" opacity=".5"/>
`;

export const SCENE_SVG = {
  street: `<svg class="scene" viewBox="0 0 1080 720" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8bd7f2"/><stop offset=".6" stop-color="#c9eff8"/><stop offset="1" stop-color="#f4fbec"/></linearGradient>
      <radialGradient id="sunGlow" cx="50%" cy="50%"><stop offset="0" stop-color="#fff7cf" stop-opacity=".95"/><stop offset="1" stop-color="#fff7cf" stop-opacity="0"/></radialGradient>
      <linearGradient id="busG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5e0b8"/><stop offset="1" stop-color="#6cb98a"/></linearGradient>
      <linearGradient id="hedgeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#92d88f"/><stop offset="1" stop-color="#4fa65d"/></linearGradient>
      ${COMMON_DEFS}
      ${STREET_TRIM}
    </defs>
    <rect width="1080" height="720" fill="url(#sky)"/>
    <circle cx="780" cy="90" r="130" fill="url(#sunGlow)"/>
    <g fill="#fff" opacity=".7">
      <ellipse cx="300" cy="72" rx="48" ry="16"/><ellipse cx="332" cy="64" rx="34" ry="18"/><ellipse cx="268" cy="66" rx="28" ry="13"/>
      <ellipse cx="710" cy="128" rx="42" ry="12"/><ellipse cx="738" cy="122" rx="28" ry="14"/>
    </g>
    <g>
      <rect x="0" y="70" width="248" height="205" fill="#f8e9cb" stroke="#e4cfa5" stroke-width="3"/>
      <rect x="0" y="70" width="248" height="18" fill="#d99a79"/>
      <g fill="#9bd8e9" stroke="#fff" stroke-width="5"><rect x="22" y="108" width="54" height="58" rx="6"/><rect x="104" y="108" width="54" height="58" rx="6"/><rect x="186" y="108" width="42" height="58" rx="6"/></g>
      <g stroke="#fff" stroke-width="2.5" opacity=".85"><path d="M49 108 V166 M131 108 V166 M207 108 V166"/></g>
      <rect x="20" y="196" width="208" height="10" rx="3" fill="#e8c58f"/>
      <rect x="832" y="50" width="248" height="225" fill="#f7e3bd" stroke="#e0c595" stroke-width="3"/>
      <rect x="832" y="50" width="248" height="20" fill="#d99a79"/>
      <g fill="#9bd8e9" stroke="#fff" stroke-width="5"><rect x="856" y="96" width="50" height="62" rx="6"/><rect x="936" y="96" width="50" height="62" rx="6"/><rect x="1012" y="96" width="48" height="62" rx="6"/></g>
      <g stroke="#fff" stroke-width="2.5" opacity=".85"><path d="M881 96 V158 M961 96 V158 M1036 96 V158"/></g>
      <rect x="856" y="188" width="204" height="10" rx="3" fill="#e8c58f"/>
      <rect x="390" y="118" width="300" height="120" fill="#f5ebd5" opacity=".55"/>
    </g>
    ${AWNING}
    <path d="M0 248 L1080 248 L1080 408 L0 408 Z" fill="url(#road)"/>
    <path d="M0 248 L1080 248 L1080 262 L0 262 Z" fill="#f3d2af" stroke="#dfb68e" stroke-width="2"/>
    <path d="M0 396 L1080 396 L1080 410 L0 410 Z" fill="#f3d2af" stroke="#dfb68e" stroke-width="2"/>
    <g fill="#fff" opacity=".82">
      <polygon points="112,266 142,266 130,388 90,388"/><polygon points="180,266 210,266 204,388 164,388"/>
      <polygon points="248,266 278,266 278,388 238,388"/><polygon points="802,266 832,266 842,388 802,388"/>
      <polygon points="870,266 900,266 916,388 876,388"/><polygon points="938,266 968,266 990,388 950,388"/>
    </g>
    <g stroke="#fff8dc" stroke-width="4" stroke-dasharray="26 22" opacity=".55"><path d="M470 330 H610"/></g>
    <g stroke="#5a6870" stroke-width="5" fill="none" stroke-linecap="round"><path d="M124 130 V254"/><path d="M124 134 Q124 116 148 116"/><path d="M956 128 V254"/><path d="M956 132 Q956 114 932 114"/></g>
    <circle cx="150" cy="118" r="8" fill="#fff3b8" stroke="#5a6870" stroke-width="3"/>
    <circle cx="930" cy="116" r="8" fill="#fff3b8" stroke="#5a6870" stroke-width="3"/>
    <!-- 彩蛋 1：早班公交 -->
    <g class="egg" data-action="egg" data-egg="street-bus" transform="translate(150,146)">
      <ellipse cx="92" cy="92" rx="92" ry="10" fill="#000" opacity=".14"/>
      <rect x="0" y="0" width="184" height="80" rx="15" fill="url(#busG)" stroke="#4e9c70" stroke-width="3"/>
      <path d="M6 58 H178 V72 Q178 80 168 80 H16 Q6 80 6 72 Z" fill="#e9756e"/>
      <path d="M6 58 H178" stroke="#fff6e6" stroke-width="3"/>
      <g fill="#d9f4fa" stroke="#fff" stroke-width="3"><rect x="14" y="12" width="44" height="36" rx="6"/><rect x="68" y="12" width="44" height="36" rx="6"/><rect x="122" y="12" width="50" height="36" rx="6"/></g>
      <g fill="#fff" opacity=".45"><path d="M18 16 L28 16 L20 44 L16 44 Z M72 16 L82 16 L74 44 L70 44 Z M126 16 L136 16 L128 44 L124 44 Z"/></g>
      <rect x="170" y="62" width="10" height="8" rx="2" fill="#fff1b0"/>
      <circle cx="40" cy="80" r="15" fill="#3b4246" stroke="#242a2d" stroke-width="2"/><circle cx="40" cy="80" r="6" fill="#dfe4e6"/>
      <circle cx="144" cy="80" r="15" fill="#3b4246" stroke="#242a2d" stroke-width="2"/><circle cx="144" cy="80" r="6" fill="#dfe4e6"/>
    </g>
    <g fill="url(#hedgeG)" stroke="#54a763" stroke-width="1.5">
      <circle cx="585" cy="254" r="34"/><circle cx="625" cy="236" r="42"/><circle cx="665" cy="256" r="32"/>
      <circle cx="55" cy="254" r="33"/><circle cx="100" cy="240" r="38"/>
      <circle cx="1008" cy="254" r="34"/><circle cx="1050" cy="240" r="38"/>
    </g>
    <g fill="#ffd9e3" opacity=".9"><circle cx="608" cy="232" r="3"/><circle cx="645" cy="222" r="3.5"/><circle cx="82" cy="232" r="3"/><circle cx="1032" cy="232" r="3"/></g>
    <!-- 彩蛋 3：藏在绿篱里的橘猫 -->
    <g class="egg" data-action="egg" data-egg="street-cat" transform="translate(638,248)">
      <ellipse cx="0" cy="22" rx="17" ry="6" fill="#3f7f49" opacity=".4"/>
      <path d="M-12 20 Q-16 4 -6 0 Q0 -3 6 0 Q16 4 12 20 Z" fill="#f2a653" stroke="#c97c2d" stroke-width="1.5"/>
      <circle cx="0" cy="-6" r="10" fill="#f7b966" stroke="#c97c2d" stroke-width="1.5"/>
      <path d="M-8 -12 L-10 -20 L-2 -14 Z M8 -12 L10 -20 L2 -14 Z" fill="#f2a653" stroke="#c97c2d" stroke-width="1.2"/>
      <circle cx="-3.5" cy="-6" r="1.4" fill="#4a3527"/><circle cx="3.5" cy="-6" r="1.4" fill="#4a3527"/>
      <path d="M-2 -2 Q0 0 2 -2" fill="none" stroke="#8a4a3a" stroke-width="1.2"/>
      <path d="M12 18 Q24 14 20 2" fill="none" stroke="#e09340" stroke-width="4" stroke-linecap="round"/>
    </g>
    <rect x="0" y="310" width="1080" height="110" fill="#f5dcb9"/>
    <g stroke="#e3c295" stroke-width="2" opacity=".65"><path d="M0 344 H1080 M0 380 H1080 M180 310 V344 M420 310 V344 M660 310 V344 M900 310 V344 M90 344 V380 M330 344 V380 M570 344 V380 M810 344 V380"/></g>
    ${TABLES}
    ${PILLARS}
    <g opacity=".9"><circle cx="42" cy="248" r="9" fill="#f6a5b5"/><circle cx="42" cy="248" r="3.5" fill="#ffe27a"/></g>
    <!-- 彩蛋 2：隐藏菜单二维码牌 -->
    <g class="egg" data-action="egg" data-egg="street-qr">
      <rect x="1018" y="220" width="44" height="44" rx="5" fill="#fffdf4" stroke="#e0d6bd" stroke-width="3" transform="rotate(-8 1040 242)"/>
      <g fill="#4a4038" transform="rotate(-8 1040 242)"><rect x="1025" y="227" width="10" height="10"/><rect x="1037" y="227" width="10" height="10"/><rect x="1025" y="239" width="10" height="10"/><rect x="1037" y="239" width="6" height="6"/><rect x="1045" y="247" width="6" height="6"/></g>
    </g>
  </svg>`,

  campus: `<svg class="scene" viewBox="0 0 1080 720" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".55" stop-color="#ffeec8"/><stop offset="1" stop-color="#fff9e8"/></linearGradient>
      <radialGradient id="sunGlow" cx="50%" cy="50%"><stop offset="0" stop-color="#fff4c2" stop-opacity=".95"/><stop offset="1" stop-color="#fff4c2" stop-opacity="0"/></radialGradient>
      <linearGradient id="brick" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e69a75"/><stop offset="1" stop-color="#c97453"/></linearGradient>
      <linearGradient id="hedgeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ed08a"/><stop offset="1" stop-color="#4b9d5b"/></linearGradient>
      ${COMMON_DEFS}
      <linearGradient id="awning" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b34e"/><stop offset="1" stop-color="#d98828"/></linearGradient>
      <linearGradient id="pillar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f7f6c"/><stop offset=".45" stop-color="#4cb39b"/><stop offset="1" stop-color="#286e5f"/></linearGradient>
    </defs>
    <rect width="1080" height="720" fill="url(#sky)"/>
    <circle cx="820" cy="120" r="140" fill="url(#sunGlow)"/>
    <circle cx="820" cy="120" r="40" fill="#fff3be"/>
    <g fill="#fff" opacity=".65"><ellipse cx="280" cy="70" rx="46" ry="14"/><ellipse cx="310" cy="64" rx="30" ry="16"/><ellipse cx="610" cy="145" rx="38" ry="12"/></g>
    <!-- 教学楼 -->
    <rect x="170" y="96" width="740" height="170" rx="6" fill="url(#brick)" stroke="#a85e42" stroke-width="3"/>
    <rect x="160" y="82" width="760" height="22" rx="4" fill="#b85c3f"/>
    <rect x="462" y="60" width="156" height="42" rx="6" fill="#f7ead2" stroke="#c97453" stroke-width="3"/>
    <text x="540" y="89" text-anchor="middle" font-size="22" font-weight="bold" fill="#b85c3f">晨光小学</text>
    <g fill="#c8edf6" stroke="#fff7e6" stroke-width="4">
      <rect x="200" y="124" width="70" height="58" rx="5"/><rect x="300" y="124" width="70" height="58" rx="5"/>
      <rect x="710" y="124" width="70" height="58" rx="5"/><rect x="810" y="124" width="70" height="58" rx="5"/>
    </g>
    <g stroke="#fff7e6" stroke-width="2" opacity=".8"><path d="M235 124 V182 M335 124 V182 M745 124 V182 M845 124 V182"/></g>
    <!-- 校门拱门与彩蛋铜铃 -->
    <rect x="430" y="176" width="220" height="92" rx="10" fill="#f6e3c2" stroke="#b56546" stroke-width="4"/>
    <path d="M450 268 V212 Q540 168 630 212 V268 Z" fill="#dcedf0" stroke="#b56546" stroke-width="4"/>
    <rect x="520" y="208" width="40" height="60" rx="4" fill="#f7ead2" stroke="#b56546" stroke-width="2"/>
    <g class="egg" data-action="egg" data-egg="campus-bell">
      <rect x="516" y="184" width="48" height="44" fill="transparent"/>
      <path d="M540 190 V198" stroke="#8a5b2a" stroke-width="3"/>
      <path d="M530 212 Q532 198 540 198 Q548 198 550 212 Z" fill="#f2c34a" stroke="#b2801d" stroke-width="2"/>
      <circle cx="540" cy="215" r="3" fill="#a87416"/>
    </g>
    ${AWNING}
    <path d="M0 248 L1080 248 L1080 408 L0 408 Z" fill="url(#road)"/>
    <path d="M0 248 L1080 248 L1080 262 L0 262 Z" fill="#f0cfa8" stroke="#d9b489" stroke-width="2"/>
    <path d="M0 396 L1080 396 L1080 410 L0 410 Z" fill="#f0cfa8" stroke="#d9b489" stroke-width="2"/>
    <g fill="#fff" opacity=".75"><path d="M80 300 H150 M170 300 H240 M840 300 H910 M930 300 H1000" stroke="#fff" stroke-width="8"/></g>
    <!-- 梧桐树 -->
    <g>
      <rect x="105" y="228" width="18" height="90" rx="5" fill="#8c5b38"/>
      <circle cx="114" cy="206" r="48" fill="url(#hedgeG)" stroke="#4b9d5b" stroke-width="2"/>
      <circle cx="86" cy="224" r="34" fill="#7cc67e"/><circle cx="146" cy="222" r="32" fill="#8fd68c"/>
      <rect x="956" y="228" width="18" height="90" rx="5" fill="#8c5b38"/>
      <circle cx="965" cy="206" r="48" fill="url(#hedgeG)" stroke="#4b9d5b" stroke-width="2"/>
      <circle cx="936" cy="224" r="34" fill="#7cc67e"/><circle cx="994" cy="222" r="32" fill="#8fd68c"/>
    </g>
    <!-- 彩蛋 2：自行车与车铃 -->
    <g class="egg" data-action="egg" data-egg="campus-bike" transform="translate(760,282)">
      <circle cx="0" cy="26" r="22" fill="none" stroke="#4a555c" stroke-width="4"/>
      <circle cx="88" cy="26" r="22" fill="none" stroke="#4a555c" stroke-width="4"/>
      <path d="M0 26 L34 26 L54 0 L88 26 M34 26 L22 -4 H48 M54 0 L50 -10" fill="none" stroke="#e26b5b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M16 -8 H30" stroke="#4a555c" stroke-width="3" stroke-linecap="round"/>
      <circle cx="44" cy="-10" r="4.5" fill="#ffd24a" stroke="#b5841a" stroke-width="1.5"/>
    </g>
    <!-- 彩蛋 3：公告栏黑板 -->
    <g class="egg" data-action="egg" data-egg="campus-board" transform="translate(195,232)">
      <rect x="0" y="0" width="70" height="56" rx="4" fill="#c98f55" stroke="#9d6838" stroke-width="3"/>
      <rect x="6" y="6" width="58" height="44" rx="2" fill="#2f4b42"/>
      <g stroke="#f6e9c8" stroke-width="2" stroke-linecap="round"><path d="M14 18 H56 M14 28 H46 M14 38 H52"/></g>
      <path d="M14 8 V-14 M56 8 V-14" stroke="#9d6838" stroke-width="4"/>
    </g>
    <rect x="0" y="310" width="1080" height="110" fill="#f3dcba"/>
    <g stroke="#e0c194" stroke-width="2" opacity=".6"><path d="M0 344 H1080 M0 380 H1080 M180 310 V344 M420 310 V344 M660 310 V344 M900 310 V344"/></g>
    ${TABLES}
    ${PILLARS}
    <g opacity=".9"><circle cx="42" cy="248" r="9" fill="#8fd68c"/><circle cx="42" cy="248" r="3.5" fill="#fff0a8"/></g>
  </svg>`,

  night: `<svg class="scene" viewBox="0 0 1080 720" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2a58"/><stop offset=".55" stop-color="#3d437e"/><stop offset="1" stop-color="#7a5487"/></linearGradient>
      <radialGradient id="moonGlow" cx="50%" cy="50%"><stop offset="0" stop-color="#fff4c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff4c4" stop-opacity="0"/></radialGradient>
      <linearGradient id="brick" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b4670"/><stop offset="1" stop-color="#343056"/></linearGradient>
      <linearGradient id="hedgeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7c69"/><stop offset="1" stop-color="#265447"/></linearGradient>
      <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c4256"/><stop offset=".5" stop-color="#4b5268"/><stop offset="1" stop-color="#2c3142"/></linearGradient>
      <linearGradient id="tableTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5ab6a"/><stop offset="1" stop-color="#a86c37"/></linearGradient>
      <linearGradient id="awning" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9534f"/><stop offset="1" stop-color="#a63439"/></linearGradient>
      <linearGradient id="pillar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#19514c"/><stop offset=".45" stop-color="#2b7b70"/><stop offset="1" stop-color="#14413d"/></linearGradient>
    </defs>
    <rect width="1080" height="720" fill="url(#sky)"/>
    <g fill="#fff7d6" opacity=".85"><circle cx="180" cy="72" r="2"/><circle cx="340" cy="112" r="1.6"/><circle cx="470" cy="64" r="2.2"/><circle cx="620" cy="130" r="1.8"/><circle cx="920" cy="70" r="2"/><circle cx="990" cy="138" r="1.5"/></g>
    <!-- 彩蛋 2：许愿月亮 -->
    <g class="egg" data-action="egg" data-egg="night-moon">
      <circle cx="840" cy="118" r="105" fill="url(#moonGlow)"/>
      <circle cx="840" cy="118" r="38" fill="#fff2bd" stroke="#ffe48a" stroke-width="2"/>
      <circle cx="854" cy="108" r="7" fill="#f1dc9c" opacity=".6"/>
      <circle cx="826" cy="132" r="5" fill="#f1dc9c" opacity=".6"/>
    </g>
    <!-- 夜市建筑与暖窗 -->
    <rect x="0" y="70" width="250" height="205" fill="url(#brick)" stroke="#262245" stroke-width="3"/>
    <rect x="830" y="54" width="250" height="221" fill="url(#brick)" stroke="#262245" stroke-width="3"/>
    <g fill="#ffd98a" opacity=".9"><rect x="24" y="116" width="48" height="52" rx="5"/><rect x="104" y="116" width="48" height="52" rx="5"/><rect x="180" y="116" width="42" height="52" rx="5"/><rect x="860" y="104" width="46" height="54" rx="5"/><rect x="938" y="104" width="46" height="54" rx="5"/><rect x="1012" y="104" width="44" height="54" rx="5"/></g>
    <!-- 彩蛋 3：霓虹招牌 -->
    <g class="egg" data-action="egg" data-egg="night-sign">
      <rect x="392" y="118" width="296" height="84" rx="10" fill="#2b2348" stroke="#ff8ac4" stroke-width="5"/>
      <rect x="400" y="126" width="280" height="68" rx="6" fill="none" stroke="#6be3ff" stroke-width="2"/>
      <text x="540" y="172" text-anchor="middle" font-size="38" font-weight="bold" fill="#ffd76a">深夜早餐</text>
    </g>
    ${AWNING}
    <!-- 彩蛋 1：红灯笼串 -->
    <g class="egg" data-action="egg" data-egg="night-lantern">
      <path d="M0 112 Q270 150 540 112 Q810 150 1080 112" fill="none" stroke="#5b3d35" stroke-width="3"/>
      <g fill="#ee5b4c" stroke="#ffcf8a" stroke-width="2">
        <ellipse cx="210" cy="140" rx="17" ry="21"/><ellipse cx="360" cy="146" rx="17" ry="21"/>
        <ellipse cx="720" cy="146" rx="17" ry="21"/><ellipse cx="870" cy="140" rx="17" ry="21"/>
      </g>
      <g stroke="#ffcf8a" stroke-width="2"><path d="M210 161 V174 M360 167 V180 M720 167 V180 M870 161 V174"/></g>
      <g fill="#ffd98a"><rect x="203" y="116" width="14" height="4"/><rect x="353" y="122" width="14" height="4"/><rect x="713" y="122" width="14" height="4"/><rect x="863" y="116" width="14" height="4"/></g>
    </g>
    <path d="M0 248 L1080 248 L1080 408 L0 408 Z" fill="url(#road)"/>
    <path d="M0 248 L1080 248 L1080 262 L0 262 Z" fill="#8a6a5c"/>
    <path d="M0 396 L1080 396 L1080 410 L0 410 Z" fill="#8a6a5c"/>
    <g fill="#ffd98a" opacity=".45"><ellipse cx="124" cy="330" rx="54" ry="24"/><ellipse cx="956" cy="330" rx="54" ry="24"/></g>
    <g stroke="#5a6870" stroke-width="5" fill="none" stroke-linecap="round"><path d="M124 130 V254"/><path d="M124 134 Q124 116 148 116"/><path d="M956 128 V254"/><path d="M956 132 Q956 114 932 114"/></g>
    <circle cx="150" cy="118" r="9" fill="#ffe39a"/><circle cx="930" cy="116" r="9" fill="#ffe39a"/>
    <g fill="url(#hedgeG)" stroke="#265447" stroke-width="1.5">
      <circle cx="585" cy="254" r="34"/><circle cx="625" cy="236" r="42"/><circle cx="665" cy="256" r="32"/>
      <circle cx="55" cy="254" r="33"/><circle cx="100" cy="240" r="38"/>
      <circle cx="1008" cy="254" r="34"/><circle cx="1050" cy="240" r="38"/>
    </g>
    <rect x="0" y="310" width="1080" height="110" fill="#d8b894"/>
    <g stroke="#b8946d" stroke-width="2" opacity=".6"><path d="M0 344 H1080 M0 380 H1080 M180 310 V344 M420 310 V344 M660 310 V344 M900 310 V344"/></g>
    ${TABLES}
    ${PILLARS}
    <g opacity=".9"><circle cx="42" cy="248" r="9" fill="#ff8f6b"/><circle cx="42" cy="248" r="3.5" fill="#ffe27a"/></g>
  </svg>`,
};