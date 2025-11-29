from typing import List, Dict, Any
import os
import json
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import JsonOutputParser, PydanticOutputParser
from pydantic import BaseModel, Field
from datetime import datetime

class SurgeAnalysisOutput(BaseModel):
    risk_level: str = Field(description="Risk level: Low, Moderate, High, or Critical")
    predicted_surge_department: str = Field(description="Department most likely to see a surge")
    confidence_score: float = Field(description="Confidence score between 0.0 and 1.0")
    reasoning: str = Field(description="Brief explanation of the prediction")
    recommendation: str = Field(description="Actionable recommendation for hospital staff")

class SurgePredictionAgent:
    def __init__(self, db_session):
        self.db = db_session
        # Initialize Gemini
        # Ensure GOOGLE_API_KEY is set in environment variables
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            print("Warning: GOOGLE_API_KEY not found. Agent will fail if called.")
            self.llm = None
        else:
            self.llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.2, google_api_key=api_key)

    def analyze_surge_risk(self, hospital_id: int, env_data: Dict, admission_trend: List[Dict]) -> Dict[str, Any]:
        """
        Analyzes environmental data and admission trends to predict surges using Gemini.
        """
        if not self.llm:
            return {
                "risk_level": "Unknown",
                "predicted_surge_department": "None",
                "confidence_score": 0.0,
                "reasoning": "API Key missing. Cannot perform AI analysis.",
                "recommendation": "Check configuration.",
                "timestamp": datetime.utcnow().isoformat()
            }

        # Use Pydantic Output Parser
        parser = PydanticOutputParser(pydantic_object=SurgeAnalysisOutput)

        # Construct Prompt
        prompt = PromptTemplate(
            template="""
            You are an expert AI Hospital Administrator Agent. Your goal is to predict patient surges based on environmental data and admission trends.

            Current Environmental Data:
            {env_data}

            Weekly Admission Trend (Last 4 weeks):
            {admission_trend}

            Analyze the data for correlations. 
            - High AQI/PM2.5 often leads to respiratory surges (Pulmonology).
            - Extreme temperatures can lead to heatstroke or flu/cold surges (General Medicine).
            - Rising admission trends indicate general capacity strain.

            Provide a risk assessment in JSON format with these fields:
            - risk_level: Low, Moderate, High, or Critical
            - predicted_surge_department: Department name
            - confidence_score: Number between 0.0 and 1.0
            - reasoning: Brief explanation
            - recommendation: Actionable recommendation

            {format_instructions}
            """,
            input_variables=["env_data", "admission_trend"],
            partial_variables={"format_instructions": parser.get_format_instructions()}
        )

        # Execute Chain
        try:
            chain = prompt | self.llm | parser
            result = chain.invoke({
                "env_data": json.dumps(env_data),
                "admission_trend": json.dumps(admission_trend)
            })
            return {
                "risk_level": result.risk_level,
                "predicted_surge_department": result.predicted_surge_department,
                "confidence_score": result.confidence_score,
                "reasoning": result.reasoning,
                "recommendation": result.recommendation,
                "timestamp": datetime.utcnow().isoformat()
            }
        except Exception as e:
            print(f"AI Agent Error: {e}")
            return {
                "risk_level": "Error",
                "predicted_surge_department": "None",
                "confidence_score": 0.0,
                "reasoning": f"AI Analysis failed: {str(e)}",
                "recommendation": "Manual review required.",
                "timestamp": datetime.utcnow().isoformat()
            }


# Helper to get admission trends from DB
def get_weekly_admissions(db, hospital_id: int) -> List[Dict]:
    # This is a mock implementation. In production, query 'Admission' table by date.
    # For the hackathon, we return a structure that the agent can use.
    return [
        {"week": "Week 1", "count": 45},
        {"week": "Week 2", "count": 52},
        {"week": "Week 3", "count": 48},
        {"week": "Week 4", "count": 65}, # Simulated spike
    ]
