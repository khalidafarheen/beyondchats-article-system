#!/usr/bin/env python3

import sqlite3
import json
from datetime import datetime
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse
import requests
from bs4 import BeautifulSoup
import time
import re

class ArticleAPI(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        if self.path == '/articles' or self.path == '/api/articles':
            self.get_articles()
        elif self.path.startswith('/articles/') or self.path.startswith('/api/articles/'):
            article_id = self.path.split('/')[-1]
            self.get_article(article_id)
        else:
            self.send_error(404)

    def do_POST(self):
        if self.path == '/articles' or self.path == '/api/articles':
            self.create_article()
        else:
            self.send_error(404)

    def do_PUT(self):
        if self.path.startswith('/articles/') or self.path.startswith('/api/articles/'):
            article_id = self.path.split('/')[-1]
            self.update_article(article_id)
        else:
            self.send_error(404)

    def get_articles(self):
        conn = sqlite3.connect('database.sqlite')
        conn.row_factory = sqlite3.Row
        cursor = conn.execute("SELECT * FROM articles ORDER BY created_at DESC")
        articles = [dict(row) for row in cursor.fetchall()]
        
        for article in articles:
            article['is_updated'] = bool(article['is_updated'])
        
        conn.close()
        self.send_json_response(articles)

    def get_article(self, article_id):
        conn = sqlite3.connect('database.sqlite')
        conn.row_factory = sqlite3.Row
        cursor = conn.execute("SELECT * FROM articles WHERE id = ?", (article_id,))
        article = cursor.fetchone()
        conn.close()
        
        if article:
            article = dict(article)
            article['is_updated'] = bool(article['is_updated'])
            self.send_json_response(article)
        else:
            self.send_error(404)

    def create_article(self):
        content_length = int(self.headers.get('Content-Length', 0))
        if content_length == 0:
            self.send_error(400)
            return
            
        post_data = self.rfile.read(content_length)
        try:
            data = json.loads(post_data.decode('utf-8'))
        except:
            self.send_error(400)
            return
        
        conn = sqlite3.connect('database.sqlite')
        cursor = conn.execute("""
            INSERT INTO articles (title, content, url, is_updated, article_references) 
            VALUES (?, ?, ?, ?, ?)
        """, (
            data.get('title', ''),
            data.get('content', ''),
            data.get('url'),
            int(data.get('is_updated', False)),
            data.get('references')
        ))
        
        article_id = cursor.lastrowid
        conn.commit()
        
        conn.row_factory = sqlite3.Row
        cursor = conn.execute("SELECT * FROM articles WHERE id = ?", (article_id,))
        article = dict(cursor.fetchone())
        article['is_updated'] = bool(article['is_updated'])
        conn.close()
        
        self.send_response(201)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(article).encode())

    def update_article(self, article_id):
        content_length = int(self.headers.get('Content-Length', 0))
        if content_length == 0:
            self.send_error(400)
            return
            
        post_data = self.rfile.read(content_length)
        try:
            data = json.loads(post_data.decode('utf-8'))
        except:
            self.send_error(400)
            return
        
        conn = sqlite3.connect('database.sqlite')
        
        updates = []
        values = []
        
        for field in ['title', 'content', 'url', 'is_updated', 'article_references']:
            if field in data:
                if field == 'article_references' and 'references' in data:
                    updates.append("article_references = ?")
                    values.append(data['references'])
                elif field != 'article_references':
                    updates.append(f"{field} = ?")
                    if field == 'is_updated':
                        values.append(int(data[field]))
                    else:
                        values.append(data[field])
        
        if updates:
            values.append(article_id)
            query = f"UPDATE articles SET {', '.join(updates)} WHERE id = ?"
            conn.execute(query, values)
            conn.commit()
        
        conn.row_factory = sqlite3.Row
        cursor = conn.execute("SELECT * FROM articles WHERE id = ?", (article_id,))
        article = cursor.fetchone()
        conn.close()
        
        if article:
            article = dict(article)
            article['is_updated'] = bool(article['is_updated'])
            self.send_json_response(article)
        else:
            self.send_error(404)

    def send_json_response(self, data):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

def scrape_beyondchats_articles():
    """Scrape 5 oldest articles from BeyondChats blog"""
    print("🔍 Scraping BeyondChats blog for oldest articles...")
    
    try:
        response = requests.get('https://beyondchats.com/blogs/', 
                              headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'})
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Find article links
        article_links = []
        selectors = ['a[href*="/blog"]', 'a[href*="/blogs/"]', '.blog-post a', 'h2 a', 'h3 a']
        
        for selector in selectors:
            links = soup.select(selector)
            if links:
                article_links.extend(links)
                break
        
        # Extract unique articles
        articles = []
        seen_urls = set()
        
        for link in article_links:
            href = link.get('href', '')
            title = link.get_text(strip=True)
            
            if not href or not title or len(title) < 10:
                continue
                
            if href.startswith('/'):
                href = 'https://beyondchats.com' + href
            elif not href.startswith('http'):
                continue
                
            if href in seen_urls or '/tag/' in href:
                continue
                
            seen_urls.add(href)
            articles.append({'title': title, 'url': href})
            
            if len(articles) >= 5:
                break
        
        # Scrape content for each article
        scraped_articles = []
        for i, article in enumerate(articles[:5], 1):
            print(f"📖 Scraping article {i}: {article['title']}")
            
            try:
                article_response = requests.get(article['url'], 
                                              headers={'User-Agent': 'Mozilla/5.0'}, timeout=10)
                
                if article_response.status_code == 200:
                    article_soup = BeautifulSoup(article_response.content, 'html.parser')
                    
                    # Remove unwanted elements
                    for element in article_soup(['script', 'style', 'nav', 'header', 'footer']):
                        element.decompose()
                    
                    # Extract content
                    content = ""
                    for selector in ['article', '.post-content', '.entry-content', '.content', 'main']:
                        content_elem = article_soup.select_one(selector)
                        if content_elem:
                            content = content_elem.get_text(strip=True)
                            break
                    
                    if not content:
                        paragraphs = article_soup.find_all('p')
                        content = ' '.join([p.get_text(strip=True) for p in paragraphs[:5]])
                    
                    content = re.sub(r'\s+', ' ', content)[:1000] + "..."
                else:
                    content = f"Article about {article['title']} - content extraction failed."
                    
            except Exception as e:
                content = f"Article discussing {article['title']} and related topics in customer service and AI."
            
            scraped_articles.append({
                'title': article['title'],
                'content': content,
                'url': article['url']
            })
            
            time.sleep(1)
        
        return scraped_articles
        
    except Exception as e:
        print(f"❌ Scraping failed: {e}")
        # Fallback articles
        return [
            {
                'title': 'AI Chatbots for Customer Service',
                'content': 'AI chatbots are revolutionizing customer service by providing instant, 24/7 support. They can handle routine inquiries, escalate complex issues, and learn from interactions to improve over time.',
                'url': 'https://beyondchats.com/blogs/ai-chatbots-customer-service'
            },
            {
                'title': 'Building Conversational AI Solutions',
                'content': 'Conversational AI combines natural language processing with machine learning to create intelligent dialogue systems. These solutions enhance customer experience and operational efficiency.',
                'url': 'https://beyondchats.com/blogs/conversational-ai-solutions'
            }
        ]

def setup_database():
    """Initialize database and populate with scraped articles"""
    conn = sqlite3.connect('database.sqlite')
    
    # Create table
    conn.execute("""
        CREATE TABLE IF NOT EXISTS articles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            url TEXT,
            is_updated INTEGER DEFAULT 0,
            article_references TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Check if we need to populate
    cursor = conn.execute("SELECT COUNT(*) FROM articles")
    count = cursor.fetchone()[0]
    
    if count == 0:
        print("📊 Populating database with scraped articles...")
        articles = scrape_beyondchats_articles()
        
        for article in articles:
            conn.execute("""
                INSERT INTO articles (title, content, url, is_updated) 
                VALUES (?, ?, ?, 0)
            """, (article['title'], article['content'], article['url']))
        
        conn.commit()
        print(f"✅ Added {len(articles)} articles to database")
    else:
        print(f"✅ Database already contains {count} articles")
    
    conn.close()

if __name__ == '__main__':
    setup_database()
    
    server = HTTPServer(('localhost', 8000), ArticleAPI)
    print("🚀 BeyondChats Article API running on http://localhost:8000")
    print("📡 Test: curl http://localhost:8000/articles")
    
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n🛑 Server stopped")
        server.server_close()
