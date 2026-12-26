/** Paper stack drawn locally so the first-run guide also works offline. */
export function Illustration() {
  return (
    <svg
      viewBox="0 0 330 200"
      width="330"
      height="200"
      fill="none"
      aria-hidden="true"
      className="illustration"
    >
      <defs>
        <filter id="soft" x="-40%" y="-40%" width="180%" height="200%">
          <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#512983" floodOpacity=".16" />
        </filter>
      </defs>
      <path
        d="M16 158C129 218 262 171 307 99C325 70 301 50 284 73C267 96 294 123 325 122"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="4 7"
        opacity=".48"
      />
      <g filter="url(#soft)">
        <g transform="rotate(-21 112 124)">
          <rect x="65" y="80" width="94" height="88" rx="7" fill="#BDF1D5" />
          <path
            d="M80 104H132M80 116H120M80 128H134"
            stroke="#459076"
            strokeWidth="4"
            strokeLinecap="round"
            opacity=".6"
          />
        </g>
        <g transform="rotate(16 220 103)">
          <rect x="176" y="56" width="90" height="95" rx="7" fill="#D7C5FF" />
          <path
            d="M190 80H248M190 92H239M190 104H243"
            stroke="#8B69D6"
            strokeWidth="4"
            strokeLinecap="round"
            opacity=".68"
          />
        </g>
        <g transform="rotate(-6 160 110)" filter="url(#soft)">
          <path d="M109 46h105q8 0 8 8v86l-28 27h-85q-8 0-8-8V54q0-8 8-8" fill="#FFF19E" />
          <path d="M194 167v-19q0-8 8-8h20" fill="#EDB94A" />
          <path
            d="M122 87q42-5 74 0M122 104q26-3 62 0M122 121q37-3 71 0"
            stroke="#8D5C12"
            strokeWidth="4"
            strokeLinecap="round"
            opacity=".66"
          />
          <path d="M119 104q30-3 67 0" stroke="#F38A78" strokeWidth="13" opacity=".44" />
          <g transform="rotate(37 163 49)">
            <path d="M163 58v23" stroke="#413452" strokeWidth="4" strokeLinecap="round" />
            <path
              d="M147 33q-5-1-5-6q0-6 6-6h30q6 0 6 6q0 5-5 6v12l8 8q4 7-3 7h-42q-7 0-3-7l8-8Z"
              fill="#6641DA"
            />
            <path d="M148 25h27" stroke="white" opacity=".46" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      </g>
      <path
        d="M50 43q1 14 14 15q-13 1-14 15q-1-14-14-15q13-1 14-15ZM265 15q1 9 10 10q-9 1-10 10q-1-9-10-10q9-1 10-10Z"
        fill="currentColor"
      />
      <path d="M98 26l-7-12M83 38l-14-5" stroke="#FE8A83" strokeWidth="4" strokeLinecap="round" />
      <circle cx="274" cy="165" r="5" fill="#F8BD41" />
      <circle cx="17" cy="108" r="4" fill="#83DABC" />
    </svg>
  )
}
