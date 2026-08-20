import { getAssignment } from "@/lib/assignments";
import AssignmentEditor from "@/components/AssignmentEditor";

export default function Home() {
  const assignment = getAssignment("assignment-01");

  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 22 }}>{assignment.title}</h1>
      <p style={{ color: "#aaa", marginBottom: 20 }}>{assignment.description}</p>
      <AssignmentEditor assignment={assignment} />
    </main>
  );
}
