// Numele magazinului: „siliciu”, materialul din care se fac cipurile. Punctele celor trei
// litere i sunt pătrățele portocalii, ca niște cipuri sau LED-uri; unul pâlpâie ușor.
// Folosit mare pe perete (size="hero") și mic în bara de sus.
const LETTERS = ['s', 'i', 'l', 'i', 'c', 'i', 'u']

export function Wordmark({ size = 'hero', as: Tag = 'span' }) {
  let dot = 0
  return (
    <Tag className={`wordmark wordmark-${size}`} aria-label="siliciu">
      <span className="wm-letters" aria-hidden="true">
        {LETTERS.map((l, i) =>
          l === 'i' ? (
            <span key={i} className="wm-i">
              ı<span className={`wm-dot wm-dot-${dot++}`} />
            </span>
          ) : (
            <span key={i}>{l}</span>
          ),
        )}
      </span>
    </Tag>
  )
}
