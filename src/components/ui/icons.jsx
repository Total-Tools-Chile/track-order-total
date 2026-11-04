// Íconos sólidos del diseño que no existen como "Filled" en @ant-design/icons.
const base = {
  width: "1em",
  height: "1em",
  viewBox: "0 0 24 24",
  fill: "currentColor",
  "aria-hidden": true,
  focusable: false
};

export const PersonIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="6.5" r="4.5" />
    <path d="M3.5 22v-3.2C3.5 14.9 7.3 13 12 13s8.5 1.9 8.5 5.8V22z" />
  </svg>
);

export const TruckIcon = () => (
  <svg {...base}>
    <path d="M1 4.5h13.5V17H1z" />
    <path d="M15.5 8h4.2L23 12.6V17h-7.5z" />
    <circle cx="5.5" cy="18" r="2.6" stroke="var(--tt-tile)" strokeWidth="1.4" />
    <circle cx="18.5" cy="18" r="2.6" stroke="var(--tt-tile)" strokeWidth="1.4" />
  </svg>
);

export const BagIcon = () => (
  <svg {...base}>
    <path
      d="M8 9V6.5a4 4 0 0 1 8 0V9"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path d="M5.5 8h13l2 14h-17z" />
  </svg>
);
