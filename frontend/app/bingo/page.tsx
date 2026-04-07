"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { gamificationAPI } from "@/lib/api";

interface BingoCell {
  challenge: string;
  checked: boolean;
}

export default function BingoPage() {
  const [cells, setCells] = useState<BingoCell[]>([]);
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    gamificationAPI.getBingo().then((res) => {
      setCells(res.data.bingo.cells);
      setPoints(res.data.bingo.points);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleToggle = async (index: number) => {
    if (index === 12) return; // Free space
    try {
      const res = await gamificationAPI.checkBingo(index);
      setCells((prev) =>
        prev.map((cell, i) =>
          i === index ? { ...cell, checked: res.data.checked } : cell
        )
      );
      setPoints(res.data.points);
    } catch { /* ignore */ }
  };

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "100px", paddingBottom: "60px", flex: 1 }}>
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: "center", marginBottom: "40px" }}
          >
            <h1>
              Book <span className="text-gradient">Bingo</span> 🎯
            </h1>
            <p style={{ fontSize: "1.05rem", color: "var(--cream-muted)", marginBottom: "8px" }}>
              Complete challenges. Earn points. Get bingo!
            </p>
            <div className="badge-pill" style={{ display: "inline-flex", fontSize: "0.9rem", padding: "6px 16px" }}>
              ⭐ {points} Points
            </div>
          </motion.div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "60px" }}>
              <p style={{ color: "var(--cream-dim)" }}>Loading your bingo card...</p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gap: "8px",
                maxWidth: "700px",
                margin: "0 auto",
              }}
            >
              {cells.map((cell, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleToggle(i)}
                  style={{
                    aspectRatio: "1",
                    padding: "12px 8px",
                    borderRadius: "var(--radius-md)",
                    border: cell.checked
                      ? "2px solid var(--amber)"
                      : "1px solid var(--glass-border)",
                    background: cell.checked
                      ? "linear-gradient(135deg, rgba(245,166,35,0.2), rgba(245,166,35,0.05))"
                      : "var(--glass-bg)",
                    color: cell.checked ? "var(--amber)" : "var(--cream-muted)",
                    cursor: i === 12 ? "default" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    fontSize: "0.7rem",
                    fontWeight: 500,
                    fontFamily: "var(--font-body)",
                    lineHeight: 1.3,
                    transition: "all 0.2s",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {cell.checked && (
                    <div
                      style={{
                        position: "absolute",
                        top: "4px",
                        right: "4px",
                        fontSize: "0.7rem",
                      }}
                    >
                      ✓
                    </div>
                  )}
                  {cell.challenge}
                </motion.button>
              ))}
            </motion.div>
          )}

          <div style={{ textAlign: "center", marginTop: "32px" }}>
            <p style={{ color: "var(--cream-dim)", fontSize: "0.85rem" }}>
              Click a cell to mark it complete. Complete a row, column, or diagonal for bonus points!
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
