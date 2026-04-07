"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { booksAPI, communityAPI } from "@/lib/api";
import { useAuthStore } from "@/lib/auth";
import { timeAgo } from "@/lib/utils";

interface Book {
  id: string; title: string; author: string; synopsis: string;
  cover_url: string; genre: string; mood: string;
  deep_dive_rating: number; is_book_of_month: boolean; categories: string[];
}

interface Comment {
  id: string; content: string; insight_type: string | null;
  user_name: string; user_avatar: string; upvote_count: number;
  upvotes: string[]; created_at: string;
}

export default function BookDetailPage() {
  const params = useParams();
  const bookId = params.id as string;
  const { user } = useAuthStore();

  const [book, setBook] = useState<Book | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isInsight, setIsInsight] = useState(false);
  const [activeTab, setActiveTab] = useState<"discussion" | "doodles" | "plot-twists">("discussion");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!bookId) return;
    booksAPI.get(bookId).then((res) => {
      setBook(res.data.book);
      setLoading(false);
    }).catch(() => setLoading(false));

    communityAPI.getComments(bookId).then((res) => {
      setComments(res.data.comments);
    }).catch(() => {});
  }, [bookId]);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const res = await communityAPI.addComment({
        book_id: bookId,
        content: newComment,
        insight_type: isInsight ? "mind_blowing" : undefined,
      });
      setComments([res.data.comment, ...comments]);
      setNewComment("");
      setIsInsight(false);
    } catch { /* ignore */ }
  };

  const handleUpvote = async (commentId: string) => {
    try {
      await communityAPI.upvoteComment(commentId);
      setComments(comments.map((c) =>
        c.id === commentId
          ? { ...c, upvote_count: c.upvotes.includes(user?.id || "") ? c.upvote_count - 1 : c.upvote_count + 1 }
          : c
      ));
    } catch { /* ignore */ }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main style={{ paddingTop: "120px", textAlign: "center", flex: 1 }}>
          <p style={{ color: "var(--cream-dim)" }}>Loading book details...</p>
        </main>
      </>
    );
  }

  if (!book) {
    return (
      <>
        <Navbar />
        <main style={{ paddingTop: "120px", textAlign: "center", flex: 1 }}>
          <h2>Book not found</h2>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "100px", paddingBottom: "60px", flex: 1 }}>
        <div className="section-container">
          {/* Book Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{
              display: "flex",
              gap: "32px",
              marginBottom: "48px",
              flexWrap: "wrap",
            }}
          >
            {/* Cover */}
            <div style={{ flex: "0 0 auto" }}>
              {book.cover_url ? (
                <img
                  src={book.cover_url}
                  alt={book.title}
                  style={{
                    width: "220px",
                    height: "320px",
                    objectFit: "cover",
                    borderRadius: "var(--radius-lg)",
                    boxShadow: "var(--shadow-lg)",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "220px",
                    height: "320px",
                    borderRadius: "var(--radius-lg)",
                    background: "linear-gradient(135deg, var(--amber), var(--amber-dark))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "4rem",
                    boxShadow: "var(--shadow-lg)",
                  }}
                >
                  📖
                </div>
              )}
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: "250px" }}>
              {book.is_book_of_month && (
                <div className="badge-pill" style={{ marginBottom: "12px" }}>⭐ Book of the Month</div>
              )}
              <h1 style={{ marginBottom: "8px" }}>{book.title}</h1>
              <p style={{ fontSize: "1.1rem", color: "var(--amber)", marginBottom: "16px" }}>
                by {book.author}
              </p>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
                {book.genre && <span className="badge-pill">{book.genre}</span>}
                {book.mood && <span className="badge-pill">{book.mood}</span>}
                {book.categories?.map((c) => (
                  <span key={c} className="badge-pill" style={{ background: "var(--glass-shine)", color: "var(--cream-muted)" }}>
                    {c}
                  </span>
                ))}
              </div>
              <p style={{ fontSize: "0.95rem", color: "var(--cream-muted)", lineHeight: 1.7 }}>
                {book.synopsis || "No synopsis available yet. Add one in the admin panel!"}
              </p>
              {book.deep_dive_rating > 0 && (
                <div style={{ marginTop: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "0.85rem", color: "var(--cream-dim)" }}>Deep Dive:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} style={{ color: star <= book.deep_dive_rating ? "var(--amber)" : "var(--cream-dim)", fontSize: "1.1rem" }}>
                      ★
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Tabs */}
          <div
            style={{
              display: "flex",
              gap: "0",
              borderBottom: "1px solid var(--glass-border)",
              marginBottom: "24px",
            }}
          >
            {([
              { key: "discussion", label: "💬 Discussion", count: comments.length },
              { key: "doodles", label: "🎨 Doodles" },
              { key: "plot-twists", label: "🌀 Plot Twists" },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: "12px 24px",
                  background: "none",
                  border: "none",
                  borderBottom: activeTab === tab.key ? "2px solid var(--amber)" : "2px solid transparent",
                  color: activeTab === tab.key ? "var(--amber)" : "var(--cream-dim)",
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                {tab.label} {"count" in tab ? `(${tab.count})` : ""}
              </button>
            ))}
          </div>

          {/* Discussion Tab */}
          {activeTab === "discussion" && (
            <div>
              {/* Comment Form */}
              {user && (
                <form onSubmit={handleComment} style={{ marginBottom: "32px" }}>
                  <textarea
                    className="input-field"
                    placeholder="Share your thoughts on this book..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={3}
                    style={{ resize: "vertical", marginBottom: "12px" }}
                  />
                  <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", color: "var(--cream-muted)", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={isInsight}
                        onChange={(e) => setIsInsight(e.target.checked)}
                        style={{ accentColor: "var(--amber)" }}
                      />
                      💡 Mark as Mind-Blowing Insight
                    </label>
                    <button type="submit" className="btn btn-primary btn-sm" style={{ marginLeft: "auto" }}>
                      Post Comment
                    </button>
                  </div>
                </form>
              )}

              {/* Comments List */}
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {comments.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px 0" }}>
                    <p style={{ color: "var(--cream-dim)" }}>No comments yet. Be the first to share your thoughts! 💬</p>
                  </div>
                ) : (
                  comments.map((comment) => (
                    <motion.div
                      key={comment.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-card"
                      style={{
                        padding: "20px",
                        border: comment.insight_type === "mind_blowing"
                          ? "1px solid rgba(245,166,35,0.3)"
                          : undefined,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div
                            style={{
                              width: "32px", height: "32px", borderRadius: "50%",
                              background: "linear-gradient(135deg, var(--amber), var(--amber-dark))",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: "0.75rem", fontWeight: 700, color: "var(--midnight)",
                            }}
                          >
                            {comment.user_name?.charAt(0).toUpperCase() || "?"}
                          </div>
                          <div>
                            <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--cream)" }}>
                              {comment.user_name}
                            </span>
                            {comment.insight_type === "mind_blowing" && (
                              <span style={{ marginLeft: "8px", fontSize: "0.75rem" }}>💡 Mind-Blowing</span>
                            )}
                          </div>
                        </div>
                        <span style={{ fontSize: "0.75rem", color: "var(--cream-dim)" }}>
                          {timeAgo(comment.created_at)}
                        </span>
                      </div>
                      <p style={{ fontSize: "0.9rem", color: "var(--cream-muted)", lineHeight: 1.6, marginBottom: "12px" }}>
                        {comment.content}
                      </p>
                      <button
                        onClick={() => handleUpvote(comment.id)}
                        style={{
                          background: "none", border: "none", cursor: "pointer",
                          color: "var(--cream-dim)", fontSize: "0.85rem",
                          display: "flex", alignItems: "center", gap: "4px",
                          padding: "4px 8px", borderRadius: "var(--radius-sm)",
                          transition: "all 0.2s",
                        }}
                      >
                        ▲ {comment.upvote_count}
                      </button>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "doodles" && (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>🎨</div>
              <p style={{ color: "var(--cream-dim)" }}>Doodle wall coming soon! Upload book-inspired art.</p>
            </div>
          )}

          {activeTab === "plot-twists" && (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>🌀</div>
              <p style={{ color: "var(--cream-dim)" }}>Plot Twist Sandbox coming soon! Rewrite endings.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
