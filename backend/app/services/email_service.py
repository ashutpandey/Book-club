"""
Email service using Resend.
Stubbed for local development — logs emails instead of sending.
"""
import os


def send_password_reset_email(to_email, reset_link):
    """Send a password reset email."""
    api_key = os.environ.get("RESEND_API_KEY", "")
    from_email = os.environ.get("FROM_EMAIL", "noreply@chaiwithchapters.com")

    if not api_key or api_key.startswith("re_xx"):
        # Stub mode — just log
        print(f"[EMAIL STUB] Password reset for {to_email}: {reset_link}")
        return True

    try:
        import resend
        resend.api_key = api_key

        resend.Emails.send({
            "from": f"Chai With Chapters <{from_email}>",
            "to": [to_email],
            "subject": "Reset Your Password — Chai With Chapters ☕📖",
            "html": f"""
            <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px;">
                <h1 style="color: #F5A623; font-family: 'Playfair Display', serif;">
                    ☕📖 Chai With Chapters
                </h1>
                <p>You requested a password reset. Click below to set a new password:</p>
                <a href="{reset_link}"
                   style="display: inline-block; padding: 12px 32px;
                          background: linear-gradient(135deg, #F5A623, #E8941A);
                          color: white; text-decoration: none; border-radius: 8px;
                          font-weight: 600; margin: 20px 0;">
                    Reset Password
                </a>
                <p style="color: #888; font-size: 14px;">
                    This link expires in 30 minutes. If you didn't request this, ignore this email.
                </p>
            </div>
            """,
        })
        return True
    except Exception as e:
        print(f"[EMAIL ERROR] {e}")
        return False


def send_welcome_email(to_email, name):
    """Send a welcome email after registration."""
    api_key = os.environ.get("RESEND_API_KEY", "")
    from_email = os.environ.get("FROM_EMAIL", "noreply@chaiwithchapters.com")

    if not api_key or api_key.startswith("re_xx"):
        print(f"[EMAIL STUB] Welcome email for {to_email}")
        return True

    try:
        import resend
        resend.api_key = api_key

        resend.Emails.send({
            "from": f"Chai With Chapters <{from_email}>",
            "to": [to_email],
            "subject": f"Welcome to Chai With Chapters, {name}! ☕📖",
            "html": f"""
            <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px;">
                <h1 style="color: #F5A623; font-family: 'Playfair Display', serif;">
                    Welcome, {name}! ☕📖
                </h1>
                <p>Your reading journey begins now. Here's what awaits you:</p>
                <ul>
                    <li>📚 Curated book collections</li>
                    <li>🎯 Book Bingo challenges</li>
                    <li>🏆 Badges & streaks</li>
                    <li>💬 Community discussions</li>
                </ul>
                <p>Happy reading!</p>
            </div>
            """,
        })
        return True
    except Exception as e:
        print(f"[EMAIL ERROR] {e}")
        return False
