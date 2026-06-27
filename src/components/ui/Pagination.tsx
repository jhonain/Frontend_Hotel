import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

interface PaginationProps {
  page: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

const PAGE_SIZES = [10, 20, 50]

export default function Pagination({
  page, totalPages, totalItems, pageSize, onPageChange, onPageSizeChange,
}: PaginationProps) {
  if (totalPages <= 1 && totalItems <= pageSize) return null

  const start = totalItems === 0 ? 0 : page * pageSize + 1
  const end = Math.min((page + 1) * pageSize, totalItems)

  const getPages = () => {
    const pages: (number | '...')[] = []
    const maxVisible = 5
    if (totalPages <= maxVisible + 2) {
      for (let i = 0; i < totalPages; i++) pages.push(i)
    } else {
      pages.push(0)
      let left = Math.max(1, page - 1)
      let right = Math.min(totalPages - 2, page + 1)
      if (page <= 2) { left = 1; right = Math.min(maxVisible - 1, totalPages - 2) }
      if (page >= totalPages - 3) { left = Math.max(1, totalPages - maxVisible); right = totalPages - 2 }
      if (left > 1) pages.push('...')
      for (let i = left; i <= right; i++) pages.push(i)
      if (right < totalPages - 2) pages.push('...')
      pages.push(totalPages - 1)
    }
    return pages
  }

  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-slate-700">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <span>Mostrando {start}-{end} de {totalItems}</span>
        <select
          value={pageSize}
          onChange={e => onPageSizeChange(Number(e.target.value))}
          className="bg-slate-800 border border-slate-600 text-slate-300 text-xs rounded-lg px-2 py-1 focus:outline-none focus:border-amber-500 cursor-pointer"
        >
          {PAGE_SIZES.map(s => <option key={s} value={s}>{s} por página</option>)}
        </select>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(0)}
          disabled={page === 0}
          className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronsLeft size={15} />
        </button>
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 0}
          className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={15} />
        </button>
        {getPages().map((p, i) =>
          p === '...' ? (
            <span key={`e${i}`} className="px-1.5 text-slate-500 text-sm">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`cursor-pointer min-w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                p === page
                  ? 'bg-amber-500 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              {p + 1}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages - 1}
          className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight size={15} />
        </button>
        <button
          onClick={() => onPageChange(totalPages - 1)}
          disabled={page >= totalPages - 1}
          className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronsRight size={15} />
        </button>
      </div>
    </div>
  )
}
