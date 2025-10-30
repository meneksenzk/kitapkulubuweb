// App.js - Kampüs Film Kulübü (Yeşil-Gri Tema, localStorage destekli)
import React, { useEffect, useReducer, useMemo } from "react";
import axios from "axios";

/******* REDUCER & ACTIONS *******/
const ACTIONS = {
  FETCH_INIT: "FETCH_INIT",
  FETCH_SUCCESS: "FETCH_SUCCESS",
  FETCH_FAILURE: "FETCH_FAILURE",
  SET_QUERY: "SET_QUERY",
  SET_FILTERS: "SET_FILTERS",
  RESET_FILTERS: "RESET_FILTERS",
  ADD_WATCHLIST: "ADD_WATCHLIST",
  REMOVE_WATCHLIST: "REMOVE_WATCHLIST",
  CLEAR_WATCHLIST: "CLEAR_WATCHLIST",
  SET_PAGE_SIZE: "SET_PAGE_SIZE",
  SET_PAGE: "SET_PAGE",
  SET_SELECTED: "SET_SELECTED",
};

// localStorage'dan başlangıç verisi yükle
const loadInitialWatchlist = () => {
  try {
    const saved = localStorage.getItem("kampus-watchlist");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const initialState = {
  loading: false,
  error: null,
  query: "friends",
  filters: { genre: "All", language: "All", minRating: 0 },
  results: [],
  watchlist: loadInitialWatchlist(),
  pageSize: 6,
  page: 1,
  selectedShow: null,
};

function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.FETCH_INIT:
      return { ...state, loading: true, error: null };
    case ACTIONS.FETCH_SUCCESS:
      return {
        ...state,
        loading: false,
        results: action.payload,
        error: null,
        page: 1,
      };
    case ACTIONS.FETCH_FAILURE:
      return { ...state, loading: false, error: action.payload };
    case ACTIONS.SET_QUERY:
      return { ...state, query: action.payload };
    case ACTIONS.SET_FILTERS:
      return { ...state, filters: { ...state.filters, ...action.payload }, page: 1 };
    case ACTIONS.RESET_FILTERS:
      return {
        ...state,
        filters: { genre: "All", language: "All", minRating: 0 },
        page: 1,
      };
    case ACTIONS.ADD_WATCHLIST:
      if (state.watchlist.find((s) => s.id === action.payload.id)) {
        alert("Bu dizi zaten listede!");
        return state;
      }
      return { ...state, watchlist: [...state.watchlist, action.payload] };
    case ACTIONS.REMOVE_WATCHLIST:
      return {
        ...state,
        watchlist: state.watchlist.filter((s) => s.id !== action.payload),
      };
    case ACTIONS.CLEAR_WATCHLIST:
      return { ...state, watchlist: [] };
    case ACTIONS.SET_PAGE_SIZE:
      return { ...state, pageSize: action.payload, page: 1 };
    case ACTIONS.SET_PAGE:
      return { ...state, page: action.payload };
    case ACTIONS.SET_SELECTED:
      return { ...state, selectedShow: action.payload };
    default:
      return state;
  }
}

/******* HELPERS *******/
function uniqueGenres(results) {
  const set = new Set();
  results.forEach((r) => {
    const genres = r.show?.genres || [];
    genres.forEach((g) => set.add(g));
  });
  return ["All", ...Array.from(set).sort()];
}

/******* STYLES (Yeşil-Gri Tema) *******/
const styles = {
  button: {
    background: "linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)",
    color: "white",
    border: "none",
    padding: "8px 16px",
    borderRadius: "20px",
    cursor: "pointer",
    fontWeight: "600",
    transition: "all 0.3s",
    boxShadow: "0 4px 10px rgba(76, 175, 80, 0.3)",
  },
  input: {
    padding: "10px 15px",
    border: "2px solid #a5d6a7",
    borderRadius: "20px",
    outline: "none",
    fontSize: "14px",
  },
  select: {
    padding: "6px 12px",
    border: "2px solid #a5d6a7",
    borderRadius: "15px",
    background: "white",
    cursor: "pointer",
  },
  card: {
    background: "white",
    border: "3px solid #a5d6a7",
    padding: 15,
    borderRadius: 20,
    boxShadow: "0 8px 20px rgba(76, 175, 80, 0.2)",
    transition: "all 0.3s",
  },
};

/******* COMPONENTS *******/
function SearchBox({ query, onChange, onSearch }) {
  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
      <input
        value={query}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSearch()}
        placeholder="Dizi ara (Enter'a bas)"
        style={{ ...styles.input, flex: 1 }}
      />
      <button onClick={onSearch} style={styles.button}>
        🔍 Ara
      </button>
    </div>
  );
}

function Filters({ genres, filters, onChange, onReset }) {
  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        alignItems: "center",
        flexWrap: "wrap",
        background: "#f5f5f5",
        padding: 15,
        borderRadius: 20,
        marginBottom: 20,
      }}
    >
      <label style={{ fontWeight: "600", color: "#2e7d32" }}>
        Tür:
        <select
          value={filters.genre}
          onChange={(e) => onChange({ genre: e.target.value })}
          style={{ ...styles.select, marginLeft: 8 }}
        >
          {genres.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </label>

      <label style={{ fontWeight: "600", color: "#2e7d32" }}>
        Dil:
        <select
          value={filters.language}
          onChange={(e) => onChange({ language: e.target.value })}
          style={{ ...styles.select, marginLeft: 8 }}
        >
          <option>All</option>
          <option>English</option>
          <option>Turkish</option>
          <option>Spanish</option>
          <option>French</option>
          <option>Japanese</option>
        </select>
      </label>

      <label style={{ fontWeight: "600", color: "#2e7d32" }}>
        Min Puan:
        <input
          type="number"
          min={0}
          max={10}
          step={0.1}
          value={filters.minRating}
          onChange={(e) => onChange({ minRating: Number(e.target.value) })}
          style={{ ...styles.input, width: 80, marginLeft: 8 }}
        />
      </label>

      <button
        onClick={onReset}
        style={{
          ...styles.button,
          background: "linear-gradient(135deg, #c8e6c9 0%, #a5d6a7 100%)",
          color: "#2e7d32",
        }}
      >
        🔄 Sıfırla
      </button>
    </div>
  );
}

function TVCard({ show, onAdd, onRemove, isInWatchlist, onShowDetail }) {
  const img = show.image?.medium || show.image?.original || "";
  const rating = show.rating?.average ?? "—";
  const genres = (show.genres || []).join(", ");
  const summary = show.summary
    ? show.summary.replace(/<[^>]+>/g, "")
    : "Özet yok";

  return (
    <div
      style={{
        ...styles.card,
        width: 250,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-5px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {img ? (
        <img
          src={img}
          alt={show.name}
          style={{ width: "100%", borderRadius: 15, border: "3px solid #a5d6a7" }}
        />
      ) : (
        <div
          style={{
            height: 300,
            background: "linear-gradient(135deg, #e0e0e0 0%, #c8e6c9 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 15,
            color: "#2e7d32",
            fontWeight: "600",
          }}
        >
          Resim yok
        </div>
      )}
      <h3 style={{ margin: 0, color: "#2e7d32" }}>{show.name}</h3>
      <div style={{ fontSize: 13, color: "#388e3c" }}>
        {genres} • {show.language} • ⭐ {rating}
      </div>
      <p style={{ fontSize: 13, color: "#666" }}>{summary.slice(0, 100)}...</p>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => onShowDetail(show)} style={{ ...styles.button, flex: 1 }}>
          📖 Detay
        </button>
        {isInWatchlist ? (
          <button
            onClick={() => onRemove(show.id)}
            style={{
              ...styles.button,
              background: "linear-gradient(135deg, #c8e6c9 0%, #a5d6a7 100%)",
              color: "#2e7d32",
              flex: 1,
            }}
          >
            ❌ Kaldır
          </button>
        ) : (
          <button onClick={() => onAdd(show)} style={{ ...styles.button, flex: 1 }}>
            ➕ Ekle
          </button>
        )}
      </div>
    </div>
  );
}

function TVList({ items, watchlistIds, onAdd, onRemove, onShowDetail }) {
  if (!items.length)
    return (
      <div style={{ textAlign: "center", color: "#2e7d32", fontSize: 18, padding: 40 }}>
        Sonuç bulunamadı.
      </div>
    );
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(250px,1fr))",
        gap: 20,
      }}
    >
      {items.map((r) => (
        <TVCard
          key={r.show.id}
          show={r.show}
          onAdd={onAdd}
          onRemove={onRemove}
          isInWatchlist={watchlistIds.includes(r.show.id)}
          onShowDetail={onShowDetail}
        />
      ))}
    </div>
  );
}

function WatchlistPanel({ items, onRemove, onClear, onShowDetail }) {
  return (
    <div
      style={{
        width: 300,
        background: "#f5f5f5",
        borderRadius: 20,
        padding: 20,
        boxShadow: "0 8px 20px rgba(76, 175, 80, 0.2)",
      }}
    >
      <h3 style={{ color: "#2e7d32" }}>İzleme Listesi ({items.length})</h3>
      {items.length === 0 && <div style={{ color: "#388e3c" }}>Henüz dizi yok.</div>}
      {items.map((s) => (
        <div
          key={s.id}
          style={{
            marginBottom: 12,
            padding: 12,
            background: "#ffffff",
            border: "2px solid #a5d6a7",
            borderRadius: 15,
          }}
        >
          <strong style={{ color: "#2e7d32" }}>{s.name}</strong>
          <div style={{ fontSize: 12, color: "#388e3c", marginTop: 4 }}>{s.language}</div>
          <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
            <button
              onClick={() => onShowDetail(s)}
              style={{ ...styles.button, fontSize: 12, padding: "6px 12px" }}
            >
              📖
            </button>
            <button
              onClick={() => onRemove(s.id)}
              style={{
                ...styles.button,
                fontSize: 12,
                padding: "6px 12px",
                background: "linear-gradient(135deg, #c8e6c9 0%, #a5d6a7 100%)",
                color: "#2e7d32",
              }}
            >
              ❌
            </button>
          </div>
        </div>
      ))}
      {items.length > 0 && (
        <button onClick={onClear} style={{ ...styles.button, width: "100%", marginTop: 12 }}>
          🗑️ Listeyi Temizle
        </button>
      )}
    </div>
  );
}

function Pagination({ totalItems, pageSize, page, onSetPage }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(page, totalPages);

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <button
        onClick={() => onSetPage(1)}
        disabled={currentPage === 1}
        style={{ ...styles.button, opacity: currentPage === 1 ? 0.5 : 1 }}
      >
        ⏮️ İlk
      </button>
      <button
        onClick={() => onSetPage(currentPage - 1)}
        disabled={currentPage === 1}
        style={{ ...styles.button, opacity: currentPage === 1 ? 0.5 : 1 }}
      >
        ◀️ Geri
      </button>
      <div style={{ fontWeight: "600", color: "#2e7d32", padding: "0 10px" }}>
        Sayfa {currentPage}/{totalPages}
      </div>
      <button
        onClick={() => onSetPage(currentPage + 1)}
        disabled={currentPage === totalPages}
        style={{ ...styles.button, opacity: currentPage === totalPages ? 0.5 : 1 }}
      >
        İleri ▶️
      </button>
      <button
        onClick={() => onSetPage(totalPages)}
        disabled={currentPage === totalPages}
        style={{ ...styles.button, opacity: currentPage === totalPages ? 0.5 : 1 }}
      >
        Son ⏭️
      </button>
    </div>
  );
}

function ShowDetail({ show, onClose }) {
  const [episodes, setEpisodes] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  useEffect(() => {
    if (!show) return;
    setLoading(true);
    axios
      .get(`https://api.tvmaze.com/shows/${show.id}/episodes`)
      .then((res) => setEpisodes(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [show]);

  if (!show) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(46, 125, 50, 0.8)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#ffffff",
          borderRadius: 25,
          padding: 30,
          maxWidth: 800,
          width: "100%",
          maxHeight: "90vh",
          overflow: "auto",
          border: "4px solid #a5d6a7",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ color: "#2e7d32", marginBottom: 15 }}>{show.name}</h2>
        <div
          dangerouslySetInnerHTML={{ __html: show.summary || "" }}
          style={{ color: "#666", lineHeight: 1.6 }}
        />
        <h4 style={{ color: "#388e3c", marginTop: 20 }}>Bölümler</h4>
        {loading && <div style={{ color: "#388e3c" }}>Yükleniyor...</div>}
        {error && <div style={{ color: "#2e7d32" }}>Hata: {error}</div>}
        {!loading && !error && (
          <ul style={{ maxHeight: 300, overflow: "auto" }}>
            {episodes.map((ep) => (
              <li key={ep.id} style={{ color: "#666", marginBottom: 8 }}>
                <strong style={{ color: "#388e3c" }}>
                  {ep.season}x{ep.number}
                </strong>{" "}
                — {ep.name}
              </li>
            ))}
          </ul>
        )}
        <button onClick={onClose} style={{ ...styles.button, marginTop: 20, width: "100%" }}>
          ❌ Kapat
        </button>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer
      style={{
        textAlign: "center",
        marginTop: 30,
        paddingTop: 20,
        color: "#2e7d32",
        fontWeight: "600",
      }}
    >
      <small>MENEKŞE NAZİK © 2025 </small>
    </footer>
  );
}

/******* MAIN APP *******/
export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const filteredResults = useMemo(() => {
    return state.results.filter((r) => {
      const show = r.show;
      if (state.filters.genre !== "All" && !show.genres.includes(state.filters.genre))
        return false;
      if (state.filters.language !== "All" && show.language !== state.filters.language)
        return false;
      if ((show.rating?.average ?? 0) < state.filters.minRating) return false;
      return true;
    });
  }, [state.results, state.filters]);

  const genres = useMemo(() => uniqueGenres(state.results), [state.results]);

  const totalItems = filteredResults.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / state.pageSize));
  const currentPage = Math.min(state.page, totalPages);
  const pagedResults = filteredResults.slice(
    (currentPage - 1) * state.pageSize,
    currentPage * state.pageSize
  );

  useEffect(() => {
    localStorage.setItem("kampus-watchlist", JSON.stringify(state.watchlist));
  }, [state.watchlist]);

  useEffect(() => {
    fetchData();
  }, []);

  function fetchData() {
    dispatch({ type: ACTIONS.FETCH_INIT });
    axios
      .get(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(state.query)}`)
      .then((res) => dispatch({ type: ACTIONS.FETCH_SUCCESS, payload: res.data }))
      .catch((err) => dispatch({ type: ACTIONS.FETCH_FAILURE, payload: err.message }));
  }

  return (
    <div
      style={{
        fontFamily: "Segoe UI, sans-serif",
        background: "linear-gradient(180deg, #e8f5e9 0%, #f1f8e9 100%)",
        minHeight: "100vh",
        padding: 30,
        color: "#2e7d32",
      }}
    >
      <h1 style={{ textAlign: "center", color: "#1b5e20" }}>🎬 Kampüs Film Kulübü</h1>

      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 20,
          marginTop: 20,
        }}
      >
        <div style={{ flex: 1 }}>
          <SearchBox
            query={state.query}
            onChange={(q) => dispatch({ type: ACTIONS.SET_QUERY, payload: q })}
            onSearch={fetchData}
          />
          <Filters
            genres={genres}
            filters={state.filters}
            onChange={(f) => dispatch({ type: ACTIONS.SET_FILTERS, payload: f })}
            onReset={() => dispatch({ type: ACTIONS.RESET_FILTERS })}
          />

          {state.loading && <div style={{ color: "#388e3c" }}>Yükleniyor...</div>}
          {state.error && (
            <div style={{ color: "#2e7d32" }}>Hata: {state.error}</div>
          )}

          <TVList
            items={pagedResults}
            watchlistIds={state.watchlist.map((s) => s.id)}
            onAdd={(s) => dispatch({ type: ACTIONS.ADD_WATCHLIST, payload: s })}
            onRemove={(id) => dispatch({ type: ACTIONS.REMOVE_WATCHLIST, payload: id })}
            onShowDetail={(s) => dispatch({ type: ACTIONS.SET_SELECTED, payload: s })}
          />

          <div style={{ marginTop: 20, display: "flex", justifyContent: "center" }}>
            <Pagination
              totalItems={filteredResults.length}
              pageSize={state.pageSize}
              page={state.page}
              onSetPage={(p) => dispatch({ type: ACTIONS.SET_PAGE, payload: p })}
            />
          </div>
        </div>

        <WatchlistPanel
          items={state.watchlist}
          onRemove={(id) => dispatch({ type: ACTIONS.REMOVE_WATCHLIST, payload: id })}
          onClear={() => dispatch({ type: ACTIONS.CLEAR_WATCHLIST })}
          onShowDetail={(s) => dispatch({ type: ACTIONS.SET_SELECTED, payload: s })}
        />
      </div>

      {state.selectedShow && (
        <ShowDetail
          show={state.selectedShow}
          onClose={() => dispatch({ type: ACTIONS.SET_SELECTED, payload: null })}
        />
      )}

      <Footer />
    </div>
  );
}
