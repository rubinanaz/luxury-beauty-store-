const ProductCardSkeleton = () => (
  <article
    className="animate-pulse rounded-2xl border border-[#e5d8c8] bg-white p-4"
    aria-hidden="true"
  >
    <div className="h-72 w-full rounded-2xl bg-[#efe6da]" />
    <div className="mt-4 space-y-2">
      <div className="h-5 w-4/5 rounded bg-[#efe6da]" />
      <div className="h-4 w-2/5 rounded bg-[#efe6da]" />
      <div className="h-11 w-full rounded-xl bg-[#efe6da]" />
    </div>
  </article>
)

export default ProductCardSkeleton
