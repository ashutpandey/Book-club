"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/lib/auth";

export default function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout, fetchUser } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = isAuthenticated
    ? [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/books", label: "Library" },
        { href: "/bingo", label: "Bingo" },
        { href: "/events", label: "Events" },
        { href: "/leaderboard", label: "Leaderboard" },
      ]
    : [
        { href: "/#features", label: "Features" },
        { href: "/#about", label: "About" },
      ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: scrolled
          ? "rgba(10, 14, 26, 0.85)"
          : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled
          ? "1px solid rgba(245, 166, 35, 0.1)"
          : "1px solid transparent",
        transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      <div className="section-container">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "72px",
          }}
        >
          {/* Logo */}
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "1.6rem" }}>☕📖</span>
            <span
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "1.25rem",
                fontWeight: 700,
                color: "var(--cream)",
              }}
            >
              Chai With Chapters
            </span>
          </Link>

          {/* Desktop Links */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "32px",
            }}
            className="hidden md:flex"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  fontSize: "0.9rem",
                  fontWeight: 500,
                  color:
                    pathname === link.href
                      ? "var(--amber)"
                      : "var(--cream-muted)",
                  transition: "color 0.2s",
                  position: "relative",
                }}
              >
                {link.label}
                {pathname === link.href && (
                  <motion.div
                    layoutId="nav-indicator"
                    style={{
                      position: "absolute",
                      bottom: "-4px",
                      left: 0,
                      right: 0,
                      height: "2px",
                      background: "var(--amber)",
                      borderRadius: "1px",
                    }}
                  />
                )}
              </Link>
            ))}

            {isAuthenticated ? (
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                {user?.role === "admin" && (
                  <Link href="/admin" className="badge-pill">
                    Admin
                  </Link>
                )}
                <Link
                  href="/profile"
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "var(--radius-full)",
                    background: "linear-gradient(135deg, var(--amber), var(--amber-dark))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    color: "var(--midnight)",
                    fontSize: "0.85rem",
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </Link>
                <button
                  onClick={logout}
                  className="btn btn-ghost btn-sm"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <Link href="/login" className="btn btn-ghost btn-sm">
                  Sign In
                </Link>
                <Link href="/register" className="btn btn-primary btn-sm">
                  Join Club
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{
              background: "none",
              border: "none",
              color: "var(--cream)",
              fontSize: "1.5rem",
              cursor: "pointer",
              padding: "8px",
            }}
            aria-label="Toggle menu"
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              background: "rgba(10, 14, 26, 0.95)",
              backdropFilter: "blur(20px)",
              borderTop: "1px solid var(--glass-border)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "20px 24px",
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }}
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    fontSize: "1rem",
                    fontWeight: 500,
                    color:
                      pathname === link.href
                        ? "var(--amber)"
                        : "var(--cream-muted)",
                    padding: "8px 0",
                  }}
                >
                  {link.label}
                </Link>
              ))}
              {!isAuthenticated && (
                <div style={{ display: "flex", gap: "12px", paddingTop: "8px" }}>
                  <Link
                    href="/login"
                    className="btn btn-ghost"
                    style={{ flex: 1 }}
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => setMobileOpen(false)}
                  >
                    Join Club
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
