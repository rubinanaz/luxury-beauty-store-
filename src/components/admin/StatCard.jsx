import { useEffect, useState } from 'react'
import { animate, motion } from 'framer-motion'
import { TrendingUp } from 'lucide-react'

const CountUp = ({ value, format }) => {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    const controls = animate(0, Number(value) || 0, {
      duration: 1.15,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v),
    })
    return () => controls.stop()
  }, [value])

  const n = Math.round(display)
  return <span>{format ? format(n) : n}</span>
}

const StatCard = ({
  label,
  value,
  formatValue,
  Icon,
  gradientClass,
  cornerIcon: CornerIcon,
  trendUp = true,
  trendLabel,
}) => (
  <motion.div
    whileHover={{ y: -4 }}
    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    className="relative overflow-hidden rounded-[18px] border border-[#F0EBE3]/80 bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]"
  >
    {CornerIcon ? (
      <CornerIcon
        className="pointer-events-none absolute -bottom-2 -right-2 h-16 w-16 text-[#2B0504] opacity-[0.06]"
        strokeWidth={1.25}
        aria-hidden
      />
    ) : null}
    <div
      className={`grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br text-white ${gradientClass}`}
    >
      <Icon size={20} strokeWidth={1.75} />
    </div>
    <p className="mt-4 text-[32px] font-semibold leading-none text-[#1A1A1A]">
      <CountUp value={value} format={formatValue} />
    </p>
    <p className="mt-1 text-[13px] text-[#888]">{label}</p>
    <div className="mt-3 flex items-center gap-1.5 text-[12px]">
      <TrendingUp size={14} className={trendUp ? 'text-emerald-600' : 'text-red-500'} />
      <span className={trendUp ? 'text-emerald-600' : 'text-red-500'}>
        {trendLabel || (trendUp ? '+12.5% from last month' : '-2.1% from last month')}
      </span>
    </div>
  </motion.div>
)

export default StatCard
