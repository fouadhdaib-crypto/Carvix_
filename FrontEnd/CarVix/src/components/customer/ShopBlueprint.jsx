import "./shopBlueprint.css";

function Wheel({ x }) {
  return (
    <g transform={`translate(${x} 148)`}>
      <circle r="53" strokeWidth="2.5" />
      <circle r="49" strokeDasharray="2 3" />
      <circle r="42" strokeWidth="2" />
      <circle r="38" />
      <circle r="29" stroke="var(--trace)" />
      <circle r="25" strokeDasharray="1 5" strokeWidth="3" />
      <path
        d="M22 -18 Q36 -14 30 12 L21 15 Z"
        fill="var(--trace)"
        stroke="none"
      />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M-4 -9 L-14 -35 L-9 -37 L0 -16 L9 -37 L14 -35 L4 -9 Z" />
          <circle cy="-7" r="1.5" />
        </g>
      ))}
      <circle r="11" />
      <circle r="4" fill="var(--trace)" />
    </g>
  );
}

export default function ShopBlueprint() {
  return (
    <div className="shop-blueprint" aria-hidden="true">
      <svg
        viewBox="0 0 860 240"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <g className="draft-guides">
          <path d="M0 202 H860 M0 148 H860 M18 25 H820 M38 85 H848 M103 53 V232 M760 54 V232 M178 78 V233 M642 70 V233" />
          <path
            strokeDasharray="13 6 2 6"
            d="M24 109 H840 M310 8 V202 M500 7 V200 M42 168 H833"
          />
          <circle cx="178" cy="148" r="69" />
          <circle cx="642" cy="148" r="69" />
        </g>
        <g stroke="var(--trace)">
          <path d="M103 38 H274 M533 38 H760 M98 43 l10 -10 M755 43 l10 -10 M178 221 H642 M172 227 l12 -12 M636 227 l12 -12 M794 85 V202 M788 91 l12 -12 M788 208 l12 -12" />
          <path d="M310 148 h-13 m6 -7 v14 M499 148 h-13 m6 -7 v14 M48 78 h-14 m7 -7 v14" />
        </g>
        <g className="draft-body">
          <path
            pathLength="1"
            strokeWidth="3"
            d="M68 176 L79 155 L73 143 L85 121 Q129 89 279 80 L363 37 Q393 21 465 25 Q532 26 611 62 L727 75 L749 96 L742 115 L756 133 L748 165 L699 178 C718 58 565 62 585 179 L235 179 C254 61 100 61 121 177 Z"
          />
          <path
            pathLength="1"
            d="M286 81 L371 41 Q412 25 487 36 Q528 42 574 69 Z M308 78 L377 43 L443 36 L429 74 Z M456 36 L441 74 L550 68 L512 44 M431 81 L429 155 L405 168 H280 Q262 122 283 83 M236 101 Q388 85 540 90 L670 75 M241 175 L469 171 L580 142 M446 155 L501 101 L574 95 L526 144 Z"
          />
          <path
            pathLength="1"
            d="M75 144 L109 143 L113 164 L72 168 M87 122 L142 101 L119 127 L79 133 M110 106 L225 94 L281 80 M282 84 L262 69 L275 65 L300 78 M399 98 h19 v4 h-19 Z M704 172 L725 144 L752 136 M742 117 L702 111 L680 93 L747 98 M659 71 L673 59 L753 54 L735 63 L697 66 L700 73"
          />
        </g>
        <g stroke="var(--trace)" strokeWidth="2">
          <path d="M87 124 L127 110 L113 123 L90 128 M694 99 L744 103 M248 174 H434 L531 156 M481 142 L526 103 L558 101 L522 137 Z" />
          <g transform="translate(249 108) skewX(-13)">
            <path d="M0 0 H80 V39 H0 Z M-4 -6 H85 V0 H-4 Z M8 39 V47 H72 V39" />
            {[4, 24, 44, 64].map((x) => (
              <path
                key={x}
                transform={`translate(${x} 0)`}
                d="M0 6 h12 v8 H0 Z M6 14 v15 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0"
              />
            ))}
          </g>
          <path d="M283 104 L248 49 H190 M533 133 L602 45 H688 M340 141 H410 L434 150 H569" />
        </g>
        <Wheel x={178} />
        <Wheel x={642} />
      </svg>
    </div>
  );
}
