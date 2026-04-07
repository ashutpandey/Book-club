"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useAuthStore } from "@/lib/auth";
import { gamificationAPI, usersAPI } from "@/lib/api";
import { GENRES } from "@/lib/utils";

interface Badge {
  id: string; name: string; icon: string; description: string; earned: boolean;
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export default function ProfilePage() {
  const { user, fetchUser, setUser } = useAuthStore();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [genres, setGenres] = useState<string[]>([]);
  const [readingGoal, setReadingGoal] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchUser(); }, [fetchUser]);
  useEffect(() => {
    if (user) {
      setName(user.name);
      setGenres(user.genres || []);
      setReadingGoal(user.reading_goal || 0);
    }
  }, [user]);

  useEffect(() => {
    gamificationAPI.getBadges().then((res) => setBadges(res.data.badges)).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await usersAPI.update({ name, genres, reading_goal: readingGoal, onboarded: true });
      setUser(res.data.user);
      setEditing(false);
    } catch { /* ignore */ }
    setSaving(false);
  };

  const toggleGenre = (g: string) => {
    setGenres((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]);
  };

  const earnedBadges = badges.filter((b) => b.earned);
  const lockedBadges = badges.filter((b) => !b.earned);

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "100px", paddingBottom: "60px", flex: 1 }}>
        <div className="section-container" style={{ maxWidth: "800px" }}>
          {/* Profile Header */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}
            className="glass-card"
            style={{ padding: "36px", marginBottom: "32px", display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap" }}
          >
            <div
              style={{
                width: "80px", height: "80px", borderRadius: "50%",
                background: "linear-gradient(135deg, var(--amber), var(--amber-dark))",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "2rem", fontWeight: 700, color: "var(--midnight)",
                boxShadow: "var(--shadow-glow)",
              }}
            >
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontFamily: "var(--font-heading)", marginBottom: "4px" }}>{user?.name}</h2>
              <p style={{ color: "var(--cream-dim)", fontSize: "0.9rem" }}>{user?.email}</p>
              <div style={{ display: "flex", gap: "16px", marginTop: "8px" }}>
                <span style={{ fontSize: "0.85rem", color: "var(--amber)" }}>🔥 {user?.streak || 0} day streak</span>
                <span style={{ fontSize: "0.85rem", color: "var(--cream-dim)" }}>🏆 {user?.badges?.length || 0} badges</span>
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setEditing(!editing)}>
              {editing ? "Cancel" : "Edit Profile"}
            </button>
          </motion.div>

          {/* Edit Form */}
          {editing && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
              className="glass-card"
              style={{ padding: "32px", marginBottom: "32px" }}
            >
              <h3 style={{ fontFamily: "var(--font-heading)", marginBottom: "20px" }}>Edit Profile</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <div>
                  <label className="input-label">Display Name</label>
                  <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="input-label">Reading Goal (books per month)</label>
                  <input className="input-field" type="number" min={0} max={50} value={readingGoal} onChange={(e) => setReadingGoal(Number(e.target.value))} />
                </div>
                <div>
                  <label className="input-label">Favorite Genres</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
                    {GENRES.map((g) => (
                      <button key={g} onClick={() => toggleGenre(g)}
                        className={genres.includes(g) ? "btn btn-primary btn-sm" : "btn btn-ghost btn-sm"}
                        style={{ fontSize: "0.8rem", padding: "6px 14px" }}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ alignSelf: "flex-start" }}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </motion.div>
          )}

          {/* Trophy Case */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1}>
            <h3 style={{ fontFamily: "var(--font-heading)", marginBottom: "20px" }}>
              🏆 Trophy Case
            </h3>
            {earnedBadges.length > 0 ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "16px", marginBottom: "32px" }}>
                {earnedBadges.map((b, i) => (
                  <motion.div key={b.id} custom={i + 2} initial="hidden" animate="visible" variants={fadeUp}
                    className="glass-card"
                    style={{
                      padding: "20px", textAlign: "center",
                      background: "linear-gradient(135deg, rgba(245,166,35,0.1), var(--glass-bg))",
                      border: "1px solid rgba(245,166,35,0.2)",
                    }}
                  >
                    <div style={{ fontSize: "2rem", marginBottom: "8px" }}>{b.icon}</div>
                    <h4 style={{ fontSize: "0.9rem", fontFamily: "var(--font-heading)", color: "var(--amber)" }}>{b.name}</h4>
                    <p style={{ fontSize: "0.75rem", color: "var(--cream-dim)", marginTop: "4px" }}>{b.description}</p>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="glass-card" style={{ padding: "32px", textAlign: "center", marginBottom: "32px" }}>
                <p style={{ color: "var(--cream-dim)" }}>No badges earned yet. Keep reading and engaging! 📚</p>
              </div>
            )}

            {lockedBadges.length > 0 && (
              <>
                <h4 style={{ fontFamily: "var(--font-heading)", marginBottom: "16px", color: "var(--cream-dim)" }}>🔒 Locked</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "16px" }}>
                  {lockedBadges.map((b) => (
                    <div key={b.id} className="glass-card" style={{ padding: "20px", textAlign: "center", opacity: 0.5 }}>
                      <div style={{ fontSize: "2rem", marginBottom: "8px", filter: "grayscale(1)" }}>{b.icon}</div>
                      <h4 style={{ fontSize: "0.9rem", fontFamily: "var(--font-heading)", color: "var(--cream-dim)" }}>{b.name}</h4>
                      <p style={{ fontSize: "0.75rem", color: "var(--cream-dim)", marginTop: "4px" }}>{b.description}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </div>
      </main>
      <Footer />
    </>
  );
}
