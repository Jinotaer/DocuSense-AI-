from datetime import datetime, timezone
from werkzeug.security import check_password_hash, generate_password_hash
from extensions import db


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class Barangay(db.Model):
    __tablename__ = "barangays"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), unique=True, nullable=False, index=True)
    status = db.Column(db.String(20), nullable=False, default="Active")  # Active | Inactive
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)

    users = db.relationship("User", back_populates="barangay_rel", lazy="dynamic")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "status": self.status,
            "createdAt": self.created_at.strftime("%d %b %Y"),
        }


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(160), nullable=False)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    email = db.Column(db.String(160), unique=True, nullable=False, index=True)
    contact_number = db.Column(db.String(40), nullable=True)
    password_hash = db.Column(db.String(256), nullable=False)

    # LYDO_OFFICER | SK_CHAIRPERSON | PLANNING_OFFICE
    role = db.Column(db.String(40), nullable=False, index=True)
    office_name = db.Column(db.String(160), nullable=True)
    barangay_id = db.Column(db.Integer, db.ForeignKey("barangays.id"), nullable=True)

    # Active | Pending Approval | Rejected | Inactive
    status = db.Column(db.String(30), nullable=False, default="Active", index=True)
    rejection_reason = db.Column(db.Text, nullable=True)

    failed_login_attempts = db.Column(db.Integer, nullable=False, default=0)
    locked_until = db.Column(db.DateTime, nullable=True)
    last_login_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=utcnow, onupdate=utcnow, nullable=False)

    barangay_rel = db.relationship("Barangay", back_populates="users")
    reset_tokens = db.relationship(
        "PasswordResetToken", back_populates="user", cascade="all, delete-orphan"
    )

    def set_password(self, raw_password: str) -> None:
        self.password_hash = generate_password_hash(raw_password)

    def check_password(self, raw_password: str) -> bool:
        return check_password_hash(self.password_hash, raw_password)

    def role_label(self) -> str:
        mapping = {
            "LYDO_OFFICER": "LYDO Officer",
            "SK_CHAIRPERSON": "SK Chairperson",
            "PLANNING_OFFICE": "LGU Planning Office",
        }
        return mapping.get(self.role, self.role)

    def initials(self) -> str:
        parts = [p for p in (self.full_name or "").strip().split() if p]
        if not parts:
            return "DS"
        if len(parts) == 1:
            return parts[0][:2].upper()
        return f"{parts[0][0]}{parts[-1][0]}".upper()

    def to_dict(self):
        brgy_name = self.barangay_rel.name if self.barangay_rel else None
        return {
            "id": self.id,
            "name": self.full_name,
            "username": self.username,
            "email": self.email,
            "contactNumber": self.contact_number or "",
            "role": self.role,
            "roleLabel": self.role_label(),
            "office": self.office_name or (f"Barangay {brgy_name}" if brgy_name else ""),
            "barangayId": self.barangay_id,
            "barangay": brgy_name,
            "status": self.status,
            "rejectionReason": self.rejection_reason,
            "initials": self.initials(),
            "createdAt": self.created_at.strftime("%d %b %Y"),
            "lastLoginAt": self.last_login_at.isoformat() if self.last_login_at else None,
        }


class PasswordResetToken(db.Model):
    __tablename__ = "password_reset_tokens"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    # SHA-256 hex digest of the 6-digit reset code (null while status == 'Requested')
    token_hash = db.Column(db.String(64), nullable=True, index=True)
    # Requested | Issued | Used | Expired
    status = db.Column(db.String(20), nullable=False, default="Requested")
    expires_at = db.Column(db.DateTime, nullable=True)
    used_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)

    user = db.relationship("User", back_populates="reset_tokens")

    def to_dict(self):
        return {
            "id": self.id,
            "userId": self.user_id,
            "username": self.user.username if self.user else None,
            "userName": self.user.full_name if self.user else None,
            "status": self.status,
            "expiresAt": self.expires_at.isoformat() if self.expires_at else None,
            "createdAt": self.created_at.strftime("%d %b %Y %H:%M"),
        }
