import React, { useState } from 'react';
import CompareCard from './CompareCard';
import './App.css';

function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const searchProduct = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResults([]);
    setHasSearched(true);

    try {
      const response = await fetch(`http://localhost:5000/compare/${encodeURIComponent(query)}`);
      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }
      const data = await response.json();
      setResults(data);
    } catch (err) {
      console.error(err);
      setError('Error fetching prices. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchProduct();
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1 className="main-title">Price Comparator</h1>
      </header>

      <div className="search-section">
        <input
          type="text"
          className="search-input"
          placeholder="Search for a product (e.g., iPhone 13)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <button className="search-btn" onClick={searchProduct} disabled={loading}>
          {loading ? 'Searching...' : 'Compare'}
        </button>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="results-grid">
        {results.map((item, index) => (
          <CompareCard key={index} item={item} />
        ))}
      </div>

      {!loading && !error && results.length === 0 && hasSearched && (
        <div className="placeholder-text">
          No results found for "{query}". Try a different search term.
        </div>
      )}

      {!loading && !error && !hasSearched && (
        <div className="placeholder-text">
          Enter a product name to compare prices across stores.
        </div>
      )}
    </div>
  );
}

export default App;
