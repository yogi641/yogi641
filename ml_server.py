import pandas as pd
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)

# Load CSV files
def load_csv(name):
    return pd.read_csv(
        name,
        engine="python",
        on_bad_lines="skip"
    )

print("Loading CSV files...")
try:
    education = load_csv("education.csv")
    skills = load_csv("skills_or_courses.csv")
    jobs = load_csv("jobs.csv")
    exams = load_csv("exams.csv")
    business = load_csv("business.csv")
    additional = load_csv("additional.csv")

    print("Loaded rows:")
    print("education:", len(education))
    print("skills:", len(skills))
    print("jobs:", len(jobs))
    print("exams:", len(exams))
    print("business:", len(business))
    print("additional:", len(additional))

    # Create text column for searching
    def row_to_text(row):
        return " ".join(
            str(val).lower()
            for val in row.values
            if pd.notna(val)
        )

    education["text"] = education.apply(row_to_text, axis=1)
    skills["text"] = skills.apply(row_to_text, axis=1)
    jobs["text"] = jobs.apply(row_to_text, axis=1)
    exams["text"] = exams.apply(row_to_text, axis=1)
    business["text"] = business.apply(row_to_text, axis=1)
    additional["text"] = additional.apply(row_to_text, axis=1)

    sources = {
        "education": education,
        "skills": skills,
        "jobs": jobs,
        "exams": exams,
        "business": business,
        "additional": additional
    }

except Exception as e:
    print(f"Error loading CSV files: {e}")
    sources = {}

@app.route('/search_by_keyword', methods=['POST'])
def search_by_keyword():
    try:
        data = request.get_json()
        keyword = data.get('keyword', '').lower()
        
        if not keyword:
            return jsonify({"error": "Keyword is required"}), 400

        if not sources:
            return jsonify({"error": "CSV data not loaded"}), 500

        results = {}

        for name, df in sources.items():
            matches = df[df.apply(lambda row: keyword in " ".join(map(str, row)).lower(), axis=1)]

            if not matches.empty:
                clean_df = matches.copy()

                # remove unwanted columns
                for col in ["ID", "text"]:
                    if col in clean_df.columns:
                        clean_df.drop(columns=col, inplace=True)

                # convert each column to a list
                results[name] = {
                    col: clean_df[col].tolist()
                    for col in clean_df.columns
                }

        print(f"Search results for '{keyword}': {list(results.keys())}")
        return jsonify(results)

    except Exception as e:
        print(f"Error in search_by_keyword: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "Python ML server running", "csv_loaded": len(sources) > 0})

if __name__ == '__main__':
    app.run(port=8000, debug=True)
