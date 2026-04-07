import Link from "next/link";

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--glass-border)",
        background: "var(--midnight)",
        padding: "48px 0 32px",
        marginTop: "auto",
      }}
    >
      <div className="section-container">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "40px",
            marginBottom: "40px",
          }}
        >
          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
              <span style={{ fontSize: "1.4rem" }}>☕📖</span>
              <span
                style={{
                  fontFamily: "var(--font-heading)",
                  fontSize: "1.1rem",
                  fontWeight: 700,
                  color: "var(--cream)",
                }}
              >
                Chai With Chapters
              </span>
            </div>
            <p style={{ fontSize: "0.875rem", color: "var(--cream-dim)", lineHeight: 1.6 }}>
              Where stories meet souls. A community of passionate readers
              sharing the joy of books over chai.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontFamily: "var(--font-heading)", fontSize: "0.95rem", marginBottom: "16px", color: "var(--cream)" }}>
              Explore
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {[
                { href: "/books", label: "Library" },
                { href: "/events", label: "Events" },
                { href: "/leaderboard", label: "Leaderboard" },
                { href: "/bingo", label: "Book Bingo" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  style={{ fontSize: "0.875rem", color: "var(--cream-dim)" }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Community */}
          <div>
            <h4 style={{ fontFamily: "var(--font-heading)", fontSize: "0.95rem", marginBottom: "16px", color: "var(--cream)" }}>
              Community
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {[
                { href: "/dashboard", label: "Dashboard" },
                { href: "/profile", label: "My Profile" },
                { href: "/doodles", label: "Doodle Wall" },
                { href: "/plot-twist", label: "Plot Twists" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  style={{ fontSize: "0.875rem", color: "var(--cream-dim)" }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            borderTop: "1px solid var(--glass-border)",
            paddingTop: "24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <p style={{ fontSize: "0.8rem", color: "var(--cream-dim)" }}>
            © {new Date().getFullYear()} Chai With Chapters. Made with ❤️ and ☕
          </p>
          <p style={{ fontSize: "0.8rem", color: "var(--cream-dim)" }}>
            Built for book lovers, by book lovers.
          </p>
        </div>
      </div>
    </footer>
  );
}
