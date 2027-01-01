export const PAGE_SIZES = [6, 12, 24]

export default function Pagination({ page, totalPages, pageSize, onPageChange, onPageSizeChange }) {
  return (
    <nav className="pagination" aria-label="Paginação">
      <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Anterior
      </button>
      <span>
        Página {page} de {totalPages}
      </span>
      <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Seguinte
      </button>
      <label htmlFor="pageSize">Por página</label>
      <select id="pageSize" value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
        {PAGE_SIZES.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </nav>
  )
}
