import { motion } from 'framer-motion'
import { reveal } from '../../utils/motionPresets'

const Reveal = ({ children, className = '', delay = 0, ...rest }) => (
  <motion.div
    {...reveal}
    transition={{ ...reveal.transition, delay }}
    className={className}
    {...rest}
  >
    {children}
  </motion.div>
)

export default Reveal
