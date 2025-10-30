import React from "react";

function WatchlistPanel({ watchlist, dispatch }) {
  return (
    <div className="watchlist-panel">
      <h3>🎥 Gösterime Girecekler</h3>

      {watchlist.length === 0 ? (
        <p className="muted">Henüz bir şey eklenmedi.</p>
      ) : (
        <ul className="watchlist-items">
          {watchlist.map((w) => (
            <li key={w.id} className="watchlist-item">
              <div className="wl-left">
                <img
                  src={w.image?.medium || "/placeholder.png"}
                  alt={w.name}
                  className="wl-thumb"
                />
              </div>
              <div className="wl-body">
                <div className="wl-title">{w.name}</div>
                <div className="wl-meta">
                  {w.language} • ⭐ {w.rating?.average || "-"}
                </div>
              </div>
              <div className="wl-actions">
                <button
                  title="Kaldır"
                  onClick={() => dispatch({ type: "REMOVE_WATCHLIST", payload: w.id })}
                >
                  ❌
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {watchlist.length > 0 && (
        <div className="watchlist-footer">
          <button onClick={() => dispatch({ type: "CLEAR_WATCHLIST" })}>
            Tümünü temizle
          </button>
        </div>
      )}
    </div>
  );
}

export default WatchlistPanel;