/**
 * Merlot admin table shell: white card, rounded corners, horizontal scroll.
 * Pass <thead> / <tbody> as children of the inner <table>.
 */
const DataTable = ({ children, tableClassName = 'min-w-[900px]' }) => (
  <div className="overflow-hidden rounded-[18px] border border-[#F0EBE3]/80 bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
    <div className="overflow-x-auto">
      <table className={`${tableClassName} w-full border-collapse text-left`}>{children}</table>
    </div>
  </div>
)

export default DataTable
