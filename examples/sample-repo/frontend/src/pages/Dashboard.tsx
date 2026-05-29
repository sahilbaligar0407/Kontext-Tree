import { useProjects } from "../hooks/useProjects";
import { ProjectCard } from "../components/ProjectCard";
import { apiClient } from "../lib/api";

export function Dashboard() {
  const { projects, loading } = useProjects();

  if (loading) return <div>Loading projects...</div>;

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      {projects.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  );
}
