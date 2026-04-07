"""
AI recommendation service.
Currently rule-based. Extendable to LLM-based recommendations later.
"""


def get_reading_benefits(streak):
    """Return reading benefit messages based on streak level."""
    benefits = [
        {"min_streak": 0, "title": "Start Your Journey", "description": "Check in daily to build your reading streak!", "icon": "🌱"},
        {"min_streak": 1, "title": "Stress Relief", "description": "Reading for just 6 minutes can reduce stress by 68%", "icon": "🧘"},
        {"min_streak": 3, "title": "Memory Boost", "description": "Regular reading strengthens neural pathways and improves memory", "icon": "🧠"},
        {"min_streak": 7, "title": "Vocabulary Expansion", "description": "You're absorbing new words and ideas daily — your vocabulary is growing!", "icon": "📝"},
        {"min_streak": 14, "title": "Empathy Builder", "description": "Two weeks of reading fiction has been shown to increase empathy", "icon": "❤️"},
        {"min_streak": 21, "title": "Habit Formed", "description": "21 days! Reading is now part of your daily routine", "icon": "⭐"},
        {"min_streak": 30, "title": "Deep Thinker", "description": "A month of reading transforms how you see the world", "icon": "💎"},
        {"min_streak": 60, "title": "Wisdom Seeker", "description": "Two months of consistent reading — you're in the top 5% of readers!", "icon": "🔮"},
        {"min_streak": 100, "title": "Literary Legend", "description": "100-day streak! You've unlocked legendary reader status", "icon": "👑"},
    ]

    unlocked = [b for b in benefits if streak >= b["min_streak"]]
    return unlocked
