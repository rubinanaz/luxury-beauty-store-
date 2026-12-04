import { useLocation } from 'react-router-dom'
import TopBar from '../components/common/TopBar'
import Navbar from '../components/common/Navbar'
import Footer from '../components/common/Footer'
import QuickViewModal from '../components/common/QuickViewModal'
import AnimatedOutlet from '../components/motion/AnimatedOutlet'
import useFirestoreSync from '../hooks/useFirestoreSync'

const MainLayout = () => {
  useFirestoreSync()
  const { pathname } = useLocation()
  const isBlogExperience = pathname === '/blog' || pathname.startsWith('/blog/')

  return (
    <div className="min-h-screen bg-[#f9f7f2]">
      <TopBar />
      <Navbar />
      <main>
        <AnimatedOutlet />
      </main>
      {!isBlogExperience && <Footer />}
      <QuickViewModal />
    </div>
  )
}

export default MainLayout
