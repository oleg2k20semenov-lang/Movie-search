import { useState } from 'react';
import MovieCard from './MovieCard';

function App() {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | loading | error | success
  const [error, setError] = useState(null);

  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const [history, setHistory] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('searchHistory')) || [];
  } catch {
    return [];
  }
  });
  const saveToHistory = (searchTerm) => {
  const trimmed = searchTerm.trim();
  if (!trimmed) return;

  setHistory((prev) => {
    // Убираем дубликат (без учёта регистра) и оставляем максимум 5 записей
    const filtered = prev.filter(
      (item) => item.toLowerCase() !== trimmed.toLowerCase()
    );
    const updated = [trimmed, ...filtered].slice(0, 5);
    localStorage.setItem('movieSearchHistory', JSON.stringify(updated));
    return updated;
  });
  };
  const fetchMovies = async (searchQuery, targetPage = 1) => {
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
    )}&page=${targetPage}&apikey=96cdf95e`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Ошибка сети (HTTP ${res.status})`);

    const data = await res.json();

    if (data.Error) {
      setMovies([]);
      setStatus('error');
      setError('Ничего не найдено');
      return;
    }

    setMovies(data.Search || []);
    setTotalResults(Number(data.totalResults || 0));
    setPage(targetPage);
    saveToHistory(searchQuery);
    setStatus('success');
    } 
    catch (err) {
    setMovies([]);
    setStatus('error');
    setError(err.message);
    }
  };

  const handleSearch = () => {
  if (status === 'loading') return;
  fetchMovies(query, 1);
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
            {history.length > 0 && (
        <div className="history">
          <span className="history-label">История:</span>
          {history.map((item) => (
            <button
              key={item}
              type="button"
              className="history-chip"
              disabled={status === 'loading'}
              onClick={() => {
                setQuery(item);
                fetchMovies(item, 1);
              }}
            >
              {item}
            </button>
          ))}
        </div>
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
  <>
    <div className="movie-list">
      {movies.map((movie) => (
        <MovieCard key={movie.imdbID} movie={movie} />
      ))}
    </div>

    <div className="pagination">
      <button
        disabled={page <= 1 || status === 'loading'}
        onClick={() => fetchMovies(query, page - 1)}
      >
        ← Назад
      </button>
      <span>
        Страница {page} из {Math.max(1, Math.ceil(totalResults / 10))}
      </span>
      <button
        disabled={page >= Math.ceil(totalResults / 10) || status === 'loading'}
        onClick={() => fetchMovies(query, page + 1)}
      >
        Вперёд →
      </button>
    </div>
  </>
)}
    </div>
    
  );
}

export default App;