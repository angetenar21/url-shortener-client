import { useState } from 'react';

const API_BASE = 'http://localhost:3000'; // backend URL (match backend default PORT)

function App() {
  const [urlInput, setUrlInput] = useState('');
  const [createResult, setCreateResult] = useState(null);
  const [error, setError] = useState('');

  const [statsCode, setStatsCode] = useState('');
  const [statsResult, setStatsResult] = useState(null);
  const [statsError, setStatsError] = useState('');

  // 🔹 Create short URL
  const handleCreateShortUrl = async (e) => {
    e.preventDefault();
    setError('');
    setCreateResult(null);

    if (!urlInput.trim()) {
      setError('Please enter a URL');
      return;
    }

    try {
      // Normalize URL: backend validation requires a protocol (http/https).
      // If user omitted it (e.g. "example.com"), prepend "http://" so
      // `new URL(...)` on the server accepts it.
      let fullUrl = urlInput.trim();
      if (!/^https?:\/\//i.test(fullUrl)) {
        fullUrl = `http://${fullUrl}`;
      }

      const res = await fetch(`${API_BASE}/shorten`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: fullUrl }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to create short URL');
        return;
      }

      setCreateResult(data);
      setUrlInput('');
    } catch (err) {
      console.error(err);
      setError('Network error. Is the backend running?');
    }
  };

  // 🔹 Get stats for a shortCode
  const handleGetStats = async (e) => {
    e.preventDefault();
    setStatsError('');
    setStatsResult(null);

    if (!statsCode.trim()) {
      setStatsError('Please enter a short code');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/shorten/${statsCode.trim()}/stats`);
      const data = await res.json();

      if (!res.ok) {
        setStatsError(data.error || 'Failed to fetch stats');
        return;
      }

      setStatsResult(data);
    } catch (err) {
      console.error(err);
      setStatsError('Network error. Is the backend running?');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.inner}>
        <h1 style={styles.title}>URL Shortener</h1>
        <p style={styles.subtitle}>Backend: Node + Express + MongoDB</p>

        {/* CREATE SHORT URL */}
        <section style={styles.card}>
          <h2>Create Short URL</h2>
          <form onSubmit={handleCreateShortUrl} style={styles.form}>
            <input
              type="text"
              placeholder="Enter long URL..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              style={styles.input}
            />
            <button type="submit" style={styles.button}>
              Shorten
            </button>
          </form>
          {error && <p style={styles.error}>{error}</p>}

          {createResult && (
            <div style={styles.resultBox}>
              <p><strong>Original URL:</strong> {createResult.url}</p>
              <p><strong>Short Code:</strong> {createResult.shortCode}</p>
              <p>
                <strong>Short URL:</strong>{' '}
                {/* this assumes you implement GET /:code redirect later */}
                <a
                  href={`${API_BASE}/${createResult.shortCode}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {`${API_BASE}/${createResult.shortCode}`}
                </a>
              </p>
              <p><strong>Created At:</strong> {new Date(createResult.createdAt).toLocaleString()}</p>
            </div>
          )}
        </section>

        {/* STATS SECTION */}
        <section style={styles.card}>
          <h2>Get URL Stats</h2>
          <form onSubmit={handleGetStats} style={styles.form}>
            <input
              type="text"
              placeholder="Enter short code (e.g. abc123)"
              value={statsCode}
              onChange={(e) => setStatsCode(e.target.value)}
              style={styles.input}
            />
            <button type="submit" style={styles.button}>
              Get Stats
            </button>
          </form>
          {statsError && <p style={styles.error}>{statsError}</p>}

          {statsResult && (
            <div style={styles.resultBox}>
              <p><strong>Original URL:</strong> {statsResult.url}</p>
              <p><strong>Short Code:</strong> {statsResult.shortCode}</p>
              <p><strong>Access Count:</strong> {statsResult.accessCount}</p>
              <p><strong>Created At:</strong> {new Date(statsResult.createdAt).toLocaleString()}</p>
              <p><strong>Updated At:</strong> {new Date(statsResult.updatedAt).toLocaleString()}</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const styles = {
  container: {
    color: '#0f172a',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '2rem 1rem',
    background: '#ffffff',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
  },
  inner: {
    width: '100%',
    maxWidth: '720px',
  },
  title: {
    textAlign: 'center',
    marginBottom: '0.5rem',
    color: '#0b1220',
    fontSize: '2rem',
    fontWeight: 700,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: '10rem',
    color: '#6b7280',
    fontSize: '0.95rem',
  },
  card: {
    width: '100%',
    background: '#ffffff',
    border: '1px solid #e6eef8',
    borderRadius: '10px',
    padding: '1.5rem',
    marginBottom: '1.25rem',
    boxShadow: '0 6px 18px rgba(15, 23, 42, 0.06)',
  },
  form: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '0.75rem',
  },
  input: {
    flex: 1,
    padding: '0.6rem 0.9rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.95rem',
    outline: 'none',
  },
  button: {
    padding: '0.55rem 1rem',
    borderRadius: '8px',
    border: 'none',
    background: '#2563eb',
    color: 'white',
    cursor: 'pointer',
    fontWeight: 600,
    boxShadow: '0 4px 10px rgba(37,99,235,0.12)'
  },
  error: {
    color: '#dc2626',
    fontSize: '0.95rem',
  },
  resultBox: {
    marginTop: '0.75rem',
    padding: '0.9rem',
    background: '#f8fafc',
    borderRadius: '8px',
    fontSize: '0.95rem',
    color: '#0f172a',
  },
};

export default App;