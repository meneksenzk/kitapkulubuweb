import TVCard from "./TVCard";

function TVList({ data, dispatch }) {
  if (data.length === 0) return <p>Sonuç bulunamadı 😕</p>;

  return (
    <div className="tv-list">
      {data.map((show) => (
        <TVCard key={show.id} show={show} dispatch={dispatch} />
      ))}
    </div>
  );
}

export default TVList;
