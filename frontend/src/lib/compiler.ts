export interface Intent {
  name: string;
  confidence: number;
}

export interface Entity {
  type: string;
  value: string;
  position: [number, number];
}

export interface IntermediateRepresentation {
  action: string;
  target: string;
  params: Record<string, string>;
  sql_query?: string;
}

export interface CompilerResult {
  input: string;
  intent: Intent;
  entities: Entity[];
  ir: IntermediateRepresentation;
  output: string;
  executionTime: number;
}

export async function compile(input: string): Promise<CompilerResult> {
  try {
    const response = await fetch("/api/compile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ input }),
    });
    
    if (!response.ok) {
        throw new Error(`Backend error: ${response.statusText}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Compilation failed:", error);
    return {
      input,
      intent: { name: "ERROR", confidence: 0 },
      entities: [],
      ir: { action: "ERROR", target: "none", params: {} },
      output: `Error connecting to backend: ${error}`,
      executionTime: 0,
    };
  }
}

export interface Student {
  id: number;
  name: string;
  grade: string;
  department: string;
  gpa: number;
  age: number;
}

export async function fetchDatabase(): Promise<Student[]> {
  try {
    const response = await fetch("/api/database");
    if (!response.ok) return [];
    const data = await response.json();
    return data.students || [];
  } catch (error) {
    console.error("Failed to fetch db", error);
    return [];
  }
}

export const EXAMPLE_QUERIES = [
  "Show all students in department CS",
  "Add a student named John Miller",
  "How many students are enrolled?",
  "Find students with grade A",
  "Update student named Alice Johnson",
  "Average GPA of all students",
  "Delete student with id 4",
];
