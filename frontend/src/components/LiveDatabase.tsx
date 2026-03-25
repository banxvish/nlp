import { useEffect, useState } from "react";
import { fetchDatabase, type Student } from "@/lib/compiler";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Database } from "lucide-react";

interface LiveDatabaseProps {
  refreshTrigger: number;
}

export default function LiveDatabase({ refreshTrigger }: LiveDatabaseProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await fetchDatabase();
      setStudents(data);
      setLoading(false);
    };
    loadData();
  }, [refreshTrigger]);

  const handleExport = () => {
    const headers = ["ID", "Name", "Department", "Grade", "GPA"];
    const csvContent = [
      headers.join(","),
      ...students.map(s => [s.id, s.name, s.department, s.grade, s.gpa].join(","))
    ].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'database_export.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-4 shadow-sm h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-entity" />
            <h3 className="font-mono text-lg font-bold">Live Records View ({students.length})</h3>
        </div>
        <button 
          onClick={handleExport}
          className="text-xs font-mono font-medium rounded-full bg-primary/10 text-primary border border-primary/20 px-3 py-1 hover:bg-primary hover:text-primary-foreground transition-colors shadow-[0_0_10px_hsl(var(--primary)/0.2)]"
        >
          Export CSV
        </button>
      </div>
      
      <div className="rounded-md border border-border/50 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[80px]">ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Dept</TableHead>
              <TableHead>Grade</TableHead>
              <TableHead className="text-right">GPA</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                  No records found in database.
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id} className={loading ? "opacity-50 transition-opacity" : "transition-opacity"}>
                  <TableCell className="font-mono">{student.id.toString()}</TableCell>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.department}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {student.grade}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono">{student.gpa.toFixed(2)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
