from flask import Flask, request, jsonify
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import os
import sys

app = Flask(__name__)

# Global variables for model
vectorizer = None
tfidf_matrix = None
sources = {}
meta = []
corpus = []

def load_csv(name):
    """Load CSV file safely"""
    try:
        csv_path = os.path.join(os.path.dirname(__file__), f"{name}.csv")
        return pd.read_csv(csv_path, engine="python", on_bad_lines="skip")
    except Exception as e:
        print(f"Error loading {name}.csv: {e}")
        return pd.DataFrame()

def row_to_text(row):
    """Convert row to text for TF-IDF"""
    return " ".join(
        str(val).lower()
        for val in row.values
        if pd.notna(val)
    )

def exact_match_clean(keyword, csv_name=None):
    """
    Clean exact match function for CSV fetching
    Args:
        keyword: Search term
        csv_name: Optional specific CSV to search (education, skills, jobs, exams, business, additional)
    Returns:
        Dictionary with exact matches from CSV
    """
    keyword = keyword.lower()
    results = {}
    
    # If specific CSV requested, search only that one
    if csv_name and csv_name in sources:
        df = sources[csv_name]
        if not df.empty:
            matches = df[df["text"].str.contains(keyword, na=False, case=False)]
            if not matches.empty:
                results[csv_name] = matches.to_dict('records')
        return {"csv_name": csv_name, "keyword": keyword, "results": results}
    
    # Search all CSVs
    for name, df in sources.items():
        if df.empty:
            continue
            
        matches = df[df["text"].str.contains(keyword, na=False, case=False)]
        if not matches.empty:
            results[name] = matches.to_dict('records')
    
    return {
        "keyword": keyword,
        "total_matches": sum(len(matches) for matches in results.values()),
        "csv_results": results
    }

def recommend_clean(input_text, top_k=5):
    """Simple recommendation using exact_match_clean only"""
    # Use exact_match_clean for all CSVs
    result = exact_match_clean(input_text)
    
    if result.get('total_matches', 0) > 0:
        return {
            "mode": "exact_match_clean",
            "input": input_text,
            "data": result
        }
    else:
        # Fallback if no matches found
        return {
            "mode": "fallback",
            "input": input_text,
            "data": {
                "Skill": ["Computer Basics", "Web Design", "Programming"],
                "Education": ["Computer Science"],
                "Subjects": ["Mathematics", "Programming"]
            }
        }

def initialize_model():
    """Initialize the ML model with all CSV files"""
    global vectorizer, tfidf_matrix, sources, meta, corpus
    
    print("Loading CSV files...")
    
    # Load all CSV files
    sources = {
        "education": load_csv("education"),
        "skills": load_csv("skills_or_courses"),
        "jobs": load_csv("jobs"),
        "exams": load_csv("exams"),
        "business": load_csv("business"),
        "additional": load_csv("additional")
    }
    
    print("Loaded rows:")
    for name, df in sources.items():
        print(f"{name}: {len(df)}")
    
    # Add text column to all dataframes
    for name, df in sources.items():
        if not df.empty and 'text' not in df.columns:
            df["text"] = df.apply(row_to_text, axis=1)
    
    # Build corpus and metadata
    corpus = []
    meta = []
    
    for source, df in sources.items():
        if df.empty:
            continue
        for i, text in enumerate(df["text"]):
            corpus.append(text)
            meta.append({
                "source": source,
                "index": i
            })
    
    print(f"Total corpus size: {len(corpus)}")
    
    # Create TF-IDF matrix
    if corpus:
        vectorizer = TfidfVectorizer(
            stop_words="english",
            ngram_range=(1, 2)
        )
        tfidf_matrix = vectorizer.fit_transform(corpus)
        print(f"TF-IDF matrix shape: {tfidf_matrix.shape}")
    else:
        print("No corpus data available")

@app.route('/api/exact_match', methods=['POST'])
def exact_match_endpoint():
    """Exact match search endpoint"""
    try:
        data = request.get_json()
        keyword = data.get('keyword', '')
        csv_name = data.get('csv_name', None)  # Optional specific CSV
        
        if not keyword:
            return jsonify({"error": "Keyword is required"}), 400
        
        print(f"Exact match search for: {keyword} in CSV: {csv_name or 'all'}")
        
        # Use exact_match_clean function
        result = exact_match_clean(keyword, csv_name)
        
        print(f"Found {result.get('total_matches', 0)} matches")
        
        return jsonify(result)
        
    except Exception as e:
        print(f"Error in exact_match endpoint: {e}")
        return jsonify({"error": "Failed to search exact matches"}), 500

@app.route('/api/recommend', methods=['POST'])
def recommend():
    """Main recommendation endpoint using exact_match_clean only"""
    try:
        data = request.get_json()
        career_path = data.get('careerPath', {})
        query = career_path.get('title', '')
        
        if not query:
            return jsonify({"error": "Career path title is required"}), 400
        
        print(f"Getting recommendations for: {query}")
        
        # Get recommendations using recommend_clean (exact_match_clean only)
        result = recommend_clean(query, top_k=7)
        
        print(f"Found structured data: {result}")
        
        return jsonify(result)
        
    except Exception as e:
        print(f"Error in recommend endpoint: {e}")
        return jsonify({"error": "Failed to get recommendations"}), 500

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "Python ML server is running", "model_loaded": vectorizer is not None})

if __name__ == '__main__':
    print("Starting Python ML Server...")
    initialize_model()
    app.run(host='localhost', port=5001, debug=True)
