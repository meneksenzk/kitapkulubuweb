function Pagination({ currentPage, totalPages, dispatch }) {
  return (
    <div className="pagination">
      <button onClick={() => dispatch({ type: "SET_PAGE", payload: 1 })}>
        İlk
      </button>
      <button
        disabled={currentPage === 1}
        onClick={() => dispatch({ type: "SET_PAGE", payload: currentPage - 1 })}
      >
        Geri
      </button>
      <span>{currentPage} / {totalPages}</span>
      <button
        disabled={currentPage === totalPages}
        onClick={() => dispatch({ type: "SET_PAGE", payload: currentPage + 1 })}
      >
        İleri
      </button>
      <button
        onClick={() => dispatch({ type: "SET_PAGE", payload: totalPages })}
      >
        Son
      </button>
    </div>
  );
}

export default Pagination;