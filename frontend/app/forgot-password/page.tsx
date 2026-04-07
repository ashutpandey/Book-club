"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { authAPI } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authAPI.forgotPassword(email);
      setSent(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        position: "relative",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="glass-card"
        style={{ width: "100%", maxWidth: "440px", padding: "48px 40px" }}
      >
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <Link href="/" style={{ display: "inline-flex", marginBottom: "24px" }}>
            <span style={{ fontSize: "1.8rem" }}>☕📖</span>
          </Link>
          <h2 style={{ fontFamily: "var(--font-heading)", marginBottom: "8px" }}>
            Reset Password
          </h2>
          <p style={{ fontSize: "0.9rem", color: "var(--cream-dim)" }}>
            {sent
              ? "Check your email for a reset link"
              : "Enter your email and we'll send a reset link"}
          </p>
        </div>

        {sent ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: "center", padding: "20px 0" }}
          >
            <div style={{ fontSize: "3rem", marginBottom: "16px" }}>📧</div>
            <p style={{ color: "var(--cream-muted)", marginBottom: "24px", fontSize: "0.9rem" }}>
              If an account exists for <strong style={{ color: "var(--amber)" }}>{email}</strong>,
              you&apos;ll receive a password reset link shortly.
            </p>
            <Link href="/login" className="btn btn-primary" style={{ width: "100%" }}>
              Back to Sign In
            </Link>
          </motion.div>
        ) : (
          <>
            {error && (
              <div
                style={{
                  padding: "12px 16px",
                  borderRadius: "var(--radius-sm)",
                  background: "rgba(248,113,113,0.1)",
                  border: "1px solid rgba(248,113,113,0.3)",
                  color: "var(--error)",
                  fontSize: "0.85rem",
                  marginBottom: "20px",
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div>
                <label className="input-label" htmlFor="forgot-email">Email Address</label>
                <input
                  id="forgot-email"
                  type="email"
                  className="input-field"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: "100%", opacity: loading ? 0.7 : 1 }}
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>

            <p style={{ textAlign: "center", marginTop: "28px", fontSize: "0.875rem", color: "var(--cream-dim)" }}>
              Remember your password?{" "}
              <Link href="/login" style={{ color: "var(--amber)", fontWeight: 600 }}>
                Sign In
              </Link>
            </p>
          </>
        )}
      </motion.div>
    </div>
  );
}
