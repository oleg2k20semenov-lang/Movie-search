import { useState } from 'react';
import MovieCard from './MovieCard';

function App() {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | loading | error | success
  const [error, setError] = useState(null);

  const fetchMovies = async (searchQuery) => {
    // Защита от пустого запроса
    if (!searchQuery.trim()) {
      setStatus('error');
      setError('Введите название фильма');
      setMovies([]);
      return;
    }

    setStatus('loading');
    setError(null);

    try {
      const url = `https://www.omdbapi.com/?s=${encodeURIComponent(
        searchQuery
      )}&apikey=96cdf95e`;

      const res = await fetch(url);

      if (!res.ok) {
        throw new Error('Ошибка сети');
      }

      const data = await res.json();

      // OMDb возвращает { Error: "..." }, если ничего не найдено или ключ неверный
      if (data.Error) {
        setMovies([]);
        setStatus('error');
        setError('Ничего не найдено');
        return;
      }

      setMovies(data.Search || []);
      setStatus('success');
    } catch (err) {
      setMovies([]);
      setStatus('error');
      setError(err.message);
    }
  };

  const handleSearch = () => {
    // Запрет повторных запросов во время загрузки
    if (status === 'loading') return;
    fetchMovies(query);
  };

  return (
    <div className="app">
      <h1>Поиск фильмов</h1>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Введите название фильма..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSearch();
          }}
        />
        <button onClick={handleSearch} disabled={status === 'loading'}>
          {status === 'loading' ? 'Ищем...' : 'Найти'}
        </button>
      </div>

      {status === 'idle' && (
        <p className="hint">Введите название фильма и нажмите «Найти».</p>
      )}

      {status === 'loading' && <p className="loading">Загрузка...</p>}

      {status === 'error' && (
        <div className="error">
          <p>Ошибка: {error}</p>
        </div>
      )}

      {status === 'success' && movies.length === 0 && (
        <p>Ничего не найдено по вашему запросу.</p>
      )}

      {status === 'success' && movies.length > 0 && (
        <div className="movie-list">
          {movies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}

export default App;