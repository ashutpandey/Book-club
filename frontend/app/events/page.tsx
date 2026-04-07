"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { eventsAPI } from "@/lib/api";
import { formatDate } from "@/lib/utils";

interface Event {
  id: string; title: string; date: string | null;
  description: string; meet_link: string;
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventsAPI.list().then((res) => {
      setEvents(res.data.events);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const buildGoogleCalLink = (event: Event) => {
    if (!event.date) return "#";
    const d = new Date(event.date);
    const start = d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const end = new Date(d.getTime() + 3600000).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${start}/${end}&details=${encodeURIComponent(event.description)}`;
  };

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "100px", paddingBottom: "60px", flex: 1 }}>
        <div className="section-container" style={{ maxWidth: "800px" }}>
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}
            style={{ textAlign: "center", marginBottom: "40px" }}
          >
            <h1>
              <span className="text-gradient">Events</span> 📅
            </h1>
            <p style={{ fontSize: "1.05rem", color: "var(--cream-muted)" }}>
              Upcoming meetups, discussions, and literary gatherings
            </p>
          </motion.div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "60px" }}>
              <p style={{ color: "var(--cream-dim)" }}>Loading events...</p>
            </div>
          ) : events.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>📅</div>
              <p style={{ color: "var(--cream-dim)" }}>No upcoming events. Check back soon!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {events.map((event, i) => {
                const isPast = event.date && new Date(event.date) < new Date();
                return (
                  <motion.div
                    key={event.id} custom={i + 1} initial="hidden" animate="visible" variants={fadeUp}
                    className="glass-card"
                    style={{
                      padding: "28px",
                      opacity: isPast ? 0.6 : 1,
                      display: "flex",
                      gap: "24px",
                      flexWrap: "wrap",
                      alignItems: "flex-start",
                    }}
                  >
                    {/* Date badge */}
                    {event.date && (
                      <div style={{
                        width: "70px", textAlign: "center", flexShrink: 0,
                        padding: "12px 8px",
                        borderRadius: "var(--radius-md)",
                        background: isPast ? "var(--glass-bg)" : "linear-gradient(135deg, rgba(245,166,35,0.15), rgba(245,166,35,0.05))",
                        border: `1px solid ${isPast ? "var(--glass-border)" : "rgba(245,166,35,0.2)"}`,
                      }}>
                        <div style={{ fontSize: "1.5rem", fontWeight: 700, fontFamily: "var(--font-heading)", color: isPast ? "var(--cream-dim)" : "var(--amber)" }}>
                          {new Date(event.date).getDate()}
                        </div>
                        <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--cream-dim)", fontWeight: 600 }}>
                          {new Date(event.date).toLocaleDateString("en-US", { month: "short" })}
                        </div>
                      </div>
                    )}

                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                        <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.1rem" }}>{event.title}</h3>
                        {isPast && <span className="badge-pill" style={{ fontSize: "0.65rem", opacity: 0.7 }}>Past</span>}
                      </div>
                      {event.date && (
                        <p style={{ fontSize: "0.8rem", color: "var(--cream-dim)", marginBottom: "8px" }}>
                          {formatDate(event.date)}
                        </p>
                      )}
                      <p style={{ fontSize: "0.9rem", color: "var(--cream-muted)", lineHeight: 1.6, marginBottom: "16px" }}>
                        {event.description || "Join us for this event!"}
                      </p>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        {event.meet_link && (
                          <a href={event.meet_link} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                            Join Meeting 🔗
                          </a>
                        )}
                        <a
                          href={buildGoogleCalLink(event)}
                          target="_blank" rel="noopener noreferrer"
                          className="btn btn-ghost btn-sm"
                        >
                          📅 Add to Google Calendar
                        </a>
                        <a
                          href={`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/events/${event.id}/ical`}
                          className="btn btn-ghost btn-sm"
                        >
                          ⬇ Download .ics
                        </a>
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
