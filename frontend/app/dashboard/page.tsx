"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useAuthStore } from "@/lib/auth";
import { gamificationAPI } from "@/lib/api";

const READING_BENEFITS = [
  { min: 0, title: "Start Your Journey", desc: "Check in daily to build your streak!", icon: "🌱" },
  { min: 1, title: "Stress Relief", desc: "Reading for just 6 minutes reduces stress by 68%", icon: "🧘" },
  { min: 3, title: "Memory Boost", desc: "Regular reading strengthens neural pathways", icon: "🧠" },
  { min: 7, title: "Vocabulary Growth", desc: "You're absorbing new words daily", icon: "📝" },
  { min: 14, title: "Empathy Builder", desc: "Fiction reading increases empathy", icon: "❤️" },
  { min: 21, title: "Habit Formed", desc: "Reading is now part of your routine!", icon: "⭐" },
  { min: 30, title: "Deep Thinker", desc: "A month of reading transforms your worldview", icon: "💎" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export default function DashboardPage() {
  const { user, fetchUser } = useAuthStore();
  const [streak, setStreak] = useState(0);
  const [checkinDone, setCheckinDone] = useState(false);
  const [checkinLoading, setCheckinLoading] = useState(false);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (user) setStreak(user.streak || 0);
  }, [user]);

  const handleCheckin = async () => {
    setCheckinLoading(true);
    try {
      const res = await gamificationAPI.checkin();
      setStreak(res.data.streak);
      setCheckinDone(true);
    } catch {
      // Already checked in or error
      setCheckinDone(true);
    } finally {
      setCheckinLoading(false);
    }
  };

  const unlockedBenefits = READING_BENEFITS.filter((b) => streak >= b.min);

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "100px", paddingBottom: "60px", flex: 1 }}>
        <div className="section-container">
          {/* Welcome Header */}
          <motion.div
            initial="hidden" animate="visible" variants={fadeUp} custom={0}
            style={{ marginBottom: "40px" }}
          >
            <h1 style={{ marginBottom: "8px" }}>
              Welcome back,{" "}
              <span className="text-gradient">{user?.name || "Reader"}</span> ☕
            </h1>
            <p style={{ fontSize: "1.05rem", color: "var(--cream-muted)" }}>
              Your mental vacation hub — track your progress and keep reading.
            </p>
          </motion.div>

          {/* Stats Row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "20px",
              marginBottom: "40px",
            }}
          >
            {/* Streak Card */}
            <motion.div
              custom={1} initial="hidden" animate="visible" variants={fadeUp}
              className="glass-card animate-glow"
              style={{
                padding: "28px 24px",
                textAlign: "center",
                background: "linear-gradient(135deg, rgba(245,166,35,0.1), var(--glass-bg))",
                border: "1px solid rgba(245,166,35,0.2)",
              }}
            >
              <div style={{ fontSize: "2.5rem", marginBottom: "4px" }}>🔥</div>
              <div style={{ fontFamily: "var(--font-heading)", fontSize: "2.5rem", fontWeight: 700, color: "var(--amber)" }}>
                {streak}
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--cream-dim)" }}>Day Streak</p>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleCheckin}
                disabled={checkinDone || checkinLoading}
                style={{ marginTop: "12px", width: "100%", opacity: checkinDone ? 0.6 : 1 }}
              >
                {checkinDone ? "✓ Checked In" : checkinLoading ? "..." : "Check In Today"}
              </button>
            </motion.div>

            {/* Badges Card */}
            <motion.div
              custom={2} initial="hidden" animate="visible" variants={fadeUp}
              className="glass-card"
              style={{ padding: "28px 24px", textAlign: "center" }}
            >
              <div style={{ fontSize: "2.5rem", marginBottom: "4px" }}>🏆</div>
              <div style={{ fontFamily: "var(--font-heading)", fontSize: "2.5rem", fontWeight: 700, color: "var(--cream)" }}>
                {user?.badges?.length || 0}
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--cream-dim)" }}>Badges Earned</p>
              <Link href="/profile" className="btn btn-ghost btn-sm" style={{ marginTop: "12px", width: "100%" }}>
                View Trophy Case
              </Link>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              custom={3} initial="hidden" animate="visible" variants={fadeUp}
              className="glass-card"
              style={{ padding: "28px 24px", textAlign: "center" }}
            >
              <div style={{ fontSize: "2.5rem", marginBottom: "4px" }}>📚</div>
              <div style={{ fontFamily: "var(--font-heading)", fontSize: "1.3rem", fontWeight: 600, color: "var(--cream)", marginBottom: "4px" }}>
                Explore
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--cream-dim)", marginBottom: "12px" }}>
                Browse the library
              </p>
              <Link href="/books" className="btn btn-ghost btn-sm" style={{ width: "100%" }}>
                Browse Books
              </Link>
            </motion.div>
          </div>

          {/* Benefits of Reading */}
          <motion.div custom={4} initial="hidden" animate="visible" variants={fadeUp}>
            <h3 style={{ fontFamily: "var(--font-heading)", marginBottom: "20px" }}>
              Benefits of Reading <span style={{ color: "var(--amber)" }}>({streak}-day streak)</span>
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                gap: "16px",
              }}
            >
              {unlockedBenefits.map((b, i) => (
                <motion.div
                  key={b.title}
                  custom={i + 5}
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                  className="glass-card"
                  style={{
                    padding: "20px",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "14px",
                    cursor: "default",
                  }}
                >
                  <span style={{ fontSize: "1.5rem", flexShrink: 0 }}>{b.icon}</span>
                  <div>
                    <h4 style={{ fontSize: "0.95rem", fontFamily: "var(--font-heading)", color: "var(--cream)", marginBottom: "4px" }}>
                      {b.title}
                    </h4>
                    <p style={{ fontSize: "0.8rem", color: "var(--cream-dim)", lineHeight: 1.5 }}>
                      {b.desc}
                    </p>
                  </div>
                </motion.div>
              ))}

              {/* Locked benefit teaser */}
              {READING_BENEFITS.length > unlockedBenefits.length && (
                <div
                  className="glass-card"
                  style={{
                    padding: "20px",
                    display: "flex",
                    alignItems: "center",
                    gap: "14px",
                    opacity: 0.5,
                    cursor: "default",
                  }}
                >
                  <span style={{ fontSize: "1.5rem" }}>🔒</span>
                  <div>
                    <h4 style={{ fontSize: "0.95rem", fontFamily: "var(--font-heading)", color: "var(--cream-dim)" }}>
                      Keep reading to unlock more!
                    </h4>
                    <p style={{ fontSize: "0.8rem", color: "var(--cream-dim)" }}>
                      {READING_BENEFITS[unlockedBenefits.length]?.min - streak} more days to go
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Quick Links Grid */}
          <div style={{ marginTop: "48px" }}>
            <h3 style={{ fontFamily: "var(--font-heading)", marginBottom: "20px" }}>
              Quick Actions
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                gap: "16px",
              }}
            >
              {[
                { href: "/books", icon: "📚", label: "Library" },
                { href: "/bingo", icon: "🎯", label: "Book Bingo" },
                { href: "/events", icon: "📅", label: "Events" },
                { href: "/leaderboard", icon: "🏅", label: "Leaderboard" },
                { href: "/vote", icon: "🗳️", label: "Vote Next Book" },
                { href: "/profile", icon: "👤", label: "My Profile" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="glass-card"
                  style={{
                    padding: "24px 20px",
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span style={{ fontSize: "1.8rem" }}>{item.icon}</span>
                  <span style={{ fontSize: "0.9rem", fontWeight: 500, color: "var(--cream)" }}>
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
