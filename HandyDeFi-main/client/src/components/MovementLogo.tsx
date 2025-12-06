export default function MovementLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 256 256"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Yellow background shape */}
      <rect x="32" y="32" width="192" height="192" fill="#FFD500" rx="20" />
      
      {/* Blue border/accent - Movement network signature */}
      <path
        d="M64 80L80 64M80 64L96 80M96 80L80 96M80 96L64 80M176 80L192 64M192 64L208 80M208 80L192 96M192 96L176 80M64 176L80 160M80 160L96 176M96 176L80 192M80 192L64 176M176 176L192 160M192 160L208 176M208 176L192 192M192 192L176 176"
        stroke="#5B4AE6"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Center movement indicator */}
      <circle cx="128" cy="128" r="16" fill="#5B4AE6" />
      <circle cx="128" cy="128" r="10" fill="#FFD500" />
    </svg>
  );
}
