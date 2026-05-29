import { useState, useEffect } from "react";
import { apiClient } from "../lib/api";

export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.getProjects().then(setProjects).finally(() => setLoading(false));
  }, []);

  return { projects, loading };
}
