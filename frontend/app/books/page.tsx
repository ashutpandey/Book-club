"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { booksAPI } from "@/lib/api";
import { GENRES } from "@/lib/utils";

interface Book {
  id: string;
  title: string;
  author: string;
  synopsis: string;
  cover_url: string;
  genre: string;
  mood: string;
  is_book_of_month: boolean;
  categories: string[];
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [spotlight, setSpotlight] = useState<Book | null>(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(page), per_page: "12" };
      if (search) params.search = search;
      if (genre) params.genre = genre;
      const res = await booksAPI.list(params);
      setBooks(res.data.books);
      setTotalPages(res.data.total_pages);
    } catch {
      // API not available — show empty
    } finally {
      setLoading(false);
    }
  }, [page, search, genre]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  useEffect(() => {
    // Fetch book of the month
    booksAPI.list({ book_of_month: "true" }).then((res) => {
      if (res.data.books.length > 0) setSpotlight(res.data.books[0]);
    }).catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchBooks();
  };

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "100px", paddingBottom: "60px", flex: 1 }}>
        <div className="section-container">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            <h1 style={{ marginBottom: "8px" }}>
              The <span className="text-gradient">Library</span> 📚
            </h1>
            <p style={{ fontSize: "1.05rem", color: "var(--cream-muted)", marginBottom: "32px" }}>
              Browse our curated collection. Filter by genre or search for your next read.
            </p>
          </motion.div>

          {/* Book of the Month Spotlight */}
          {spotlight && (
            <motion.div
              initial="hidden" animate="visible" variants={fadeUp} custom={1}
              className="glass-card"
              style={{
                padding: "32px",
                marginBottom: "40px",
                background: "linear-gradient(135deg, rgba(245,166,35,0.08), var(--glass-bg))",
                border: "1px solid rgba(245,166,35,0.2)",
                display: "flex",
                gap: "28px",
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <div style={{ flex: "0 0 auto" }}>
                <div className="badge-pill" style={{ marginBottom: "12px" }}>⭐ Book of the Month</div>
                {spotlight.cover_url ? (
                  <img
                    src={spotlight.cover_url}
                    alt={spotlight.title}
                    style={{
                      width: "140px",
                      height: "200px",
                      objectFit: "cover",
                      borderRadius: "var(--radius-md)",
                      boxShadow: "var(--shadow-lg)",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "140px",
                      height: "200px",
                      borderRadius: "var(--radius-md)",
                      background: "linear-gradient(135deg, var(--amber), var(--amber-dark))",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "3rem",
                    }}
                  >
                    📖
                  </div>
                )}
              </div>
              <div style={{ flex: 1, minWidth: "200px" }}>
                <h2 style={{ fontFamily: "var(--font-heading)", marginBottom: "4px" }}>
                  {spotlight.title}
                </h2>
                <p style={{ color: "var(--amber)", marginBottom: "12px", fontSize: "0.95rem" }}>
                  by {spotlight.author}
                </p>
                <p style={{ fontSize: "0.9rem", color: "var(--cream-muted)", lineHeight: 1.6, marginBottom: "16px" }}>
                  {spotlight.synopsis || "This month's featured read. Dive in and join the discussion!"}
                </p>
                <Link href={`/books/${spotlight.id}`} className="btn btn-primary btn-sm">
                  View Details →
                </Link>
              </div>
            </motion.div>
          )}

          {/* Search + Filter */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={2}>
            <div
              style={{
                display: "flex",
                gap: "12px",
                marginBottom: "32px",
                flexWrap: "wrap",
              }}
            >
              <form onSubmit={handleSearch} style={{ display: "flex", gap: "8px", flex: 1, minWidth: "200px" }}>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Search by title or author..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary btn-sm">Search</button>
              </form>

              <select
                className="input-field"
                value={genre}
                onChange={(e) => { setGenre(e.target.value); setPage(1); }}
                style={{ maxWidth: "200px", cursor: "pointer" }}
              >
                <option value="">All Genres</option>
                {GENRES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </motion.div>

          {/* Book Grid */}
          {loading ? (
            <div style={{ textAlign: "center", padding: "60px 0" }}>
              <div style={{ fontSize: "2rem", marginBottom: "12px" }}>☕</div>
              <p style={{ color: "var(--cream-dim)" }}>Brewing your library...</p>
            </div>
          ) : books.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "16px" }}>📭</div>
              <h3 style={{ fontFamily: "var(--font-heading)", marginBottom: "8px" }}>No books found</h3>
              <p style={{ color: "var(--cream-dim)" }}>
                {search || genre ? "Try adjusting your filters" : "The library is being stocked. Check back soon!"}
              </p>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: "24px",
              }}
            >
              {books.map((book, i) => (
                <motion.div key={book.id} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                  <Link href={`/books/${book.id}`} style={{ display: "block" }}>
                    <div
                      className="glass-card"
                      style={{
                        padding: "0",
                        overflow: "hidden",
                        cursor: "pointer",
                      }}
                    >
                      {book.cover_url ? (
                        <img
                          src={book.cover_url}
                          alt={book.title}
                          style={{ width: "100%", height: "280px", objectFit: "cover" }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            height: "280px",
                            background: `linear-gradient(135deg, hsl(${(i * 40) % 360}, 40%, 25%), hsl(${(i * 40 + 30) % 360}, 50%, 15%))`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "column",
                            gap: "8px",
                          }}
                        >
                          <span style={{ fontSize: "2.5rem" }}>📖</span>
                          <span style={{ fontSize: "0.75rem", color: "var(--cream-dim)", textAlign: "center", padding: "0 16px" }}>
                            {book.title}
                          </span>
                        </div>
                      )}
                      <div style={{ padding: "16px" }}>
                        <h4 style={{ fontSize: "0.95rem", fontFamily: "var(--font-heading)", color: "var(--cream)", marginBottom: "4px", lineHeight: 1.3 }}>
                          {book.title}
                        </h4>
                        <p style={{ fontSize: "0.8rem", color: "var(--cream-dim)", marginBottom: "8px" }}>
                          {book.author}
                        </p>
                        {book.genre && (
                          <span className="badge-pill" style={{ fontSize: "0.7rem" }}>
                            {book.genre}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "40px" }}>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{ opacity: page === 1 ? 0.4 : 1 }}
              >
                ← Prev
              </button>
              <span style={{ padding: "8px 16px", fontSize: "0.9rem", color: "var(--cream-dim)" }}>
                {page} / {totalPages}
              </span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                style={{ opacity: page === totalPages ? 0.4 : 1 }}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
