import os
from extensions import db
from models.auth import Barangay, User

CABANGLASAN_BARANGAYS = [
    "Poblacion",
    "Iba",
    "Imbatug",
    "Canangaan",
    "Cabulohan",
    "Capinonan",
    "Dalacutan",
    "Freedom",
    "Jasaan",
    "Lambagan",
    "Mandaing",
    "Mauswagon",
    "Paradise",
    "San Vicente",
    "Zamboanguita",
]


def seed_database():
    barangay_map = {}
    for name in CABANGLASAN_BARANGAYS:
        brgy = Barangay.query.filter_by(name=name).first()
        if not brgy:
            brgy = Barangay(name=name, status="Active")
            db.session.add(brgy)
            db.session.flush()
        barangay_map[name] = brgy

    default_password = os.getenv("SEED_DEFAULT_PASSWORD", "").strip()
    if not default_password:
        db.session.commit()
        return

    default_users = [
        {
            "full_name": "Ralf G. Rapirap",
            "username": "lydo",
            "email": "lydo@cabanglasan.gov.ph",
            "role": "LYDO_OFFICER",
            "office_name": "Local Youth Development Office",
            "barangay_id": None,
            "status": "Active",
        },
        {
            "full_name": "SK Chairperson · Poblacion",
            "username": "sk.poblacion",
            "email": "sk.poblacion@cabanglasan.gov.ph",
            "role": "SK_CHAIRPERSON",
            "office_name": "Barangay Poblacion",
            "barangay_id": barangay_map["Poblacion"].id,
            "status": "Active",
        },
        {
            "full_name": "LGU Planning Staff",
            "username": "planning",
            "email": "planning@cabanglasan.gov.ph",
            "role": "PLANNING_OFFICE",
            "office_name": "LGU Planning Office",
            "barangay_id": None,
            "status": "Active",
        },
        {
            "full_name": "Maria Clara Demo",
            "username": "sk.dalacutan",
            "email": "sk.dalacutan@cabanglasan.gov.ph",
            "role": "SK_CHAIRPERSON",
            "office_name": "Barangay Dalacutan",
            "barangay_id": barangay_map["Dalacutan"].id,
            "status": "Pending Approval",
        },
    ]

    for item in default_users:
        if not User.query.filter_by(username=item["username"]).first():
            u = User(
                full_name=item["full_name"],
                username=item["username"],
                email=item["email"],
                role=item["role"],
                office_name=item["office_name"],
                barangay_id=item["barangay_id"],
                status=item["status"],
            )
            u.set_password(default_password)
            db.session.add(u)

    db.session.commit()
