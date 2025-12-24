module.exports = {
    // Google Gemini API key
    GEMINI_API_KEY: 'AIzaSyDGOeivIHcB9MrQcPsH_cIlZoqowG2bWw8',
    
    // API configuration
    API_URL: 'http://localhost:8000',
    
    // Google search configuration
    GOOGLE_SEARCH_DELAY: 2000, // ms between searches
    MAX_SEARCH_RESULTS: 2,
    
    // Content scraping configuration
    SCRAPING_TIMEOUT: 10000, // ms
    MAX_CONTENT_LENGTH: 2000, // characters
    
    // Gemini configuration
    GEMINI_MODEL: 'gemini-1.5-flash',
    
    // User agents for web scraping
    USER_AGENTS: [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    ]
};
