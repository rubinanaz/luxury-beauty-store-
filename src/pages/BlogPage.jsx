import { useMemo, useState } from 'react'
import HeroSection from '../components/blog/HeroSection'
import FeaturedPost from '../components/blog/FeaturedPost'
import CategoryFilters from '../components/blog/CategoryFilters'
import BlogGrid from '../components/blog/BlogGrid'
import TrendingSlider from '../components/blog/TrendingSlider'
import EditorsPicks from '../components/blog/EditorsPicks'
import BeautyTips from '../components/blog/BeautyTips'
import VideoCampaign from '../components/blog/VideoCampaign'
import Newsletter from '../components/blog/Newsletter'
import SocialGallery from '../components/blog/SocialGallery'
import PremiumFooter from '../components/blog/PremiumFooter'
import useBlogs, { filterPostsByCategory, searchPosts } from '../hooks/useBlogs'
import { usePageSeo } from '../hooks/usePageSeo'
import { BLOG_CATEGORY_FILTERS } from '../data/blogSeed'

const BlogPage = () => {
  const { posts, loading, featured, trending, editorsPicks } = useBlogs()
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')

  usePageSeo(
    'Beauty Journal | Luxury Beauty',
    'Luxury beauty editorials, skincare rituals, wellness insights, and magazine-style storytelling from Luxury Beauty.',
  )

  const gridPosts = useMemo(() => {
    const withoutFeatured = featured
      ? posts.filter((p) => p.id !== featured.id && p.slug !== featured.slug)
      : posts
    const byCat = filterPostsByCategory(withoutFeatured, activeCategory)
    return searchPosts(byCat, search)
  }, [posts, featured, activeCategory, search])

  const picks = useMemo(() => {
    if (editorsPicks.length >= 2) return editorsPicks
    const fill = posts.filter((p) => !editorsPicks.some((e) => e.id === p.id))
    return [...editorsPicks, ...fill].slice(0, 4)
  }, [editorsPicks, posts])

  return (
    <>
      <HeroSection />
      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center bg-[#F9F7F2] font-[family-name:var(--font-sans)] text-[#6F6F6F]">
          Loading the Journal…
        </div>
      ) : (
        <>
          <FeaturedPost post={featured} />
          <section className="bg-white py-16 md:py-20" aria-label="Browse articles">
            <div className="container-lux max-w-7xl px-4">
              <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-xl">
                  <p className="font-[family-name:var(--font-poppins)] text-xs font-medium tracking-[0.22em] text-[#B58E5F] uppercase">
                    Archive
                  </p>
                  <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#1A1A1A] sm:text-4xl md:text-5xl">
                    The Luxury Blog
                  </h2>
                </div>
                <label className="flex w-full max-w-md flex-col gap-2 font-[family-name:var(--font-sans)] text-sm text-[#6F6F6F] lg:items-end">
                  <span className="sr-only">Search articles</span>
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search stories, trends…"
                    className="w-full rounded-[32px] border border-[#E8D9C5] bg-[#F9F7F2] px-5 py-3 text-[#1A1A1A] placeholder:text-[#6F6F6F]/70 focus:border-[#B58E5F] focus:outline-none focus:ring-2 focus:ring-[#B58E5F]/30"
                  />
                </label>
              </div>
              <div className="mt-8">
                <CategoryFilters
                  categories={BLOG_CATEGORY_FILTERS}
                  active={activeCategory}
                  onChange={setActiveCategory}
                />
              </div>
              <div className="mt-12">
                <BlogGrid posts={gridPosts} />
              </div>
            </div>
          </section>
          <TrendingSlider posts={trending} />
          <EditorsPicks posts={picks} />
          <BeautyTips />
          <VideoCampaign />
          <Newsletter />
          <SocialGallery />
        </>
      )}
      <PremiumFooter />
    </>
  )
}

export default BlogPage
