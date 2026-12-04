import { FiStar } from 'react-icons/fi'

const StarRatingInput = ({ value = 0, onChange, disabled = false, label = 'Your rating' }) => (
  <div>
    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#7a6852]">{label}</p>
    <div className="flex gap-1" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value
        return (
          <button
            key={star}
            type="button"
            disabled={disabled}
            onClick={() => onChange(star)}
            className="rounded p-0.5 transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
          >
            <FiStar
              className={`text-2xl ${active ? 'fill-[#B58E5F] text-[#B58E5F]' : 'text-[#d8c6b0]'}`}
              aria-hidden
            />
          </button>
        )
      })}
    </div>
  </div>
)

export default StarRatingInput
