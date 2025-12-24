import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:8000';

function App() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}/articles`);
      setArticles(response.data);
    } catch (error) {
      console.error('Error fetching articles:', error);
      setError('Failed to fetch articles. Make sure the API server is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const filteredArticles = articles.filter(article => {
    if (filter === 'original') return !article.is_updated;
    if (filter === 'enhanced') return article.is_updated;
    return true;
  });

  const originalCount = articles.filter(a => !a.is_updated).length;
  const enhancedCount = articles.filter(a => a.is_updated).length;

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading articles...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">
          <h2>⚠️ Connection Error</h2>
          <p>{error}</p>
          <button onClick={fetchArticles} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="header">
        <div className="header-content">
          <h1>🚀 BeyondChats Article Manager</h1>
          <p className="subtitle">AI-powered article enhancement and management system</p>
        </div>
        
        <div className="stats-bar">
          <div className="stat">
            <span className="stat-number">{articles.length}</span>
            <span className="stat-label">Total Articles</span>
          </div>
          <div className="stat">
            <span className="stat-number">{originalCount}</span>
            <span className="stat-label">Original</span>
          </div>
          <div className="stat">
            <span className="stat-number">{enhancedCount}</span>
            <span className="stat-label">Enhanced</span>
          </div>
        </div>

        <div className="filter-buttons">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Articles ({articles.length})
          </button>
          <button 
            className={`filter-btn ${filter === 'original' ? 'active' : ''}`}
            onClick={() => setFilter('original')}
          >
            Original ({originalCount})
          </button>
          <button 
            className={`filter-btn ${filter === 'enhanced' ? 'active' : ''}`}
            onClick={() => setFilter('enhanced')}
          >
            Enhanced ({enhancedCount})
          </button>
        </div>
      </header>

      <main className="main">
        {filteredArticles.length === 0 ? (
          <div className="no-articles">
            <h3>No articles found</h3>
            <p>
              {filter === 'original' && 'No original articles available.'}
              {filter === 'enhanced' && 'No enhanced articles yet. Run the Node.js enhancer to create some!'}
              {filter === 'all' && 'No articles available. Make sure the API server is running.'}
            </p>
          </div>
        ) : (
          <div className="articles-grid">
            {filteredArticles.map(article => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Built with React • Powered by BeyondChats API • Enhanced with AI</p>
      </footer>
    </div>
  );
}

function ArticleCard({ article }) {
  const [expanded, setExpanded] = useState(false);
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getPreviewContent = (content) => {
    if (!content) return '';
    return content.length > 300 ? content.substring(0, 300) + '...' : content;
  };

  return (
    <div className={`article-card ${article.is_updated ? 'enhanced' : 'original'}`}>
      <div className="article-header">
        <h2 className="article-title">{article.title}</h2>
        <div className="article-badges">
          <span className={`badge ${article.is_updated ? 'enhanced' : 'original'}`}>
            {article.is_updated ? '✨ Enhanced' : '📝 Original'}
          </span>
        </div>
      </div>
      
      <div className="article-content">
        <div className="content-text">
          {expanded ? (
            <div dangerouslySetInnerHTML={{ 
              __html: article.content.replace(/\n/g, '<br/>') 
            }} />
          ) : (
            <p>{getPreviewContent(article.content)}</p>
          )}
        </div>
        
        {article.content && article.content.length > 300 && (
          <button 
            className="expand-btn"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? '📖 Show Less' : '📚 Read More'}
          </button>
        )}
      </div>

      {article.url && (
        <div className="article-meta">
          <a 
            href={article.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="source-link"
          >
            🔗 View Original Source
          </a>
        </div>
      )}

      {article.article_references && (
        <div className="references">
          <h4>📚 References:</h4>
          <div className="references-content">
            {article.article_references.split('\n').map((ref, index) => (
              <div key={index} className="reference-item">
                {ref}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="article-footer">
        <div className="article-dates">
          <span className="date-item">
            📅 Created: {formatDate(article.created_at)}
          </span>
          {article.updated_at !== article.created_at && (
            <span className="date-item">
              🔄 Updated: {formatDate(article.updated_at)}
            </span>
          )}
        </div>
        <div className="article-id">
          ID: {article.id}
        </div>
      </div>
    </div>
  );
}

export default App;
