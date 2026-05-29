const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "must", "shall", "can", "need", "to", "of",
  "in", "for", "on", "with", "at", "by", "from", "as", "into", "through",
  "during", "before", "after", "above", "below", "between", "under",
  "again", "further", "then", "once", "here", "there", "when", "where",
  "why", "how", "all", "each", "few", "more", "most", "other", "some",
  "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too",
  "very", "just", "and", "but", "or", "if", "because", "until", "while",
  "about", "against", "what", "which", "who", "whom", "this", "that",
  "these", "those", "am", "it", "its", "i", "me", "my", "we", "our",
  "you", "your", "he", "him", "his", "she", "her", "they", "them", "their",
  "fix", "find", "get", "make", "use", "using", "work", "working",
]);

const KNOWN_TERMS = [
  "auth", "login", "signup", "signin", "dashboard", "route", "api",
  "database", "schema", "component", "page", "hook", "model", "payment",
  "upload", "project", "preview", "generation", "middleware", "jwt",
  "express", "react", "prisma", "frontend", "backend", "billing",
  "stripe", "video", "render", "landing", "redirect", "loading",
  "error", "debug", "test", "config", "env", "typescript", "javascript",
];

export function extractConcepts(query: string): string[] {
  const lower = query.toLowerCase();
  const concepts = new Set<string>();

  for (const term of KNOWN_TERMS) {
    if (lower.includes(term)) concepts.add(term);
  }

  const words = lower
    .replace(/[^a-z0-9\s/_-]/g, " ")
    .split(/[\s/_-]+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));

  for (const word of words) {
    concepts.add(word);
    if (word.endsWith("s") && word.length > 4) {
      concepts.add(word.slice(0, -1));
    }
  }

  return [...concepts];
}
