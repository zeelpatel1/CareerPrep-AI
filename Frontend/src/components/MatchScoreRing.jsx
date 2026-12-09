export default function MatchScoreRing({ score = 0 }) {
  const safeScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)))
  const radius = 44
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (safeScore / 100) * circumference

  let strokeColor = 'var(--crimson)'
  if (safeScore >= 75) {
    strokeColor = 'var(--emerald)'
  } else if (safeScore >= 50) {
    strokeColor = 'var(--amber)'
  }

  return (
    <div className="score-ring-box" aria-label={`Match score ${safeScore} out of 100`}>
      <svg width="112" height="112" viewBox="0 0 112 112">
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth="9"
        />
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <div className="score-ring-label">
        <span className="score-ring-value">{safeScore}%</span>
        <span className="score-ring-caption">Match</span>
      </div>
    </div>
  )
}
