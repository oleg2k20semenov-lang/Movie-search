import { useEffect, useState } from 'react';

function MovieCard({ movie }) {
  const [plot, setPlot] = useState('');
  const [plotLoading, setPlotLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setPlotLoading(true);

    fetch(`https://www.omdbapi.com/?i=${movie.imdbID}&apikey=96cdf95e`)
      .then((res) => res.json())
      .then((data) => {
        if (!ignore) {
          setPlot(data.Plot && data.Plot !== 'N/A' ? data.Plot : 'Описание отсутствует');
          setPlotLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          setPlot('Не удалось загрузить описание');
          setPlotLoading(false);
        }
      });

    return () => {
      ignore = true; // защита от гонок при быстром вводе/размонтировании
    };
  }, [movie.imdbID]);

  const posterUrl =
    movie.Poster && movie.Poster !== 'N/A'
      ? movie.Poster
      : 'https://via.placeholder.com/300x450?text=No+Poster';

  return (
    <article className="movie-card">
      <img src={posterUrl} alt={movie.Title} />
      <h3>{movie.Title}</h3>
      <p><strong>Год:</strong> {movie.Year}</p>
      {plotLoading ? (
        <p className="plot-loading">Загрузка описания...</p>
      ) : (
        <p className="plot">{plot}</p>
      )}
    </article>
  );
}

export default MovieCard;