import abc
import random
import uuid
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any
from bs4 import BeautifulSoup
import httpx
from app.core.database import get_db

logger = logging.getLogger(__name__)

class BaseJobSource(abc.ABC):
    @abc.abstractmethod
    async def fetch_jobs(self) -> List[Dict[str, Any]]:
        """Fetch jobs from the source and return a list of standardized job dicts."""
        pass

class MockJobSource(BaseJobSource):
    """Generates realistic freelance projects for demo and validation."""
    def __init__(self):
        self.sample_skills = [
            ["React", "TypeScript", "Tailwind CSS", "Vite"],
            ["Node.js", "Express", "MongoDB", "REST API"],
            ["Python", "FastAPI", "PostgreSQL", "Docker"],
            ["React Native", "Expo", "Firebase", "iOS", "Android"],
            ["UI/UX Design", "Figma", "Web Design"],
            ["AWS", "Terraform", "CI/CD", "Docker", "Nginx"],
            ["WordPress", "PHP", "WooCommerce", "CSS"],
            ["Python", "Pandas", "Scikit-Learn", "Gemini API", "LLM"]
        ]
        self.titles = [
            "Build responsive React frontend with Tailwind CSS",
            "Develop async FastAPI backend with MongoDB",
            "Fullstack developer needed for SaaS platform",
            "React Native developer for mobile wellness app",
            "DevOps Engineer to configure AWS and CI/CD",
            "Custom WooCommerce store build & speed optimization",
            "AI Developer to integrate Gemini API for content generation",
            "Python data analysis dashboard development"
        ]
        self.descriptions = [
            "We are looking for a frontend developer to convert Figma designs to a high-fidelity React application. Must use TypeScript and Tailwind CSS. The app needs to support dark mode, have responsive layouts, and integrate with a JSON REST API.",
            "Seeking an experienced Python developer to build a scalable REST API using FastAPI. The backend must connect to MongoDB, use Pydantic for validation, and run inside a Docker container. Implement JWT auth and OAuth2.",
            "Need a fullstack developer to build our core web application. Tech stack: Next.js/React, Node.js, MongoDB, and Tailwind CSS. We are building a CRM tool for digital marketing teams. Clean code and tests are required.",
            "Looking for a mobile developer to build a wellness application using React Native. The project is already bootstrapped with Expo. Features include offline sync, Firebase auth, and integration with health APIs.",
            "We need a cloud specialist to set up our AWS infrastructure. Code must be written in Terraform. Configure ECS, Fargate, PostgreSQL RDS, Redis cache, and setup GitHub Actions for automated deployment.",
            "Need a WordPress expert to design a premium WooCommerce store. Must be extremely fast (90+ PageSpeed score). Integrate local payment gateways and customize the checkout page template using custom CSS/PHP code.",
            "We want to build an AI writing assistant using Google's Gemini API. You will design the system architecture, write the prompt engineering templates, build a Python backend, and hook it up to a simple React interface.",
            "Create a clean, interactive dashboard to visualize sales data. The script should pull CSVs, process data in Python (pandas), and display stats on a beautiful interface (e.g. Streamlit or a React front-end)."
        ]
        self.categories = [
            "Frontend Development",
            "Backend Development",
            "Full Stack Development",
            "Mobile App Development",
            "DevOps & Infrastructure",
            "Web Design & WordPress",
            "AI & Machine Learning",
            "Data Science & Analytics"
        ]
        
    async def fetch_jobs(self) -> List[Dict[str, Any]]:
        jobs = []
        # Generate 3 to 6 projects randomly
        num_jobs = random.randint(3, 6)
        for _ in range(num_jobs):
            idx = random.randint(0, len(self.titles) - 1)
            title = self.titles[idx]
            description = self.descriptions[idx]
            skills = self.sample_skills[idx]
            category = self.categories[idx]
            
            # Add some randomness to title & external ID to keep it fresh
            rand_suffix = random.randint(100, 999)
            ext_id = f"mock_{idx}_{rand_suffix}"
            
            job = {
                "title": f"{title} #{rand_suffix}",
                "description": description,
                "budget": float(random.choice([150, 450, 800, 1500, 3000, 5000])),
                "skills": skills,
                "source": "MockPlatform",
                "url": f"https://freelance-mock-platform.com/projects/{ext_id}",
                "external_id": ext_id,
                "category": category,
                "date_found": datetime.utcnow()
            }
            jobs.append(job)
        return jobs

class UpworkRSSSource(BaseJobSource):
    """Parses Upwork search feed RSS."""
    def __init__(self, rss_url: str = None):
        # Fallback default RSS query feed if none provided
        self.rss_url = rss_url or "https://www.upwork.com/ab/feed/jobs/rss?q=react+python"
        
    async def fetch_jobs(self) -> List[Dict[str, Any]]:
        jobs = []
        if not self.rss_url:
            return jobs
            
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(self.rss_url)
                if response.status_code != 200:
                    logger.error(f"Failed to fetch Upwork RSS: Status {response.status_code}")
                    return jobs
                    
                soup = BeautifulSoup(response.content, "xml")
                items = soup.find_all("item")
                
                for item in items:
                    title = item.title.text if item.title else "Untitled Job"
                    link = item.link.text if item.link else f"https://www.upwork.com/jobs/{uuid.uuid4()}"
                    desc_html = item.description.text if item.description else ""
                    
                    # Clean description html
                    desc_soup = BeautifulSoup(desc_html, "html.parser")
                    description = desc_soup.get_text()
                    
                    # Parse budget / skills out of description text if possible
                    # Upwork RSS description usually embeds skills and budgets in text
                    skills = []
                    budget = 0.0
                    
                    # Basic extraction heuristics
                    desc_lower = description.lower()
                    if "skills:" in desc_lower:
                        try:
                            skills_part = description.split("Skills:")[1].split("\n")[0]
                            skills = [s.strip() for s in skills_part.split(",") if s.strip()]
                        except Exception:
                            pass
                            
                    if "budget:" in desc_lower:
                        try:
                            budget_part = description.split("Budget:")[1].split("\n")[0]
                            budget_str = "".join(c for c in budget_part if c.isdigit() or c == ".")
                            budget = float(budget_str) if budget_str else 0.0
                        except Exception:
                            pass
                    
                    # Extract external ID from link or uuid
                    ext_id = link.split("~")[-1] if "~" in link else str(uuid.uuid4())
                    
                    job = {
                        "title": title,
                        "description": description,
                        "budget": budget or 150.0,  # Default budget fallback
                        "skills": skills or ["Software Development"],
                        "source": "Upwork",
                        "url": link,
                        "external_id": ext_id,
                        "category": "Software Engineering",
                        "date_found": datetime.utcnow()
                    }
                    jobs.append(job)
        except Exception as e:
            logger.error(f"Error parsing Upwork RSS: {e}")
            
        return jobs

class DiscoveryAgent:
    """Manages the job scraping pipelines and deduplicates new project entries."""
    def __init__(self):
        self.sources: List[BaseJobSource] = [
            MockJobSource(),
            # UpworkRSSSource() # We can easily enable this in production or docker configs
        ]

    async def run(self) -> List[Dict[str, Any]]:
        db = get_db()
        new_projects_saved = []
        
        for source in self.sources:
            try:
                jobs = await source.fetch_jobs()
                for job in jobs:
                    # Check if already exists by (source, external_id)
                    existing = await db.projects.find_one({
                        "source": job["source"],
                        "external_id": job["external_id"]
                    })
                    if not existing:
                        # Write project to database
                        res = await db.projects.insert_one(job)
                        job["_id"] = res.inserted_id
                        new_projects_saved.append(job)
                        logger.info(f"Discovered new job: {job['title']} from {job['source']}")
            except Exception as e:
                logger.error(f"Error executing discovery source: {e}")
                
        return new_projects_saved
