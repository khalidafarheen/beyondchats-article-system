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
      setError('Failed to connect to the API server. Please ensure the backend is running on port 8000.');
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
        <h2>Loading Articles</h2>
        <p>Please wait while we fetch your content...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <div className="error-icon">⚠</div>
          <h2>Connection Error</h2>
          <p>{error}</p>
          <button onClick={fetchArticles} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="header">
        <div className="header-content">
          <div className="brand">
            <h1>BeyondChats</h1>
            <span className="brand-subtitle">Article Management System</span>
          </div>
          <p className="description">AI-powered content enhancement and intelligent article management</p>
        </div>
        
        <div className="stats-dashboard">
          <div className="stat-card">
            <div className="stat-number">{articles.length}</div>
            <div className="stat-label">Total Articles</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{originalCount}</div>
            <div className="stat-label">Original Content</div>
          </div>
          <div className="stat-card enhanced">
            <div className="stat-number">{enhancedCount}</div>
            <div className="stat-label">AI Enhanced</div>
          </div>
        </div>

        <div className="filter-controls">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            <span className="filter-count">{articles.length}</span>
            All Articles
          </button>
          <button 
            className={`filter-btn ${filter === 'original' ? 'active' : ''}`}
            onClick={() => setFilter('original')}
          >
            <span className="filter-count">{originalCount}</span>
            Original
          </button>
          <button 
            className={`filter-btn enhanced-filter ${filter === 'enhanced' ? 'active' : ''}`}
            onClick={() => setFilter('enhanced')}
          >
            <span className="filter-count">{enhancedCount}</span>
            AI Enhanced
          </button>
        </div>
      </header>

      <main className="main-content">
        {filteredArticles.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <h3>No Articles Found</h3>
            <p>
              {filter === 'original' && 'No original articles available. All content has been enhanced by AI.'}
              {filter === 'enhanced' && 'No enhanced articles yet. Run the AI enhancement process to create some.'}
              {filter === 'all' && 'No articles available. Please check your API connection.'}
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
        <div className="footer-content">
          <p>Powered by BeyondChats AI • Enhanced with Machine Learning • Built with React</p>
          <div className="tech-stack">
            <span className="tech-badge">React</span>
            <span className="tech-badge">Python API</span>
            <span className="tech-badge">AI Enhancement</span>
          </div>
        </div>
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPreviewContent = (content) => {
    if (!content) return '';
    return content.length > 250 ? content.substring(0, 250) + '...' : content;
  };

  const getWordCount = (content) => {
    return content ? content.split(' ').length : 0;
  };

  return (
    <article className={`article-card ${article.is_updated ? 'enhanced' : 'original'}`}>
      <div className="article-header">
        <div className="article-meta-top">
          <span className={`status-badge ${article.is_updated ? 'enhanced' : 'original'}`}>
            {article.is_updated ? 'AI Enhanced' : 'Original'}
          </span>
          <span className="article-id">ID: {article.id}</span>
        </div>
        <h2 className="article-title">{article.title}</h2>
        <div className="article-stats">
          <span className="word-count">{getWordCount(article.content)} words</span>
          <span className="char-count">{article.content?.length || 0} characters</span>
        </div>
      </div>
      
      <div className="article-body">
        <div className="content-preview">
          {expanded ? (
            <div className="full-content">
              {article.content.split('\n').map((paragraph, index) => (
                <p key={index} className={paragraph.startsWith('##') ? 'section-header' : ''}>
                  {paragraph}
                </p>
              ))}
            </div>
          ) : (
            <p className="preview-text">{getPreviewContent(article.content)}</p>
          )}
        </div>
        
        {article.content && article.content.length > 250 && (
          <button 
            className="expand-toggle"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Show Less' : 'Read Full Article'}
            <span className="toggle-icon">{expanded ? '↑' : '↓'}</span>
          </button>
        )}
      </div>

      <div className="article-footer">
        {article.url && (
          <a 
            href={article.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="source-link"
          >
            View Original Source
            <span className="external-icon">↗</span>
          </a>
        )}

        {article.article_references && (
          <div className="references-section">
            <h4 className="references-title">References & Sources</h4>
            <div className="references-list">
              {article.article_references.split('\n').map((ref, index) => (
                <div key={index} className="reference-item">
                  {ref.trim()}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="timestamp-info">
          <div className="timestamp">
            <span className="label">Created:</span>
            <span className="date">{formatDate(article.created_at)}</span>
          </div>
          {article.updated_at !== article.created_at && (
            <div className="timestamp">
              <span className="label">Enhanced:</span>
              <span className="date">{formatDate(article.updated_at)}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default App;
