from flask import Flask
from flask_cors import CORS
from .extensions import jwt, mongo, socketio
from .config import Config


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Extensions
    CORS(app, resources={r"/api/*": {"origins": app.config["FRONTEND_URL"]}}, supports_credentials=True)
    jwt.init_app(app)
    mongo.init_app(app)
    socketio.init_app(app, cors_allowed_origins=app.config["FRONTEND_URL"], async_mode="threading")

    # Blueprints
    from .routes.auth import auth_bp
    from .routes.books import books_bp
    from .routes.users import users_bp
    from .routes.community import community_bp
    from .routes.gamification import gamification_bp
    from .routes.activities import activities_bp
    from .routes.admin import admin_bp
    from .routes.ai import ai_bp
    from .routes.events import events_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(books_bp, url_prefix="/api/books")
    app.register_blueprint(users_bp, url_prefix="/api/users")
    app.register_blueprint(community_bp, url_prefix="/api/community")
    app.register_blueprint(gamification_bp, url_prefix="/api/gamification")
    app.register_blueprint(activities_bp, url_prefix="/api/activities")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(ai_bp, url_prefix="/api/ai")
    app.register_blueprint(events_bp, url_prefix="/api/events")

    return app
