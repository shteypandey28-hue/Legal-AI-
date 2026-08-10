import sqlite3

def run():
    conn = sqlite3.connect('/Users/shrey/Desktop/AI legal builder/backend/lexdraft.db')
    cursor = conn.cursor()
    
    # 1. Add column to cases
    try:
        cursor.execute("ALTER TABLE cases ADD COLUMN template_id INTEGER REFERENCES court_templates(id);")
        print("Column template_id added to cases.")
    except sqlite3.OperationalError as e:
        print(f"Skipping alter: {e}")
        
    # 2. Seed Default Templates
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS court_templates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name VARCHAR(255) NOT NULL UNIQUE,
        court_name VARCHAR(500) NOT NULL,
        bench_name VARCHAR(500),
        is_default BOOLEAN,
        heading_format TEXT,
        case_title_format TEXT,
        party_layout TEXT,
        doc_title_format TEXT,
        introductory_affidavit TEXT,
        paragraph_numbering VARCHAR(100),
        drafting_conventions TEXT,
        prayer_format TEXT,
        verification_format TEXT,
        signature_block TEXT,
        font VARCHAR(100),
        margins VARCHAR(100),
        page_size VARCHAR(50),
        line_spacing VARCHAR(50),
        citation_style VARCHAR(100),
        footer_header TEXT,
        created_at DATETIME NOT NULL,
        updated_at DATETIME NOT NULL
    );
    """)
    
    templates = [
        ("Allahabad High Court", "High Court of Judicature at Allahabad", "", 1),
        ("Lucknow Bench", "High Court of Judicature at Allahabad", "Lucknow Bench", 0),
        ("Supreme Court of India", "Supreme Court of India", "", 0),
        ("U.P. State Public Services Tribunal", "State Public Services Tribunal, U.P.", "Indira Bhawan, Lucknow", 0),
        ("Central Administrative Tribunal", "Central Administrative Tribunal", "Allahabad Bench", 0)
    ]
    
    from datetime import datetime
    now = datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')
    
    for t in templates:
        try:
            cursor.execute("""
                INSERT INTO court_templates 
                (name, court_name, bench_name, is_default, created_at, updated_at) 
                VALUES (?, ?, ?, ?, ?, ?)
            """, (t[0], t[1], t[2], t[3], now, now))
        except sqlite3.IntegrityError:
            pass # already exists
            
    conn.commit()
    conn.close()
    print("Seeding complete.")

if __name__ == '__main__':
    run()
