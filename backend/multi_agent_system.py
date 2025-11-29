from typing import List, Dict, Any
import os
import json
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import JsonOutputParser, PydanticOutputParser
from pydantic import BaseModel, Field
from datetime import datetime

# Pydantic models for structured output
class DepartmentAnalysisOutput(BaseModel):
    risk_level: str = Field(description="Low, Moderate, High, or Critical")
    predicted_surge: bool = Field(description="Is a surge predicted")
    reasoning: str = Field(description="Why this risk level was determined")
    action_required: str = Field(description="Specific actions needed")
    estimated_patient_increase: str = Field(description="Estimated percentage increase")

class MainOrchestratorOutput(BaseModel):
    overall_risk: str = Field(description="Overall hospital risk level")
    priority_departments: List[str] = Field(description="Departments requiring immediate attention")
    recommended_actions: List[str] = Field(description="Hospital-wide actions to take")
    resource_reallocation: str = Field(description="Resource reallocation suggestions")
    alert_summary: str = Field(description="Summary message for administrators")

# Department-specific Agents
class DepartmentAgent:
    """Base class for department-specific agents"""
    def __init__(self, department_name: str, db_session):
        self.department_name = department_name
        self.db = db_session
        api_key = os.getenv("GOOGLE_API_KEY")
        if api_key:
            self.llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.2, google_api_key=api_key)
        else:
            self.llm = None

    def analyze_department_risk(self, env_data: Dict, admission_data: Dict) -> Dict[str, Any]:
        """Analyze risk specific to this department"""
        if not self.llm:
            return {
                "department": self.department_name,
                "risk_level": "Unknown",
                "predicted_surge": False,
                "reasoning": "API key missing",
                "action_required": "None"
            }

        parser = PydanticOutputParser(pydantic_object=DepartmentAnalysisOutput)
        
        prompt = PromptTemplate(
            template=self._get_department_prompt(),
            input_variables=["env_data", "admission_data", "department"],
            partial_variables={"format_instructions": parser.get_format_instructions()}
        )

        try:
            chain = prompt | self.llm | parser
            result = chain.invoke({
                "env_data": json.dumps(env_data),
                "admission_data": json.dumps(admission_data),
                "department": self.department_name
            })
            return {
                "department": self.department_name,
                "risk_level": result.risk_level,
                "predicted_surge": result.predicted_surge,
                "reasoning": result.reasoning,
                "action_required": result.action_required,
                "estimated_patient_increase": result.estimated_patient_increase,
                "timestamp": datetime.utcnow().isoformat()
            }
        except Exception as e:
            print(f"Department Agent Error ({self.department_name}): {e}")
            return {
                "department": self.department_name,
                "risk_level": "Error",
                "predicted_surge": False,
                "reasoning": f"Analysis failed: {str(e)}",
                "action_required": "Manual review",
                "timestamp": datetime.utcnow().isoformat()
            }

    def _get_department_prompt(self) -> str:
        return """
        You are a specialized AI agent for the {department} department in a hospital.
        
        Environmental Data:
        {env_data}
        
        Recent Admission Data for {department}:
        {admission_data}
        
        Based on your expertise in {department}, analyze if environmental factors will cause a surge.
        Consider:
        - Pulmonology: High AQI, PM2.5, pollution
        - Cardiology: Temperature extremes, air quality
        - General Medicine: Seasonal patterns, temperature changes
        - Emergency: Overall admission trends
        - Pediatrics: Infectious disease patterns, seasonal flu
        
        {format_instructions}
        """


class PulmonologyAgent(DepartmentAgent):
    def __init__(self, db_session):
        super().__init__("Pulmonology", db_session)


class CardiologyAgent(DepartmentAgent):
    def __init__(self, db_session):
        super().__init__("Cardiology", db_session)


class GeneralMedicineAgent(DepartmentAgent):
    def __init__(self, db_session):
        super().__init__("General Medicine", db_session)


class EmergencyAgent(DepartmentAgent):
    def __init__(self, db_session):
        super().__init__("Emergency", db_session)


class PediatricsAgent(DepartmentAgent):
    def __init__(self, db_session):
        super().__init__("Pediatrics", db_session)

class HRAgent(DepartmentAgent):
    """Agent for Human Resources - monitors staff levels and scheduling"""
    def __init__(self, db_session):
        super().__init__("HR", db_session)
    
    def _get_department_prompt(self) -> str:
        return """
        You are the HR AI agent for a hospital managing staff resources.
        
        Environmental Data:
        {env_data}
        
        Staff and Admission Data:
        {admission_data}
        
        Analyze staffing levels and predict if additional staff will be needed based on:
        - Current admission trends across all departments
        - Environmental factors that may increase patient load
        - Staff availability and scheduling
        - Potential burnout risks from increased workload
        
        Provide staffing recommendations and alert if critical staff shortages are predicted.
        
        {format_instructions}
        """

class StockManagementAgent(DepartmentAgent):
    """Agent for Medicine/Inventory - monitors stock levels and predicts needs"""
    def __init__(self, db_session):
        super().__init__("Stock Management", db_session)
    
    def _get_department_prompt(self) -> str:
        return """
        You are the Stock Management AI agent for a hospital pharmacy and inventory system.
        
        Environmental Data:
        {env_data}
        
        Admission and Stock Data:
        {admission_data}
        
        Analyze medicine and supply inventory needs based on:
        - Predicted surge in specific departments
        - Environmental factors (e.g., high pollution = more respiratory medicines needed)
        - Current stock levels vs reorder points
        - Seasonal disease patterns
        - Medicine expiry dates
        
        Recommend which medicines/supplies need restocking and urgency level.
        Consider:
        - High AQI → Inhalers, respiratory medications, oxygen supplies
        - Temperature extremes → IV fluids, cardiac medications
        - General surge → PPE, syringes, basic supplies
        
        {format_instructions}
        """


# Main Orchestrator Agent
class MainOrchestratorAgent:
    """
    Main agent that coordinates department agents and makes hospital-wide decisions.
    Uses multi-agent communication to gather insights and trigger actions.
    """
    def __init__(self, db_session):
        self.db = db_session
        api_key = os.getenv("GOOGLE_API_KEY")
        if api_key:
            self.llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.1, google_api_key=api_key)
        else:
            self.llm = None
        
        # Initialize department agents
        self.department_agents = {
            "Pulmonology": PulmonologyAgent(db_session),
            "Cardiology": CardiologyAgent(db_session),
            "General Medicine": GeneralMedicineAgent(db_session),
            "Emergency": EmergencyAgent(db_session),
            "Pediatrics": PediatricsAgent(db_session),
            "HR": HRAgent(db_session),
            "Stock Management": StockManagementAgent(db_session)
        }

    def coordinate_analysis(self, hospital_id: int, env_data: Dict, admission_trends: Dict) -> Dict[str, Any]:
        """
        Main coordination method:
        1. Gather insights from all department agents
        2. Synthesize into hospital-wide assessment
        3. Determine actions and create alerts
        """
        # Step 1: Collect department-level analyses
        department_reports = []
        for dept_name, agent in self.department_agents.items():
            dept_admissions = admission_trends.get(dept_name, {"current": 0, "trend": "stable"})
            report = agent.analyze_department_risk(env_data, dept_admissions)
            department_reports.append(report)

        # Step 2: Synthesize with Main Agent
        if not self.llm:
            return {
                "hospital_id": hospital_id,
                "overall_risk": "Unknown",
                "department_reports": department_reports,
                "recommended_actions": [],
                "alerts_to_create": []
            }

        parser = PydanticOutputParser(pydantic_object=MainOrchestratorOutput)

        prompt = PromptTemplate(
            template="""
            You are the Chief AI Administrator for a hospital. You've received risk assessments from all department heads.
            
            Department Reports:
            {department_reports}
            
            Current Environmental Conditions:
            {env_data}
            
            Synthesize these reports into a hospital-wide strategy. Provide response in JSON format with:
            - overall_risk: Overall hospital risk (Low, Moderate, High, Critical)
            - priority_departments: List of departments requiring immediate attention
            - recommended_actions: List of hospital-wide actions to take
            - resource_reallocation: Suggestions for moving staff/resources
            - alert_summary: Summary message for administrators
            
            {format_instructions}
            """,
            input_variables=["department_reports", "env_data"],
            partial_variables={"format_instructions": parser.get_format_instructions()}
        )

        try:
            chain = prompt | self.llm | parser
            synthesis_result = chain.invoke({
                "department_reports": json.dumps(department_reports, indent=2),
                "env_data": json.dumps(env_data)
            })
            
            synthesis = {
                "overall_risk": synthesis_result.overall_risk,
                "priority_departments": synthesis_result.priority_departments,
                "recommended_actions": synthesis_result.recommended_actions,
                "resource_reallocation": synthesis_result.resource_reallocation,
                "alert_summary": synthesis_result.alert_summary
            }
            
            # Step 3: Prepare alerts based on synthesis
            alerts_to_create = []
            if synthesis.get("overall_risk") in ["High", "Critical"]:
                alerts_to_create.append({
                    "alert_type": "SurgeAlert",
                    "severity": "Critical" if synthesis["overall_risk"] == "Critical" else "Warning",
                    "message": synthesis.get("alert_summary", "Hospital-wide surge predicted")
                })
            
            # Add department-specific alerts
            for report in department_reports:
                if report.get("predicted_surge") and report.get("risk_level") in ["High", "Critical"]:
                    alerts_to_create.append({
                        "alert_type": f"{report['department']}SurgeAlert",
                        "severity": "Critical" if report["risk_level"] == "Critical" else "Warning",
                        "message": f"{report['department']}: {report.get('reasoning', 'Surge predicted')}"
                    })

            return {
                "hospital_id": hospital_id,
                "overall_risk": synthesis.get("overall_risk", "Unknown"),
                "department_reports": department_reports,
                "synthesis": synthesis,
                "alerts_to_create": alerts_to_create,
                "timestamp": datetime.utcnow().isoformat()
            }
        
        except Exception as e:
            print(f"Main Orchestrator Error: {e}")
            return {
                "hospital_id": hospital_id,
                "overall_risk": "Error",
                "department_reports": department_reports,
                "synthesis": {"error": str(e)},
                "alerts_to_create": [],
                "timestamp": datetime.utcnow().isoformat()
            }


# Helper functions
def get_weekly_admissions(db, hospital_id: int) -> List[Dict]:
    """Get weekly admission trends"""
    return [
        {"week": "Week 1", "count": 45},
        {"week": "Week 2", "count": 52},
        {"week": "Week 3", "count": 48},
        {"week": "Week 4", "count": 65},
    ]


def get_department_admission_trends(db, hospital_id: int) -> Dict[str, Dict]:
    """Get admission trends per department"""
    # Fetch actual staff data for HR agent
    from models import Staff, Medicine
    active_staff = db.query(Staff).filter(Staff.hospital_id == hospital_id, Staff.is_active == True).count()
    total_staff = db.query(Staff).filter(Staff.hospital_id == hospital_id).count()
    
    # Fetch low stock medicines for Stock Management agent
    low_stock_meds = db.query(Medicine).filter(
        Medicine.hospital_id == hospital_id,
        Medicine.quantity < Medicine.reorder_level
    ).count()
    
    return {
        "Pulmonology": {"current": 25, "trend": "increasing", "week_over_week": 1.2},
        "Cardiology": {"current": 18, "trend": "stable", "week_over_week": 1.0},
        "General Medicine": {"current": 42, "trend": "increasing", "week_over_week": 1.15},
        "Emergency": {"current": 65, "trend": "stable", "week_over_week": 1.05},
        "Pediatrics": {"current": 22, "trend": "decreasing", "week_over_week": 0.9},
        "HR": {
            "active_staff": active_staff,
            "total_staff": total_staff,
            "staff_utilization": round((active_staff / total_staff * 100) if total_staff > 0 else 0, 2)
        },
        "Stock Management": {
            "low_stock_count": low_stock_meds,
            "total_medicines": db.query(Medicine).filter(Medicine.hospital_id == hospital_id).count()
        }
    }
