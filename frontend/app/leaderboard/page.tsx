"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { usersAPI } from "@/lib/api";

interface LeaderboardEntry {
  rank: number; id: string; name: string; avatar: string;
  streak: number; badge_count: number;
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

const RANK_STYLES: Record<number, { emoji: string; border: string; bg: string }> = {
  1: { emoji: "🥇", border: "rgba(255,215,0,0.4)", bg: "rgba(255,215,0,0.08)" },
  2: { emoji: "🥈", border: "rgba(192,192,192,0.4)", bg: "rgba(192,192,192,0.06)" },
  3: { emoji: "🥉", border: "rgba(205,127,50,0.4)", bg: "rgba(205,127,50,0.06)" },
};

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersAPI.leaderboard().then((res) => {
      setEntries(res.data.leaderboard);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "100px", paddingBottom: "60px", flex: 1 }}>
        <div className="section-container" style={{ maxWidth: "700px" }}>
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}
            style={{ textAlign: "center", marginBottom: "40px" }}
          >
            <h1>
              <span className="text-gradient">Leaderboard</span> 🏅
            </h1>
            <p style={{ fontSize: "1.05rem", color: "var(--cream-muted)" }}>
              Top readers ranked by streak and badges
            </p>
          </motion.div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "60px" }}>
              <p style={{ color: "var(--cream-dim)" }}>Loading rankings...</p>
            </div>
          ) : entries.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>🏆</div>
              <p style={{ color: "var(--cream-dim)" }}>No rankings yet. Start reading to claim the top spot!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {entries.map((entry, i) => {
                const rankStyle = RANK_STYLES[entry.rank];
                return (
                  <motion.div
                    key={entry.id}
                    custom={i + 1}
                    initial="hidden"
                    animate="visible"
                    variants={fadeUp}
                    className="glass-card"
                    style={{
                      padding: "20px 24px",
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      border: rankStyle ? `1px solid ${rankStyle.border}` : undefined,
                      background: rankStyle ? rankStyle.bg : undefined,
                    }}
                  >
                    <div style={{
                      width: "40px", textAlign: "center",
                      fontSize: rankStyle ? "1.5rem" : "1rem",
                      fontFamily: "var(--font-heading)",
                      fontWeight: 700,
                      color: rankStyle ? "var(--cream)" : "var(--cream-dim)",
                    }}>
                      {rankStyle ? rankStyle.emoji : `#${entry.rank}`}
                    </div>
                    <div
                      style={{
                        width: "40px", height: "40px", borderRadius: "50%",
                        background: "linear-gradient(135deg, var(--amber), var(--amber-dark))",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontWeight: 700, color: "var(--midnight)", fontSize: "0.9rem",
                        flexShrink: 0,
                      }}
                    >
                      {entry.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, color: "var(--cream)", fontSize: "0.95rem" }}>
                        {entry.name}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--amber)" }}>
                          🔥 {entry.streak}
                        </div>
                        <div style={{ fontSize: "0.7rem", color: "var(--cream-dim)" }}>streak</div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--cream)" }}>
                          🏆 {entry.badge_count}
                        </div>
                        <div style={{ fontSize: "0.7rem", color: "var(--cream-dim)" }}>badges</div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
