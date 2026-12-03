import click
from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from extensions import db
from models.auth import User
from routes import admin_bp, auth_bp
from seed import seed_database


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    CORS(app, supports_credentials=True, origins=app.config["CORS_ORIGINS"])
    db.init_app(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "app": "DocuSense AI"})

    @app.cli.command("init-db")
    def init_db_cmd():
        """Create tables and seed default Cabanglasan barangays & accounts."""
        db.create_all()
        seed_database()
        click.echo("Database initialized and seeded.")

    @app.cli.command("reset-password")
    @click.argument("username")
    @click.option("--password", prompt=True, hide_input=True, confirmation_prompt=True)
    def reset_password_cmd(username, password):
        """Offline server recovery: reset a user's password (e.g., lydo)."""
        user = User.query.filter_by(username=username.strip().lower()).first()
        if not user:
            click.echo(f"User '{username}' not found.")
            return
        user.set_password(password)
        user.failed_login_attempts = 0
        user.locked_until = None
        db.session.commit()
        click.echo(f"Password updated for '{username}'.")

    with app.app_context():
        db.create_all()
        seed_database()

    return app


app = create_app()

if __name__ == "__main__":
    app.run(
        host=app.config["FLASK_HOST"],
        port=app.config["FLASK_PORT"],
        debug=app.config["FLASK_DEBUG"],
    )
