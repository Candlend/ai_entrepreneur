interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: React.ReactNode;
}

export function ProgressRing({
  percentage,
  size = 200,
  strokeWidth = 16,
  color = "hsl(220, 98%, 61%)",
  label,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  // Determine color based on percentage
  let progressColor = color;
  if (percentage < 50) {
    progressColor = "hsl(142, 71%, 45%)"; // Green
  } else if (percentage < 80) {
    progressColor = "hsl(43, 96%, 56%)"; // Yellow
  } else if (percentage < 100) {
    progressColor = "hsl(32, 95%, 44%)"; // Orange
  } else {
    progressColor = "hsl(0, 84%, 60%)"; // Red
  }

  return (
    <div data-testid="progress-ring" className="relative inline-flex items-center justify-center">
      <svg
        data-testid="ring-visual"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="hsl(var(--muted))"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      {label && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {label}
        </div>
      )}
    </div>
  );
}
