function TVCard({ show, dispatch }) {
  return (
    <div className="tv-card">
      <img src={show.image?.medium} alt={show.name} />
      <h3>{show.name}</h3>
      <p>{show.language} | ⭐ {show.rating?.average || "?"}</p>
      <button
        onClick={() => dispatch({ type: "ADD_WATCHLIST", payload: show })}
      >
        + Kısa Listeye Ekle
      </button>
    </div>
  );
}

export default TVCard;
