import os
import json
import logging
from typing import Dict, Any, Optional
import google.generativeai as genai
from pydantic import BaseModel, Field

logger = logging.getLogger(__name__)

# Enforce structured output from Gemini model
class MatchOutputSchema(BaseModel):
    match_score: int = Field(..., description="A score from 0 to 100 representing how well the freelancer fits this job description.")
    strengths: list[str] = Field(..., description="List of key strengths, matching technologies, and experiences matching the job.")
    missing_skills: list[str] = Field(..., description="List of technologies, tools, or requirements in the job description that the freelancer profile lacks.")
    explanation: str = Field(..., description="A detailed explanation explaining the reasoning behind the match score, detailing alignment of experience, hourly rate, and skills.")

def get_gemini_api_key() -> str:
    return os.getenv("GEMINI_API_KEY", "")

def init_gemini():
    api_key = get_gemini_api_key()
    if api_key:
        genai.configure(api_key=api_key)
        logger.info("Gemini API successfully configured.")
    else:
        logger.warning("GEMINI_API_KEY not found in environment. Running in sandbox demo mode with local mock LLM fallback.")

async def analyze_match_with_gemini(
    profile: Dict[str, Any],
    project: Dict[str, Any]
) -> Dict[str, Any]:
    api_key = get_gemini_api_key()
    if not api_key:
        return generate_mock_match_report(profile, project)
        
    try:
        init_gemini()
        # Use gemini-1.5-flash for speed and low cost
        model = genai.GenerativeModel("gemini-1.5-flash")
        
        prompt = f"""
        You are an expert Freelancer Matching Agent. Compare this Freelancer Profile with the Job Description and determine the match score, strengths, missing skills, and detailed explanation.
        
        FREELANCER PROFILE:
        Name: {profile.get('full_name')}
        Bio: {profile.get('bio')}
        Skills: {', '.join(profile.get('skills', []))}
        Experience Level: {profile.get('experience')}
        Hourly Rate: ${profile.get('hourly_rate')}/hr
        Preferred Categories: {', '.join(profile.get('preferred_categories', []))}
        
        JOB DESCRIPTION:
        Title: {project.get('title')}
        Description: {project.get('description')}
        Budget: ${project.get('budget')}
        Skills Required: {', '.join(project.get('skills', []))}
        Source: {project.get('source')}
        
        Provide your analysis in JSON format, strictly adhering to the schema.
        """
        
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json",
                response_schema=MatchOutputSchema
            )
        )
        
        # Parse JSON output
        result = json.loads(response.text)
        return result
    except Exception as e:
        logger.error(f"Error calling Gemini API for matching: {e}")
        return generate_mock_match_report(profile, project, error_info=str(e))

async def generate_proposals_with_gemini(
    profile: Dict[str, Any],
    project: Dict[str, Any],
    feedbacks_context: Optional[str] = ""
) -> Dict[str, str]:
    api_key = get_gemini_api_key()
    if not api_key:
        return generate_mock_proposals(profile, project)
        
    try:
        init_gemini()
        model = genai.GenerativeModel("gemini-1.5-flash")
        
        prompt = f"""
        You are a highly successful Freelancer Pitch Agent. Generate 4 customized proposal letters (Short, Detailed, Professional, Friendly) based on the Freelancer Profile and Job Description.
        
        FREELANCER PROFILE:
        Name: {profile.get('full_name')}
        Bio: {profile.get('bio')}
        Skills: {', '.join(profile.get('skills', []))}
        Experience: {profile.get('experience')}
        Hourly Rate: ${profile.get('hourly_rate')}/hr
        Portfolio: {', '.join(profile.get('portfolio_links', []))}
        GitHub: {profile.get('github_url')}
        LinkedIn: {profile.get('linkedin_url')}
        
        JOB DESCRIPTION:
        Title: {project.get('title')}
        Description: {project.get('description')}
        Budget: ${project.get('budget')}
        Skills Required: {', '.join(project.get('skills', []))}
        
        ADDITIONAL FEEDBACK SYSTEM RULES (Historical Learning):
        {feedbacks_context if feedbacks_context else "None. Make the proposals highly targeted and concise."}
        
        Provide the response in raw JSON adhering to this exact format:
        {{
            "short_proposal": "Your short pitch...",
            "detailed_proposal": "Your detailed pitch...",
            "professional_proposal": "Your professional pitch...",
            "friendly_proposal": "Your friendly pitch..."
        }}
        """
        
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        
        result = json.loads(response.text)
        return {
            "short_proposal": result.get("short_proposal", ""),
            "detailed_proposal": result.get("detailed_proposal", ""),
            "professional_proposal": result.get("professional_proposal", ""),
            "friendly_proposal": result.get("friendly_proposal", "")
        }
    except Exception as e:
        logger.error(f"Error calling Gemini API for proposals: {e}")
        return generate_mock_proposals(profile, project)

def generate_mock_match_report(profile: Dict[str, Any], project: Dict[str, Any], error_info: str = None) -> Dict[str, Any]:
    """Fallback generator when Gemini is not configured or fails."""
    # Count how many skills match
    p_skills = set(s.lower() for s in profile.get("skills", []))
    j_skills = set(s.lower() for s in project.get("skills", []))
    
    matching_skills = list(p_skills.intersection(j_skills))
    missing_skills = list(j_skills.difference(p_skills))
    
    # Calculate a simple mock matching score
    if not j_skills:
        score = 80
    else:
        score = int((len(matching_skills) / len(j_skills)) * 60) + 40
        # If rate matches
        if profile.get("hourly_rate", 0) > 0:
            score += 10
        score = min(max(score, 30), 98)  # Clamp
        
    explanation = f"This match report was generated via local fallback heuristics."
    if error_info:
        explanation += f" (Gemini Error: {error_info})"
    else:
        explanation += " Pro-Tip: Add your GEMINI_API_KEY in the env settings for rich AI matching reports."
        
    strengths = [s.capitalize() for s in matching_skills] if matching_skills else ["Core coding expertise"]
    missing = [s.capitalize() for s in missing_skills] if missing_skills else ["No major technology gaps detected"]
    
    return {
        "match_score": score,
        "strengths": strengths,
        "missing_skills": missing,
        "explanation": explanation
    }

def generate_mock_proposals(profile: Dict[str, Any], project: Dict[str, Any]) -> Dict[str, str]:
    """Fallback proposals generator when Gemini is not configured or fails."""
    p_name = profile.get("full_name") or "Freelancer"
    title = project.get("title")
    
    return {
        "short_proposal": f"Hi there!\n\nI'm {p_name}. I saw your project '{title}' and would love to help. I have solid experience in {', '.join(profile.get('skills', [])[:3])}. Let's chat!\n\nBest,\n{p_name}",
        
        "detailed_proposal": f"Hello,\n\nI am writing to express my interest in your project: '{title}'.\n\nI have extensive experience working with similar systems, specifically focusing on skills like {', '.join(profile.get('skills', []))}.\n\nMy approach:\n1. Review your exact project constraints.\n2. Develop clean, optimized code.\n3. Implement full testing pipelines.\n\nI look forward to discussing how I can deliver exceptional results.\n\nWarm regards,\n{p_name}",
        
        "professional_proposal": f"Dear Client,\n\nI am a professional software engineer specializing in {', '.join(profile.get('skills', [])[:4])}. Your posting for '{title}' aligns perfectly with my background and technical stack.\n\nI offer high-quality outputs, strict adherence to deadlines, and transparent communications. Please view my portfolio links for similar deliverables.\n\nSincerely,\n{p_name}",
        
        "friendly_proposal": f"Hey there!\n\nI read through your job description for '{title}' and got super excited! I love working on these types of projects and have spent a lot of time coding with {', '.join(profile.get('skills', [])[:3])}.\n\nI'd love to jump on a quick call to talk about your goals and see how we can make this awesome. Have a great day!\n\nCheers,\n{p_name}"
    }
