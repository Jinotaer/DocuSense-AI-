import hashlib
from datetime import timedelta
from flask import Blueprint, current_app, g, jsonify, request, session
from sqlalchemy import func
from extensions import db
from models.auth import Barangay, PasswordResetToken, User, utcnow
from utils.rbac import get_current_user, login_required
from utils.turnstile import verify_turnstile_token

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def _hash_code(code: str) -> str:
    return hashlib.sha256(code.strip().encode("utf-8")).hexdigest()


@auth_bp.post("/register")
def register_sk():
    data = request.get_json(silent=True) or {}
    ok, ts_err = verify_turnstile_token(data.get("turnstileToken"), request.remote_addr)
    if not ok:
        return jsonify({"error": ts_err}), 400
    full_name = (data.get("fullName") or "").strip()
    username = (data.get("username") or "").strip().lower()
    email = (data.get("email") or "").strip().lower()
    contact_number = (data.get("contactNumber") or "").strip()
    barangay_name = (data.get("barangay") or "").strip()
    password = data.get("password") or ""

    if not full_name or not username or not email or not barangay_name:
        return jsonify({"error": "Full name, username, email, and barangay are required."}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    if User.query.filter(func.lower(User.username) == username).first():
        return jsonify({"error": "Username is already taken."}), 409

    if User.query.filter(func.lower(User.email) == email).first():
        return jsonify({"error": "Email address is already registered."}), 409

    barangay = Barangay.query.filter(
        func.lower(Barangay.name) == barangay_name.lower(),
        Barangay.status == "Active",
    ).first()
    if not barangay:
        return jsonify({"error": "Selected barangay is invalid or inactive."}), 400

    # Public registration is strictly locked to SK_CHAIRPERSON + Pending Approval
    user = User(
        full_name=full_name,
        username=username,
        email=email,
        contact_number=contact_number or None,
        role="SK_CHAIRPERSON",
        office_name=f"Barangay {barangay.name}",
        barangay_id=barangay.id,
        status="Pending Approval",
    )
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    return jsonify(
        {
            "message": "Registration submitted and pending LYDO Officer approval.",
            "user": user.to_dict(),
        }
    ), 201


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    ok, ts_err = verify_turnstile_token(data.get("turnstileToken"), request.remote_addr)
    if not ok:
        return jsonify({"error": ts_err}), 400
    identifier = (data.get("username") or "").strip().lower()
    password = data.get("password") or ""

    if not identifier or not password:
        return jsonify({"error": "Username and password are required."}), 400

    user = User.query.filter(
        (func.lower(User.username) == identifier) | (func.lower(User.email) == identifier)
    ).first()

    if not user:
        return jsonify({"error": "Invalid username or password."}), 401

    now = utcnow()
    if user.locked_until and user.locked_until > now:
        remaining = int((user.locked_until - now).total_seconds() // 60) + 1
        return jsonify(
            {
                "error": f"Too many failed attempts. Account locked for {remaining} minute(s).",
                "status": "Locked",
            }
        ), 429

    if not user.check_password(password):
        user.failed_login_attempts += 1
        max_attempts = current_app.config.get("MAX_LOGIN_ATTEMPTS", 5)
        lock_mins = current_app.config.get("LOCKOUT_MINUTES", 15)
        if user.failed_login_attempts >= max_attempts:
            user.locked_until = now + timedelta(minutes=lock_mins)
        db.session.commit()
        return jsonify({"error": "Invalid username or password."}), 401

    # Enforce account approval / active status gates
    if user.status == "Pending Approval":
        return jsonify(
            {
                "status": "Pending Approval",
                "error": "Your SK Chairperson registration is still pending LYDO Officer approval.",
            }
        ), 403

    if user.status == "Rejected":
        reason = user.rejection_reason or "Registration could not be verified."
        return jsonify(
            {
                "status": "Rejected",
                "error": f'Your registration was rejected by the LYDO Officer: "{reason}".',
            }
        ), 403

    if user.status != "Active":
        return jsonify(
            {
                "status": user.status,
                "error": "Your account has been disabled. Please contact the LYDO Officer.",
            }
        ), 403

    user.failed_login_attempts = 0
    user.locked_until = None
    user.last_login_at = now
    db.session.commit()

    session.clear()
    session.permanent = True
    session["user_id"] = user.id

    return jsonify({"user": user.to_dict()}), 200


@auth_bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"message": "Signed out successfully."}), 200


@auth_bp.get("/me")
def me():
    user = get_current_user()
    if not user:
        return jsonify({"user": None}), 200
    return jsonify({"user": user.to_dict()}), 200


@auth_bp.patch("/profile")
@login_required
def update_profile():
    data = request.get_json(silent=True) or {}
    user = g.current_user

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    contact = (data.get("contactNumber") or "").strip()

    if name:
        user.full_name = name
    if email and email != user.email.lower():
        if User.query.filter(func.lower(User.email) == email, User.id != user.id).first():
            return jsonify({"error": "Email address is already in use."}), 409
        user.email = email
    if contact is not None:
        user.contact_number = contact

    db.session.commit()
    return jsonify({"user": user.to_dict()}), 200


@auth_bp.post("/change-password")
@login_required
def change_password():
    data = request.get_json(silent=True) or {}
    current_password = data.get("currentPassword") or ""
    new_password = data.get("newPassword") or ""

    if not g.current_user.check_password(current_password):
        return jsonify({"error": "Current password is incorrect."}), 400
    if len(new_password) < 6:
        return jsonify({"error": "New password must be at least 6 characters."}), 400

    g.current_user.set_password(new_password)
    db.session.commit()
    return jsonify({"message": "Password updated successfully."}), 200


@auth_bp.post("/forgot-password")
def forgot_password():
    data = request.get_json(silent=True) or {}
    ok, ts_err = verify_turnstile_token(data.get("turnstileToken"), request.remote_addr)
    if not ok:
        return jsonify({"error": ts_err}), 400
    identifier = (data.get("identifier") or "").strip().lower()

    if not identifier:
        return jsonify({"error": "Username or email is required."}), 400

    user = User.query.filter(
        (func.lower(User.username) == identifier) | (func.lower(User.email) == identifier)
    ).first()

    # Always return generic 200 response to avoid account enumeration
    if user and user.status == "Active":
        existing_req = PasswordResetToken.query.filter_by(
            user_id=user.id, status="Requested"
        ).first()
        if not existing_req:
            req = PasswordResetToken(user_id=user.id, status="Requested")
            db.session.add(req)
            db.session.commit()

    return jsonify(
        {
            "message": (
                "If an active account matches that username or email, a password reset "
                "request has been queued for the LYDO Officer to issue a 15-minute reset code."
            )
        }
    ), 200


@auth_bp.post("/reset-password")
def reset_password():
    data = request.get_json(silent=True) or {}
    ok, ts_err = verify_turnstile_token(data.get("turnstileToken"), request.remote_addr)
    if not ok:
        return jsonify({"error": ts_err}), 400
    username = (data.get("username") or "").strip().lower()
    code = (data.get("code") or "").strip()
    new_password = data.get("newPassword") or ""

    if not username or not code or not new_password:
        return jsonify({"error": "Username, reset code, and new password are required."}), 400

    if len(new_password) < 6:
        return jsonify({"error": "New password must be at least 6 characters."}), 400

    user = User.query.filter(func.lower(User.username) == username).first()
    if not user:
        return jsonify({"error": "Invalid or expired reset code."}), 400

    now = utcnow()
    code_hash = _hash_code(code)
    token = (
        PasswordResetToken.query.filter_by(
            user_id=user.id, token_hash=code_hash, status="Issued"
        )
        .order_by(PasswordResetToken.created_at.desc())
        .first()
    )

    if not token or not token.expires_at or token.expires_at < now:
        if token and token.expires_at and token.expires_at < now:
            token.status = "Expired"
            db.session.commit()
        return jsonify({"error": "Invalid or expired reset code."}), 400

    user.set_password(new_password)
    user.failed_login_attempts = 0
    user.locked_until = None
    token.status = "Used"
    token.used_at = now
    db.session.commit()

    return jsonify({"message": "Password has been reset. You can now sign in."}), 200
