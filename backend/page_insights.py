"""Insight agents for per-page analytics and hospital-wide synthesis."""
from __future__ import annotations

import json
import os
from datetime import datetime, date, timedelta
from typing import Any, Dict, List, Optional

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import PromptTemplate
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.orm import Session

from city_analytics import CityAnalytics
from models import (Admission, Department, EnvData, Hospital, InsightCache,
                    Medicine, Patient, Staff)


class PageInsightOutput(BaseModel):
    title: str = Field(description="Short headline for the insight block")
    summary: str = Field(description="One or two sentences summarizing the finding")
    risk_level: str = Field(description="Low, Moderate, High, or Critical")
    insights: List[str] = Field(description="Key insights in bullet form")
    precautions: List[str] = Field(description="Precautionary measures")
    action_items: List[str] = Field(description="Specific actions to take")


class MainInsightOutput(BaseModel):
    hospital_risk_level: str = Field(description="Low/Moderate/High/Critical")
    executive_summary: str = Field(description="High-level story across all agents")
    key_themes: List[str] = Field(description="Themes surfaced by the sub agents")
    action_items: List[str] = Field(description="Hospital-wide actions")
    watch_list: List[str] = Field(description="Items requiring close monitoring")


def _pct(numerator: float, denominator: float) -> float:
    if not denominator:
        return 0.0
    return round((numerator / denominator) * 100, 2)


class PageInsightAgent:
    """Reusable LangChain-powered agent for a specific operational view."""

    def __init__(self, agent_name: str, expertise: str, llm: Optional[ChatGoogleGenerativeAI]):
        self.agent_name = agent_name
        self.expertise = expertise
        self.llm = llm
        self.parser = PydanticOutputParser(pydantic_object=PageInsightOutput)
        self.prompt = PromptTemplate(
            template=(
                "You are {agent_name}, an expert focused on {expertise}.\n"
                "You are reviewing live hospital telemetry for hospital ID {hospital_id}.\n"
                "Data to analyze:\n{context}\n\n"
                "Provide a candid assessment in JSON with fields described below."
                "Keep insights concise and data-backed.\n{format_instructions}"
            ),
            input_variables=["context", "hospital_id", "agent_name", "expertise"],
            partial_variables={"format_instructions": self.parser.get_format_instructions()},
        )

    def analyze(self, *, hospital_id: int, context: Dict[str, Any], fallback: Dict[str, Any]) -> Dict[str, Any]:
        payload = {
            "context": json.dumps(context, indent=2, default=str),
            "hospital_id": hospital_id,
            "agent_name": self.agent_name,
            "expertise": self.expertise,
        }

        if self.llm:
            try:
                chain = self.prompt | self.llm | self.parser
                result = chain.invoke(payload)
                response = result.dict()
                response.update({
                    "agent": self.agent_name,
                    "generated_at": datetime.utcnow().isoformat(),
                })
                return response
            except Exception as exc:  # pragma: no cover - fallback path
                print(f"[PageInsightAgent] {self.agent_name} failed: {exc}")

        # Fallback to heuristic summary
        fallback_copy = fallback.copy()
        fallback_copy.setdefault("agent", self.agent_name)
        fallback_copy.setdefault("generated_at", datetime.utcnow().isoformat())
        return fallback_copy


class MainInsightAgent:
    """Aggregates sub-agent insights into a single hospital-wide briefing."""

    def __init__(self, llm: Optional[ChatGoogleGenerativeAI]):
        self.llm = llm
        self.parser = PydanticOutputParser(pydantic_object=MainInsightOutput)
        self.prompt = PromptTemplate(
            template=(
                "You are the Hospital Chief AI Strategist.\n"
                "Sub-agent reports:\n{sub_reports}\n\n"
                "Craft a JSON response with hospital_risk_level, executive_summary, key_themes,"
                " action_items, and watch_list. Keep it actionable and specific.\n"
                "{format_instructions}"
            ),
            input_variables=["sub_reports"],
            partial_variables={"format_instructions": self.parser.get_format_instructions()},
        )

    def synthesize(self, sub_reports: Dict[str, Any]) -> Dict[str, Any]:
        payload = {"sub_reports": json.dumps(sub_reports, indent=2, default=str)}
        if self.llm:
            try:
                chain = self.prompt | self.llm | self.parser
                result = chain.invoke(payload)
                response = result.dict()
                response.update({
                    "generated_at": datetime.utcnow().isoformat(),
                    "agent": "Hospital Meta Agent",
                })
                return response
            except Exception as exc:  # pragma: no cover - fallback path
                print(f"[MainInsightAgent] synthesis failed: {exc}")

        return {
            "agent": "Hospital Meta Agent",
            "generated_at": datetime.utcnow().isoformat(),
            "hospital_risk_level": "Unknown",
            "executive_summary": "Automated analysis unavailable. Monitor key dashboards manually.",
            "key_themes": ["Insufficient AI context"],
            "action_items": ["Verify telemetry feeds", "Re-run AI analytics once connectivity is restored"],
            "watch_list": list(sub_reports.keys()),
        }


class InsightCoordinator:
    """Orchestrates page-level agents and the overarching hospital agent."""

    def __init__(self):
        api_key = os.getenv("GOOGLE_API_KEY")
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            temperature=0.2,
            google_api_key=api_key,
        ) if api_key else None

        self.agents = {
            "departments": PageInsightAgent(
                "Department Operations Agent",
                "department capacity, occupancy, and admission pressure",
                self.llm,
            ),
            "patients": PageInsightAgent(
                "Patient Flow Agent",
                "patient demographics, acuity, and throughput",
                self.llm,
            ),
            "staff": PageInsightAgent(
                "Clinical Workforce Agent",
                "staffing utilization, shift coverage, and burnout risk",
                self.llm,
            ),
            "inventory": PageInsightAgent(
                "Pharmacy & Supplies Agent",
                "medicine stock, reorder risk, and cold-chain priorities",
                self.llm,
            ),
            "environmental": PageInsightAgent(
                "Enviro-Health Agent",
                "air quality, heat stress, and environmental triggers",
                self.llm,
            ),
            "city": PageInsightAgent(
                "City Situational Agent",
                "city-wide health telemetry and surge correlation",
                self.llm,
            ),
        }

        self.main_agent = MainInsightAgent(self.llm)

    def _generate_insight(self, agent_key: str, context_builder, db: Session, hospital_id: int) -> Dict[str, Any]:
        context, fallback = context_builder(db, hospital_id)
        return self.agents[agent_key].analyze(
            hospital_id=hospital_id,
            context=context,
            fallback=fallback,
        )

    def _cached_response(self, db: Session, hospital_id: int, insight_key: str, generator) -> Dict[str, Any]:
        cache = db.query(InsightCache).filter(
            InsightCache.hospital_id == hospital_id,
            InsightCache.insight_key == insight_key,
        ).first()

        if cache and not cache.is_stale:
            try:
                return json.loads(cache.payload)
            except json.JSONDecodeError:
                pass

        result = generator()
        payload = json.dumps(result, default=str)

        if cache:
            cache.payload = payload
            cache.is_stale = False
            cache.updated_at = datetime.utcnow()
        else:
            cache = InsightCache(
                hospital_id=hospital_id,
                insight_key=insight_key,
                payload=payload,
                is_stale=False,
            )
            db.add(cache)

        db.commit()
        return result

    # ------------------------------------------------------------------
    # Public API consumed by FastAPI endpoints
    # ------------------------------------------------------------------
    def departments_insight(self, db: Session, hospital_id: int) -> Dict[str, Any]:
        return self._cached_response(
            db,
            hospital_id,
            "departments",
            lambda: self._generate_insight("departments", self._build_department_context, db, hospital_id),
        )

    def patients_insight(self, db: Session, hospital_id: int) -> Dict[str, Any]:
        return self._cached_response(
            db,
            hospital_id,
            "patients",
            lambda: self._generate_insight("patients", self._build_patient_context, db, hospital_id),
        )

    def staff_insight(self, db: Session, hospital_id: int) -> Dict[str, Any]:
        return self._cached_response(
            db,
            hospital_id,
            "staff",
            lambda: self._generate_insight("staff", self._build_staff_context, db, hospital_id),
        )

    def inventory_insight(self, db: Session, hospital_id: int) -> Dict[str, Any]:
        return self._cached_response(
            db,
            hospital_id,
            "inventory",
            lambda: self._generate_insight("inventory", self._build_inventory_context, db, hospital_id),
        )

    def environmental_insight(self, db: Session, hospital_id: int) -> Dict[str, Any]:
        return self._cached_response(
            db,
            hospital_id,
            "environmental",
            lambda: self._generate_insight("environmental", self._build_environment_context, db, hospital_id),
        )

    def city_dashboard_insight(self, db: Session, hospital_id: int) -> Dict[str, Any]:
        return self._cached_response(
            db,
            hospital_id,
            "city",
            lambda: self._generate_insight("city", self._build_city_context, db, hospital_id),
        )

    def master_insight(self, db: Session, hospital_id: int) -> Dict[str, Any]:
        def compute_master():
            sub_reports = {
                "departments": self.departments_insight(db, hospital_id),
                "patients": self.patients_insight(db, hospital_id),
                "staff": self.staff_insight(db, hospital_id),
                "inventory": self.inventory_insight(db, hospital_id),
                "environmental": self.environmental_insight(db, hospital_id),
                "city": self.city_dashboard_insight(db, hospital_id),
            }
            master = self.main_agent.synthesize(sub_reports)
            master["sub_reports"] = sub_reports
            return master

        return self._cached_response(db, hospital_id, "master", compute_master)

    # ------------------------------------------------------------------
    # Context builders + fallbacks
    # ------------------------------------------------------------------
    def _build_department_context(self, db: Session, hospital_id: int):
        departments = db.query(Department).filter(Department.hospital_id == hospital_id).all()
        dept_payload = []
        highest_occupancy = 0
        high_dept = None

        for dept in departments:
            active_admits = db.query(func.count(Admission.id)).filter(
                Admission.dept_id == dept.id,
                Admission.discharge_time == None,
            ).scalar() or 0
            occ = _pct(active_admits, dept.max_capacity or 1)
            if occ > highest_occupancy:
                highest_occupancy = occ
                high_dept = dept.name
            dept_payload.append({
                "name": dept.name,
                "capacity": dept.max_capacity,
                "active_admissions": active_admits,
                "occupancy_pct": occ,
            })

        avg_occ = _pct(sum(item["active_admissions"] for item in dept_payload), sum(item["capacity"] or 1 for item in dept_payload)) if dept_payload else 0
        context = {
            "departments": dept_payload,
            "average_occupancy": avg_occ,
        }
        fallback = {
            "title": "Department Utilization Snapshot",
            "summary": f"{len(departments)} departments active; avg occupancy {avg_occ}%.",
            "risk_level": "High" if highest_occupancy >= 90 else ("Moderate" if highest_occupancy >= 70 else "Low"),
            "insights": [
                f"Highest utilization: {high_dept or 'N/A'} at {highest_occupancy}%",
                f"Departments monitored: {len(dept_payload)}",
            ],
            "precautions": ["Review staffing and bed surge plans for high-occupancy units"],
            "action_items": ["Keep at least 10% surge capacity per department"],
        }
        return context, fallback

    def _build_patient_context(self, db: Session, hospital_id: int):
        patients = db.query(Patient).filter(Patient.hospital_id == hospital_id).all()
        total_patients = len(patients)
        gender_counts = {
            "male": len([p for p in patients if p.gender and p.gender.lower() == "male"]),
            "female": len([p for p in patients if p.gender and p.gender.lower() == "female"]),
        }
        recent_admissions = db.query(Admission).filter(
            Admission.hospital_id == hospital_id,
            Admission.admit_time >= datetime.utcnow() - timedelta(days=7)
        ).count()

        context = {
            "demographics": gender_counts,
            "total_registered": total_patients,
            "recent_admissions": recent_admissions,
        }
        fallback = {
            "title": "Patient Throughput Overview",
            "summary": f"{total_patients} registered patients; {recent_admissions} admissions this week.",
            "risk_level": "Moderate" if recent_admissions > 15 else "Low",
            "insights": [
                f"Male/Female split: {gender_counts['male']} / {gender_counts['female']}",
            ],
            "precautions": ["Validate triage queues during visiting hours"],
            "action_items": ["Prioritize chronic-care follow-ups for high-risk cohorts"],
        }
        return context, fallback

    def _build_staff_context(self, db: Session, hospital_id: int):
        staff = db.query(Staff).filter(Staff.hospital_id == hospital_id).all()
        total_staff = len(staff)
        active_staff = len([s for s in staff if s.is_active])
        roles: Dict[str, int] = {}
        for member in staff:
            roles[member.role] = roles.get(member.role, 0) + 1
        context = {
            "active_staff": active_staff,
            "total_staff": total_staff,
            "roles": roles,
            "utilization_pct": _pct(active_staff, total_staff),
        }
        fallback = {
            "title": "Staffing Snapshot",
            "summary": f"{active_staff}/{total_staff} staff on duty ({_pct(active_staff, total_staff)}% utilization).",
            "risk_level": "High" if _pct(active_staff, total_staff) > 85 else "Moderate",
            "insights": [f"Top role by headcount: {max(roles, key=roles.get) if roles else 'N/A'}"],
            "precautions": ["Watch for overtime accrual in critical shifts"],
            "action_items": ["Schedule cross-training for understaffed departments"],
        }
        return context, fallback

    def _build_inventory_context(self, db: Session, hospital_id: int):
        meds = db.query(Medicine).filter(Medicine.hospital_id == hospital_id).all()
        low_stock = [m for m in meds if m.quantity < m.reorder_level]
        soon_expiring = [m for m in meds if isinstance(m.expiry_date, date) and (m.expiry_date - date.today()).days <= 60]
        context = {
            "total_medicines": len(meds),
            "low_stock_items": [{"name": m.name, "quantity": m.quantity, "reorder_level": m.reorder_level} for m in low_stock[:10]],
            "expiring_items": [{"name": m.name, "expiry": m.expiry_date.isoformat()} for m in soon_expiring[:10]],
        }
        fallback = {
            "title": "Inventory Watchlist",
            "summary": f"{len(low_stock)} items below reorder; {len(soon_expiring)} expiring within 60 days.",
            "risk_level": "High" if low_stock else "Moderate",
            "insights": [f"Low-stock focus: {[m.name for m in low_stock[:3]]}"],
            "precautions": ["Lock reorder windows for critical medicines"],
            "action_items": ["Escalate restock PO for respiratory and emergency meds"],
        }
        return context, fallback

    def _build_environment_context(self, db: Session, hospital_id: int):
        latest_env = db.query(EnvData).filter(EnvData.hospital_id == hospital_id).order_by(EnvData.timestamp.desc()).first()
        context = {
            "latest": {
                "timestamp": latest_env.timestamp.isoformat() if latest_env else None,
                "temperature": getattr(latest_env, "temperature", None),
                "aqi": getattr(latest_env, "aqi", None),
                "pm25": getattr(latest_env, "pm25", None),
            }
        }
        current_aqi = getattr(latest_env, "aqi", None)
        fallback = {
            "title": "Environmental Telemetry",
            "summary": f"AQI {getattr(latest_env, 'aqi', 'N/A')} • Temp {getattr(latest_env, 'temperature', 'N/A')}°C",
            "risk_level": "High" if current_aqi and current_aqi > 150 else "Low",
            "insights": ["Monitor respiratory admissions if AQI > 120"],
            "precautions": ["Alert pulmonology if pollution spike persists"],
            "action_items": ["Activate clean-air protocol in critical wards"],
        }
        return context, fallback

    def _build_city_context(self, db: Session, hospital_id: int):
        hospital = db.query(Hospital).filter(Hospital.id == hospital_id).first()
        city_name = hospital.city if hospital else ""
        analytics = CityAnalytics(db)
        aggregated = analytics.get_aggregated_stats(city_name) if city_name else {}
        trending = analytics.get_trending_diagnoses(city_name) if city_name else []
        alerts = analytics.get_city_alerts_summary(city_name) if city_name else {}
        context = {
            "city": city_name,
            "aggregated": aggregated,
            "trending_diagnoses": trending,
            "alerts": alerts,
        }
        fallback = {
            "title": "City Health Pulse",
            "summary": f"{aggregated.get('total_hospitals', 0)} hospitals reporting in {city_name}.",
            "risk_level": "Moderate" if aggregated.get("occupancy_rate", 0) > 75 else "Low",
            "insights": [f"Active alerts: {alerts.get('total_alerts', 0) if isinstance(alerts, dict) else alerts}"],
            "precautions": ["Coordinate ambulance routing with nearby hospitals"],
            "action_items": ["Share surge intel with city command center"],
        }
        return context, fallback


def mark_insights_stale(db: Session, hospital_id: int, keys: Optional[List[str]] = None, auto_commit: bool = True) -> None:
    query = db.query(InsightCache).filter(InsightCache.hospital_id == hospital_id)
    if keys:
        query = query.filter(InsightCache.insight_key.in_(keys))

    query.update({"is_stale": True}, synchronize_session=False)
    if auto_commit:
        db.commit()


insight_coordinator = InsightCoordinator()
