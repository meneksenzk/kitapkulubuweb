function Filters({ dispatch }) {
  const handleChange = (e) => {
    dispatch({
      type: "SET_FILTERS",
      payload: { [e.target.name]: e.target.value },
    });
  };

  return (
    <div className="filters">
      <select name="language" onChange={handleChange}>
        <option value="">Tüm Diller</option>
        <option value="English">İngilizce</option>
        <option value="Turkish">Türkçe</option>
      </select>
      <select name="genre" onChange={handleChange}>
        <option value="">Tüm Türler</option>
        <option value="Drama">Drama</option>
        <option value="Comedy">Komedi</option>
        <option value="Action">Aksiyon</option>
      </select>
    </div>
  );
}

export default Filters;