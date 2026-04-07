"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useAuthStore } from "@/lib/auth";
import { adminAPI, booksAPI } from "@/lib/api";
import { GENRES, MOODS } from "@/lib/utils";

interface Analytics {
  total_users: number; total_books: number; total_comments: number;
  total_doodles: number; total_checkins: number;
  top_commenters: { name: string; count: number }[];
}

export default function AdminPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<"books" | "quotes" | "analytics">("books");
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  // Book form
  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [bookSynopsis, setBookSynopsis] = useState("");
  const [bookGenre, setBookGenre] = useState("");
  const [bookMood, setBookMood] = useState("");
  const [bookCover, setBookCover] = useState("");
  const [bookCategories, setBookCategories] = useState("");
  const [bookMsg, setBookMsg] = useState("");

  // Quote form
  const [quoteContent, setQuoteContent] = useState("");
  const [quoteAuthor, setQuoteAuthor] = useState("");
  const [quoteMsg, setQuoteMsg] = useState("");

  useEffect(() => {
    if (activeTab === "analytics") {
      adminAPI.analytics().then((res) => setAnalytics(res.data.analytics)).catch(() => {});
    }
  }, [activeTab]);

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await booksAPI.create({
        title: bookTitle, author: bookAuthor, synopsis: bookSynopsis,
        genre: bookGenre, mood: bookMood, cover_url: bookCover,
        categories: bookCategories.split(",").map((c) => c.trim()).filter(Boolean),
      });
      setBookMsg("✅ Book added!");
      setBookTitle(""); setBookAuthor(""); setBookSynopsis("");
      setBookGenre(""); setBookMood(""); setBookCover(""); setBookCategories("");
    } catch { setBookMsg("❌ Failed to add book"); }
  };

  const handleSetQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminAPI.setQuote({ content: quoteContent, author: quoteAuthor });
      setQuoteMsg("✅ Quote updated!");
      setQuoteContent(""); setQuoteAuthor("");
    } catch { setQuoteMsg("❌ Failed to update quote"); }
  };

  if (user?.role !== "admin") {
    return (
      <>
        <Navbar />
        <main style={{ paddingTop: "120px", textAlign: "center", flex: 1 }}>
          <h2>🔒 Admin Access Required</h2>
          <p style={{ color: "var(--cream-dim)", marginTop: "8px" }}>You do not have permission to access this page.</p>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "100px", paddingBottom: "60px", flex: 1 }}>
        <div className="section-container" style={{ maxWidth: "900px" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ marginBottom: "8px" }}>
              <span className="text-gradient">Admin Panel</span> ⚙️
            </h1>
            <p style={{ color: "var(--cream-muted)", marginBottom: "32px" }}>
              Manage books, quotes, and view analytics.
            </p>
          </motion.div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: "0", borderBottom: "1px solid var(--glass-border)", marginBottom: "32px" }}>
            {(["books", "quotes", "analytics"] as const).map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                style={{
                  padding: "12px 24px", background: "none", border: "none",
                  borderBottom: activeTab === tab ? "2px solid var(--amber)" : "2px solid transparent",
                  color: activeTab === tab ? "var(--amber)" : "var(--cream-dim)",
                  fontFamily: "var(--font-body)", fontWeight: 500, fontSize: "0.9rem",
                  cursor: "pointer", textTransform: "capitalize",
                }}
              >
                {tab === "books" ? "📚 " : tab === "quotes" ? "💬 " : "📊 "}{tab}
              </button>
            ))}
          </div>

          {/* Add Book Tab */}
          {activeTab === "books" && (
            <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              onSubmit={handleAddBook} className="glass-card" style={{ padding: "32px" }}
            >
              <h3 style={{ fontFamily: "var(--font-heading)", marginBottom: "24px" }}>Add New Book</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div>
                    <label className="input-label">Title *</label>
                    <input className="input-field" value={bookTitle} onChange={(e) => setBookTitle(e.target.value)} required />
                  </div>
                  <div>
                    <label className="input-label">Author *</label>
                    <input className="input-field" value={bookAuthor} onChange={(e) => setBookAuthor(e.target.value)} required />
                  </div>
                </div>
                <div>
                  <label className="input-label">Synopsis</label>
                  <textarea className="input-field" rows={3} value={bookSynopsis} onChange={(e) => setBookSynopsis(e.target.value)} style={{ resize: "vertical" }} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div>
                    <label className="input-label">Genre</label>
                    <select className="input-field" value={bookGenre} onChange={(e) => setBookGenre(e.target.value)} style={{ cursor: "pointer" }}>
                      <option value="">Select genre</option>
                      {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Mood</label>
                    <select className="input-field" value={bookMood} onChange={(e) => setBookMood(e.target.value)} style={{ cursor: "pointer" }}>
                      <option value="">Select mood</option>
                      {MOODS.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="input-label">Cover Image URL</label>
                  <input className="input-field" placeholder="https://..." value={bookCover} onChange={(e) => setBookCover(e.target.value)} />
                </div>
                <div>
                  <label className="input-label">Categories (comma-separated)</label>
                  <input className="input-field" placeholder="Fiction, Indian Literature, Bestseller" value={bookCategories} onChange={(e) => setBookCategories(e.target.value)} />
                </div>
                {bookMsg && <p style={{ color: bookMsg.includes("✅") ? "var(--success)" : "var(--error)", fontSize: "0.9rem" }}>{bookMsg}</p>}
                <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Add Book</button>
              </div>
            </motion.form>
          )}

          {/* Quote Tab */}
          {activeTab === "quotes" && (
            <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              onSubmit={handleSetQuote} className="glass-card" style={{ padding: "32px" }}
            >
              <h3 style={{ fontFamily: "var(--font-heading)", marginBottom: "24px" }}>Set Quote of the Day</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <label className="input-label">Quote *</label>
                  <textarea className="input-field" rows={3} value={quoteContent} onChange={(e) => setQuoteContent(e.target.value)} required placeholder="A reader lives a thousand lives..." style={{ resize: "vertical" }} />
                </div>
                <div>
                  <label className="input-label">Author</label>
                  <input className="input-field" value={quoteAuthor} onChange={(e) => setQuoteAuthor(e.target.value)} placeholder="George R.R. Martin" />
                </div>
                {quoteMsg && <p style={{ color: quoteMsg.includes("✅") ? "var(--success)" : "var(--error)", fontSize: "0.9rem" }}>{quoteMsg}</p>}
                <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Update Quote</button>
              </div>
            </motion.form>
          )}

          {/* Analytics Tab */}
          {activeTab === "analytics" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {analytics ? (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "16px", marginBottom: "32px" }}>
                    {[
                      { label: "Users", value: analytics.total_users, icon: "👥" },
                      { label: "Books", value: analytics.total_books, icon: "📚" },
                      { label: "Comments", value: analytics.total_comments, icon: "💬" },
                      { label: "Doodles", value: analytics.total_doodles, icon: "🎨" },
                      { label: "Check-ins", value: analytics.total_checkins, icon: "✅" },
                    ].map((stat) => (
                      <div key={stat.label} className="glass-card" style={{ padding: "24px", textAlign: "center" }}>
                        <div style={{ fontSize: "1.5rem", marginBottom: "4px" }}>{stat.icon}</div>
                        <div style={{ fontFamily: "var(--font-heading)", fontSize: "2rem", fontWeight: 700, color: "var(--amber)" }}>{stat.value}</div>
                        <p style={{ fontSize: "0.8rem", color: "var(--cream-dim)" }}>{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  {analytics.top_commenters.length > 0 && (
                    <div className="glass-card" style={{ padding: "24px" }}>
                      <h4 style={{ fontFamily: "var(--font-heading)", marginBottom: "16px" }}>🏆 Top Commenters</h4>
                      {analytics.top_commenters.map((tc, i) => (
                        <div key={tc.name} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: i < analytics.top_commenters.length - 1 ? "1px solid var(--glass-border)" : "none" }}>
                          <span style={{ color: "var(--cream)" }}>#{i + 1} {tc.name}</span>
                          <span style={{ color: "var(--amber)" }}>{tc.count} comments</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div style={{ textAlign: "center", padding: "40px" }}>
                  <p style={{ color: "var(--cream-dim)" }}>Loading analytics...</p>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
