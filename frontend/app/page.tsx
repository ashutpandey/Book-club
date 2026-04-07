"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const QUOTES = [
  { text: "A reader lives a thousand lives before he dies.", author: "George R.R. Martin" },
  { text: "There is no friend as loyal as a book.", author: "Ernest Hemingway" },
  { text: "Books are a uniquely portable magic.", author: "Stephen King" },
  { text: "Reading is dreaming with open eyes.", author: "Anissa Trisdianty" },
  { text: "One book, one chai, one corner — that's all you need.", author: "Chai With Chapters" },
];

const FEATURES = [
  { icon: "📚", title: "Curated Library", desc: "Hand-picked collections spanning fiction, philosophy, thrillers, and beyond." },
  { icon: "🎯", title: "Book Bingo", desc: "Complete reading challenges on an interactive 5×5 board and earn points." },
  { icon: "🔥", title: "Reading Streaks", desc: "Build daily habits. Watch your streak grow and unlock exclusive benefits." },
  { icon: "🏆", title: "Badges & Trophies", desc: "Earn achievements like Philosopher, Speed Reader, and Bookworm." },
  { icon: "💬", title: "Join the Debate", desc: "Threaded discussions with Mind-Blowing Insight highlights on every book." },
  { icon: "🎨", title: "Doodle Wall", desc: "Upload your book-inspired art. React with emojis. Get creative." },
  { icon: "🌀", title: "Plot Twist Sandbox", desc: "Rewrite endings. The community votes on the best alternate plots." },
  { icon: "🤖", title: "AI Recommendations", desc: "Smart suggestions based on your genres, mood, and reading history." },
];

const STATS = [
  { value: "500+", label: "Books Curated" },
  { value: "1.2K", label: "Active Readers" },
  { value: "50+", label: "Events Held" },
  { value: "10K", label: "Discussions" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export default function LandingPage() {
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <Navbar />

      {/* ─── HERO ─────────────────────────────────────────────────────── */}
      <section
        style={{
          position: "relative",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {/* Ambient glow */}
        <div
          style={{
            position: "absolute",
            top: "-30%",
            right: "-10%",
            width: "600px",
            height: "600px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(245,166,35,0.08) 0%, transparent 70%)",
            filter: "blur(80px)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-20%",
            left: "-10%",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(96,165,250,0.06) 0%, transparent 70%)",
            filter: "blur(80px)",
            pointerEvents: "none",
          }}
        />

        {/* Floating books decoration */}
        {["📕", "📗", "📘", "📙", "📓"].map((emoji, i) => (
          <motion.div
            key={i}
            className="animate-float hidden md:block"
            style={{
              position: "absolute",
              fontSize: `${1.5 + i * 0.5}rem`,
              opacity: 0.15 + i * 0.05,
              top: `${15 + i * 15}%`,
              left: i % 2 === 0 ? `${5 + i * 3}%` : undefined,
              right: i % 2 !== 0 ? `${5 + i * 3}%` : undefined,
              animationDelay: `${i * 0.8}s`,
              pointerEvents: "none",
            }}
          >
            {emoji}
          </motion.div>
        ))}

        <div className="section-container" style={{ position: "relative", zIndex: 1, textAlign: "center", paddingTop: "100px", paddingBottom: "60px" }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="badge-pill" style={{ display: "inline-flex", marginBottom: "24px", fontSize: "0.8rem" }}>
              ☕ A community for book lovers
            </div>

            <h1 style={{ marginBottom: "20px", maxWidth: "800px", margin: "0 auto 20px" }}>
              Where Stories Meet{" "}
              <span className="text-gradient">Souls</span>
            </h1>

            <p
              style={{
                fontSize: "1.15rem",
                color: "var(--cream-muted)",
                maxWidth: "600px",
                margin: "0 auto 40px",
                lineHeight: 1.7,
              }}
            >
              Join a vibrant community of readers. Discuss books, earn badges,
              complete bingo challenges, and discover your next favorite read — all
              over a cup of chai.
            </p>

            <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/register" className="btn btn-primary btn-lg">
                Join the Club ✨
              </Link>
              <Link href="#features" className="btn btn-ghost btn-lg">
                Explore Features
              </Link>
            </div>
          </motion.div>

          {/* Rotating Quote */}
          <motion.div
            style={{
              marginTop: "64px",
              padding: "24px 32px",
              maxWidth: "600px",
              margin: "64px auto 0",
              borderLeft: "3px solid var(--amber)",
              textAlign: "left",
            }}
            key={quoteIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5 }}
          >
            <p
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "1.15rem",
                fontStyle: "italic",
                color: "var(--cream)",
                marginBottom: "8px",
              }}
            >
              &ldquo;{QUOTES[quoteIndex].text}&rdquo;
            </p>
            <p style={{ fontSize: "0.85rem", color: "var(--amber)" }}>
              — {QUOTES[quoteIndex].author}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── STATS ────────────────────────────────────────────────────── */}
      <section style={{ padding: "40px 0 80px" }}>
        <div className="section-container">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "24px",
            }}
          >
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                style={{ textAlign: "center", padding: "24px" }}
              >
                <div
                  className="text-gradient"
                  style={{
                    fontFamily: "var(--font-heading)",
                    fontSize: "2.5rem",
                    fontWeight: 700,
                    marginBottom: "4px",
                  }}
                >
                  {stat.value}
                </div>
                <p style={{ fontSize: "0.9rem", color: "var(--cream-dim)" }}>
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─────────────────────────────────────────────────── */}
      <section id="features" style={{ padding: "80px 0" }}>
        <div className="section-container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={0}
            style={{ textAlign: "center", marginBottom: "56px" }}
          >
            <h2>
              Everything a Book Club{" "}
              <span className="text-gradient">Should Be</span>
            </h2>
            <p style={{ maxWidth: "550px", margin: "16px auto 0", fontSize: "1.05rem" }}>
              More than just reading. It's an experience.
            </p>
          </motion.div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "24px",
            }}
          >
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="glass-card"
                style={{ padding: "32px 28px", cursor: "default" }}
              >
                <div style={{ fontSize: "2rem", marginBottom: "16px" }}>
                  {feature.icon}
                </div>
                <h4
                  style={{
                    fontFamily: "var(--font-heading)",
                    marginBottom: "8px",
                    color: "var(--cream)",
                  }}
                >
                  {feature.title}
                </h4>
                <p style={{ fontSize: "0.9rem", color: "var(--cream-dim)", lineHeight: 1.6 }}>
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ────────────────────────────────────────────── */}
      <section id="about" style={{ padding: "80px 0" }}>
        <div className="section-container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={0}
            style={{ textAlign: "center", marginBottom: "56px" }}
          >
            <h2>
              How It <span className="text-gradient">Works</span>
            </h2>
          </motion.div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "32px",
              maxWidth: "900px",
              margin: "0 auto",
            }}
          >
            {[
              { step: "01", title: "Join the Club", desc: "Sign up, pick your favorite genres, and set your reading goal.", icon: "🚀" },
              { step: "02", title: "Read & Engage", desc: "Discuss books, upload doodles, write plot twists, and check in daily.", icon: "📖" },
              { step: "03", title: "Earn & Celebrate", desc: "Climb the leaderboard, collect badges, and complete Book Bingo.", icon: "🏆" },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                style={{
                  textAlign: "center",
                  padding: "40px 24px",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    fontSize: "3rem",
                    fontFamily: "var(--font-heading)",
                    fontWeight: 800,
                    color: "var(--amber)",
                    opacity: 0.15,
                    position: "absolute",
                    top: "10px",
                    left: "50%",
                    transform: "translateX(-50%)",
                  }}
                >
                  {item.step}
                </div>
                <div style={{ fontSize: "2.5rem", marginBottom: "16px", position: "relative" }}>
                  {item.icon}
                </div>
                <h4
                  style={{
                    fontFamily: "var(--font-heading)",
                    marginBottom: "8px",
                    color: "var(--cream)",
                  }}
                >
                  {item.title}
                </h4>
                <p style={{ fontSize: "0.9rem", color: "var(--cream-dim)" }}>
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ──────────────────────────────────────────────────────── */}
      <section style={{ padding: "80px 0" }}>
        <div className="section-container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={0}
            className="glass-card"
            style={{
              padding: "64px 40px",
              textAlign: "center",
              background: "linear-gradient(135deg, rgba(245,166,35,0.08), rgba(15,23,42,0.6))",
              border: "1px solid rgba(245,166,35,0.15)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: "radial-gradient(circle at 30% 50%, rgba(245,166,35,0.06) 0%, transparent 60%)",
                pointerEvents: "none",
              }}
            />
            <h2 style={{ position: "relative", marginBottom: "16px" }}>
              Ready to Start Your{" "}
              <span className="text-gradient">Reading Journey</span>?
            </h2>
            <p
              style={{
                fontSize: "1.1rem",
                color: "var(--cream-muted)",
                maxWidth: "500px",
                margin: "0 auto 32px",
                position: "relative",
              }}
            >
              Grab your chai, pick a book, and join hundreds of readers
              who've already found their literary home.
            </p>
            <Link
              href="/register"
              className="btn btn-primary btn-lg"
              style={{ position: "relative" }}
            >
              Get Started — It's Free ☕
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </>
  );
}
