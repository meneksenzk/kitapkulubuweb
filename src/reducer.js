export const initialState = {
  data: [],
  loading: false,
  error: null,
  query: "friends",
  filters: { genre: "", language: "" },
  watchlist: [],
  currentPage: 1,
  pageSize: 6, // 🔹 Her sayfada 6 dizi olacak
};

export function reducer(state, action) {
  switch (action.type) {
    case "FETCH_INIT":
      return { ...state, loading: true, error: null };
    case "FETCH_SUCCESS":
      return { ...state, loading: false, data: action.payload };
    case "FETCH_FAILURE":
      return { ...state, loading: false, error: action.payload };
    case "SET_QUERY":
      return { ...state, query: action.payload };
    case "SET_FILTERS":
      return { ...state, filters: action.payload };
    case "ADD_WATCHLIST":
      return { ...state, watchlist: [...state.watchlist, action.payload] };
    case "REMOVE_WATCHLIST":
      return {
        ...state,
        watchlist: state.watchlist.filter((item) => item.id !== action.payload),
      };
    case "CLEAR_WATCHLIST":
      return { ...state, watchlist: [] };
    case "SET_PAGE":
      return { ...state, currentPage: action.payload };
    default:
      return state;
  }
}