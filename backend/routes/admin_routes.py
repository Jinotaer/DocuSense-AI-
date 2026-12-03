import hashlib
import secrets
from datetime import timedelta
from flask import Blueprint, current_app, jsonify, request
from sqlalchemy import func
from extensions import db
from models.auth import Barangay, PasswordResetToken, User, utcnow
from utils.rbac import role_required

admin_bp = Blueprint("admin", __name__, url_prefix="/api")


def _hash_code(code: str) -> str:
    return hashlib.sha256(code.strip().encode("utf-8")).hexdigest()


# -------------------- Barangays --------------------

@admin_bp.get("/barangays")
def list_barangays():
    active_only = request.args.get("activeOnly") == "true"
    query = Barangay.query.order_by(Barangay.name.asc())
    if active_only:
        query = query.filter_by(status="Active")
    return jsonify({"barangays": [b.to_dict() for b in query.all()]}), 200


@admin_bp.post("/barangays")
@role_required("LYDO_OFFICER")
def create_barangay():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Barangay name is required."}), 400
    if Barangay.query.filter(func.lower(Barangay.name) == name.lower()).first():
        return jsonify({"error": f'Barangay "{name}" already exists.'}), 409

    brgy = Barangay(name=name, status="Active")
    db.session.add(brgy)
    db.session.commit()
    return jsonify({"barangay": brgy.to_dict()}), 201


@admin_bp.patch("/barangays/<int:brgy_id>")
@role_required("LYDO_OFFICER")
def update_barangay(brgy_id):
    brgy = Barangay.query.get_or_404(brgy_id)
    data = request.get_json(silent=True) or {}
    if "name" in data:
        new_name = (data.get("name") or "").strip()
        if not new_name:
            return jsonify({"error": "Barangay name cannot be empty."}), 400
        dup = Barangay.query.filter(
            func.lower(Barangay.name) == new_name.lower(), Barangay.id != brgy_id
        ).first()
        if dup:
            return jsonify({"error": f'Barangay "{new_name}" already exists.'}), 409
        brgy.name = new_name
    if "status" in data and data["status"] in ("Active", "Inactive"):
        brgy.status = data["status"]
    db.session.commit()
    return jsonify({"barangay": brgy.to_dict()}), 200


# -------------------- Users & Approvals (LYDO Officer only) --------------------

@admin_bp.get("/users")
@role_required("LYDO_OFFICER")
def list_users():
    users = User.query.order_by(User.created_at.desc()).all()
    pending_resets = PasswordResetToken.query.filter_by(status="Requested").all()
    return jsonify(
        {
            "users": [u.to_dict() for u in users],
            "resetRequests": [r.to_dict() for r in pending_resets],
        }
    ), 200


@admin_bp.post("/users")
@role_required("LYDO_OFFICER")
def create_user():
    data = request.get_json(silent=True) or {}
    full_name = (data.get("name") or "").strip()
    username = (data.get("username") or "").strip().lower()
    email = (data.get("email") or f"{username}@cabanglasan.gov.ph").strip().lower()
    role = data.get("role") or "SK_CHAIRPERSON"
    password = data.get("password") or "docusense123"
    barangay_name = (data.get("barangay") or "").strip()
    office_name = (data.get("office") or "").strip()

    if not full_name or not username:
        return jsonify({"error": "Name and username are required."}), 400
    if role not in ("LYDO_OFFICER", "SK_CHAIRPERSON", "PLANNING_OFFICE"):
        return jsonify({"error": "Invalid role."}), 400
    if User.query.filter(func.lower(User.username) == username).first():
        return jsonify({"error": "Username already exists."}), 409

    barangay_id = None
    if role == "SK_CHAIRPERSON" and barangay_name:
        brgy = Barangay.query.filter(
            func.lower(Barangay.name) == barangay_name.lower()
        ).first()
        if brgy:
            barangay_id = brgy.id
            office_name = f"Barangay {brgy.name}"

    user = User(
        full_name=full_name,
        username=username,
        email=email,
        role=role,
        office_name=office_name or role,
        barangay_id=barangay_id,
        status="Active",
    )
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    return jsonify({"user": user.to_dict()}), 201


@admin_bp.post("/users/<int:user_id>/approve")
@role_required("LYDO_OFFICER")
def approve_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json(silent=True) or {}
    replace_existing = bool(data.get("replaceExistingInBarangay", False))

    if replace_existing and user.role == "SK_CHAIRPERSON" and user.barangay_id:
        others = User.query.filter(
            User.id != user.id,
            User.role == "SK_CHAIRPERSON",
            User.barangay_id == user.barangay_id,
            User.status == "Active",
        ).all()
        for other in others:
            other.status = "Inactive"

    user.status = "Active"
    user.rejection_reason = None
    db.session.commit()
    return jsonify({"user": user.to_dict()}), 200


@admin_bp.post("/users/<int:user_id>/reject")
@role_required("LYDO_OFFICER")
def reject_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json(silent=True) or {}
    reason = (data.get("reason") or "").strip() or "Registration could not be verified."
    user.status = "Rejected"
    user.rejection_reason = reason
    db.session.commit()
    return jsonify({"user": user.to_dict()}), 200


@admin_bp.post("/users/<int:user_id>/toggle-status")
@role_required("LYDO_OFFICER")
def toggle_user_status(user_id):
    user = User.query.get_or_404(user_id)
    user.status = "Inactive" if user.status == "Active" else "Active"
    db.session.commit()
    return jsonify({"user": user.to_dict()}), 200


@admin_bp.post("/users/<int:user_id>/reset-code")
@role_required("LYDO_OFFICER")
def issue_reset_code(user_id):
    user = User.query.get_or_404(user_id)
    if user.status != "Active":
        return jsonify({"error": "Only active accounts can receive a password reset code."}), 400

    # Expire previous open tokens for this user
    PasswordResetToken.query.filter(
        PasswordResetToken.user_id == user.id,
        PasswordResetToken.status.in_(["Requested", "Issued"]),
    ).update({"status": "Expired"}, synchronize_session=False)

    raw_code = str(secrets.randbelow(900000) + 100000)
    minutes = current_app.config.get("RESET_TOKEN_MINUTES", 15)
    expires_at = utcnow() + timedelta(minutes=minutes)

    token = PasswordResetToken(
        user_id=user.id,
        token_hash=_hash_code(raw_code),
        status="Issued",
        expires_at=expires_at,
    )
    db.session.add(token)
    db.session.commit()

    return jsonify(
        {
            "username": user.username,
            "code": raw_code,
            "expiresInMinutes": minutes,
            "expiresAt": expires_at.isoformat(),
        }
    ), 201
