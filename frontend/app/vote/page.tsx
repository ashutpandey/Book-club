"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useAuthStore } from "@/lib/auth";
import { gamificationAPI } from "@/lib/api";

interface BookVote {
  id: string; book_title: string; book_author: string;
  vote_count: number; created_at: string;
}

export default function VotePage() {
  const { user } = useAuthStore();
  const [votes, setVotes] = useState<BookVote[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    gamificationAPI.getVotes().then((res) => {
      setVotes(res.data.votes);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSuggest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      await gamificationAPI.suggestBook({ book_title: newTitle, book_author: newAuthor });
      setNewTitle("");
      setNewAuthor("");
      const res = await gamificationAPI.getVotes();
      setVotes(res.data.votes);
    } catch { /* ignore */ }
  };

  const handleVote = async (voteId: string) => {
    try {
      await gamificationAPI.submitVote(voteId);
      const res = await gamificationAPI.getVotes();
      setVotes(res.data.votes);
    } catch { /* ignore */ }
  };

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "100px", paddingBottom: "60px", flex: 1 }}>
        <div className="section-container" style={{ maxWidth: "700px" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: "center", marginBottom: "40px" }}
          >
            <h1><span className="text-gradient">Skip-the-Line</span> 🗳️</h1>
            <p style={{ fontSize: "1.05rem", color: "var(--cream-muted)" }}>
              Suggest and vote on the next book for the club
            </p>
          </motion.div>

          {/* Suggest Form */}
          {user && (
            <motion.form
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSuggest}
              className="glass-card"
              style={{ padding: "28px", marginBottom: "32px" }}
            >
              <h3 style={{ fontFamily: "var(--font-heading)", marginBottom: "16px" }}>📖 Suggest a Book</h3>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <input className="input-field" placeholder="Book title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} style={{ flex: 2, minWidth: "150px" }} required />
                <input className="input-field" placeholder="Author (optional)" value={newAuthor} onChange={(e) => setNewAuthor(e.target.value)} style={{ flex: 1, minWidth: "120px" }} />
                <button type="submit" className="btn btn-primary btn-sm">Suggest</button>
              </div>
            </motion.form>
          )}

          {/* Votes List */}
          {loading ? (
            <div style={{ textAlign: "center", padding: "40px" }}>
              <p style={{ color: "var(--cream-dim)" }}>Loading suggestions...</p>
            </div>
          ) : votes.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px" }}>
              <p style={{ color: "var(--cream-dim)" }}>No suggestions yet. Be the first!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {votes.sort((a, b) => b.vote_count - a.vote_count).map((v, i) => (
                <motion.div key={v.id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card"
                  style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: "16px" }}
                >
                  <button onClick={() => handleVote(v.id)}
                    style={{
                      width: "50px", height: "50px", borderRadius: "var(--radius-md)",
                      background: "var(--amber-glow)", border: "1px solid rgba(245,166,35,0.2)",
                      color: "var(--amber)", fontSize: "1.1rem", fontWeight: 700, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexDirection: "column", gap: "2px", fontFamily: "var(--font-body)",
                      transition: "all 0.2s",
                    }}
                  >
                    ▲<span style={{ fontSize: "0.8rem" }}>{v.vote_count}</span>
                  </button>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: "var(--cream)", fontSize: "0.95rem" }}>{v.book_title}</div>
                    {v.book_author && <div style={{ fontSize: "0.8rem", color: "var(--cream-dim)" }}>by {v.book_author}</div>}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
