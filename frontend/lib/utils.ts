export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(dateStr: string | null) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function timeAgo(dateStr: string | null) {
  if (!dateStr) return "";
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(dateStr);
}

export function truncate(str: string, length: number) {
  if (str.length <= length) return str;
  return str.slice(0, length) + "…";
}

export const GENRES = [
  "Fiction", "Non-Fiction", "Thriller", "Mystery", "Romance",
  "Fantasy", "Sci-Fi", "Philosophy", "Biography", "Poetry",
  "Historical", "Self-Help", "Horror", "Literary Fiction",
];

export const MOODS = [
  "Light & Fun", "Thought-Provoking", "Emotional", "Dark & Gritty",
  "Inspiring", "Adventurous", "Romantic", "Suspenseful",
];
