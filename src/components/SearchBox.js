import React, { useState } from "react";

function SearchBox({ query, dispatch }) {
  const [text, setText] = useState(query);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch({ type: "SET_QUERY", payload: text });
  };

  return (
    <form onSubmit={handleSubmit} className="search-box">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Dizi ara..."
      />
      <button type="submit">Ara</button>
    </form>
  );
}

export default SearchBox;
