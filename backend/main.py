from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import time
import re
import sqlite3

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CompileRequest(BaseModel):
    input: str

# Database Setup
def init_db():
    conn = sqlite3.connect("students.db")
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        grade TEXT,
        department TEXT,
        gpa REAL,
        age INTEGER
    )''')
    
    # Insert mock data if empty
    c.execute("SELECT COUNT(*) FROM students")
    if c.fetchone()[0] == 0:
        initial_data = [
            ("Alice Johnson", "A", "CS", 3.8, 21),
            ("Bob Smith", "B", "EE", 3.2, 22),
            ("Carol White", "A", "CS", 3.9, 20),
            ("David Brown", "C", "ME", 2.8, 23),
            ("Eve Davis", "A", "CS", 3.7, 21),
        ]
        c.executemany("INSERT INTO students (name, grade, department, gpa, age) VALUES (?, ?, ?, ?, ?)", initial_data)
        conn.commit()
    conn.close()

init_db()

def get_db_connection():
    conn = sqlite3.connect("students.db")
    conn.row_factory = sqlite3.Row
    return conn

PATTERNS = [
    {"keywords": ["show", "list", "display", "get", "find"], "intent": "QUERY", "action": "SELECT", "target": "students"},
    {"keywords": ["add", "create", "insert", "register", "enroll"], "intent": "INSERT", "action": "INSERT", "target": "students"},
    {"keywords": ["update", "change", "modify", "edit"], "intent": "UPDATE", "action": "UPDATE", "target": "students"},
    {"keywords": ["delete", "remove", "drop"], "intent": "DELETE", "action": "DELETE", "target": "students"},
    {"keywords": ["count", "how many", "total"], "intent": "AGGREGATE", "action": "COUNT", "target": "students"},
    {"keywords": ["average", "avg", "mean"], "intent": "AGGREGATE", "action": "AVG", "target": "students"},
]

ENTITY_PATTERNS = [
    {"regex": r"(?:named?|called?)\s+\"?([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)\"?", "type": "name"},
    {"regex": r"(?:id|roll\s*(?:no|number)?)\s*[:=]?\s*(\d+)", "type": "id"},
    {"regex": r"(?:grade|class|year)\s*[:=]?\s*([A-Za-z0-9]+)", "type": "grade"},
    {"regex": r"(?:age)\s*[:=]?\s*(\d+)", "type": "age"},
    {"regex": r"(?:department|dept)\s+(?:of\s+)?([A-Za-z]+)", "type": "department"},
    {"regex": r"(?:gpa|cgpa)\s*(?:above|below|greater|less|>|<|=)?\s*([\d.]+)", "type": "gpa"},
]

@app.get("/api/database")
def get_database():
    conn = get_db_connection()
    students = conn.execute("SELECT * FROM students").fetchall()
    conn.close()
    return {"students": [dict(s) for s in students]}

@app.post("/api/compile")
def compile_nl(request: CompileRequest):
    start = time.perf_counter()
    input_text = request.input
    lower = input_text.lower()

    # Intent recognition
    matched = next((p for p in PATTERNS if any(k in lower for k in p["keywords"])), PATTERNS[0])
    confidence = 0.92 if any(k in lower for k in matched["keywords"]) else 0.6
    intent = {"name": matched["intent"], "confidence": confidence}

    # Entity extraction
    entities = []
    for ep in ENTITY_PATTERNS:
        for match in re.finditer(ep["regex"], input_text, re.IGNORECASE):
            entities.append({
                "type": ep["type"],
                "value": match.group(1),
                "position": [match.start(), match.end()]
            })

    params = {e["type"]: e["value"] for e in entities}
    
    # Generate SQL logic
    sql_query = ""
    action = matched["action"]
    if action == "SELECT":
        conds = []
        if "name" in params: conds.append(f"name LIKE '%{params['name']}%'")
        if "department" in params: conds.append(f"department = '{params['department']}'")
        if "grade" in params: conds.append(f"grade = '{params['grade']}'")
        if "id" in params: conds.append(f"id = {params['id']}")
        where = " WHERE " + " AND ".join(conds) if conds else ""
        sql_query = f"SELECT * FROM students{where};"
    elif action == "COUNT":
        sql_query = "SELECT COUNT(*) FROM students;"
    elif action == "AVG":
        sql_query = "SELECT AVG(gpa) FROM students;"
    elif action == "INSERT":
        gpa = params.get('gpa', 0.0)
        age = params.get('age', 18)
        sql_query = f"INSERT INTO students (name, grade, department, gpa, age) VALUES ('{params.get('name','Unknown')}', '{params.get('grade','N/A')}', '{params.get('department','N/A')}', {gpa}, {age});"
    elif action == "UPDATE":
        updates = []
        if "grade" in params: updates.append(f"grade = '{params['grade']}'")
        if "department" in params: updates.append(f"department = '{params['department']}'")
        if "gpa" in params: updates.append(f"gpa = {params['gpa']}")
        set_clause = ", ".join(updates) if updates else "grade = grade"
        
        if "id" in params:
            sql_query = f"UPDATE students SET {set_clause} WHERE id = {params['id']};"
        elif "name" in params:
            sql_query = f"UPDATE students SET {set_clause} WHERE name LIKE '%{params['name']}%';"
        else:
            sql_query = f"UPDATE students SET {set_clause};"
            
    elif action == "DELETE":
        if "id" in params:
            sql_query = f"DELETE FROM students WHERE id = {params['id']};"
        elif "name" in params:
            sql_query = f"DELETE FROM students WHERE name LIKE '%{params['name']}%';"
        else:
            sql_query = "DELETE FROM students;"

    ir = {"action": matched["action"], "target": matched["target"], "params": params, "sql_query": sql_query}

    # Actually execute against SQLite
    output = ""
    conn = get_db_connection()
    c = conn.cursor()
    
    try:
        # Avoid multi-statement execution errors by taking only first
        sql_to_run = sql_query.split(';')[0]
        
        if action == "SELECT":
            c.execute(sql_to_run)
            results = c.fetchall()
            if results:
                lines = [f"Found {len(results)} student(s):"]
                for s in results:
                    lines.append(f"  [{s['id']}] {s['name']} | Dept: {s['department']} | GPA: {s['gpa']} | Grade: {s['grade']}")
                output = "\n".join(lines)
            else:
                output = "No students found matching the criteria."
        elif action == "COUNT":
            c.execute(sql_to_run)
            count = c.fetchone()[0]
            output = f"Total students: {count}"
        elif action == "AVG":
            c.execute(sql_to_run)
            avg = c.fetchone()[0]
            output = f"Average GPA: {avg:.2f}" if avg else "Average GPA: 0.00"
        else:
            c.execute(sql_to_run)
            conn.commit()
            rows_affected = c.rowcount
            output = f"✓ {action} successful. {rows_affected} row(s) affected."
    except Exception as e:
        output = f"SQLite Execution Error: {str(e)}"
    finally:
        conn.close()

    execution_time = (time.perf_counter() - start) * 1000

    return {
        "input": input_text,
        "intent": intent,
        "entities": entities,
        "ir": ir,
        "output": output,
        "executionTime": execution_time
    }
