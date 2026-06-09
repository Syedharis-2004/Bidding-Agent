import logging
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_instance = Database()

def get_db():
    return db_instance.db

async def connect_to_mongo():
    logger.info("Connecting to MongoDB...")
    db_instance.client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_instance.db = db_instance.client[settings.DATABASE_NAME]
    logger.info("Connected to MongoDB.")
    await create_indexes()

async def close_mongo_connection():
    logger.info("Closing MongoDB connection...")
    if db_instance.client:
        db_instance.client.close()
    logger.info("MongoDB connection closed.")

async def create_indexes():
    db = db_instance.db
    logger.info("Ensuring database indexes...")
    try:
        # Users: unique email
        await db.users.create_index("email", unique=True)
        
        # Profiles: user_id index
        await db.profiles.create_index("user_id", unique=True)
        await db.profiles.create_index("skills")
        
        # Agent Settings: user_id index
        await db.agent_settings.create_index("user_id", unique=True)
        
        # Projects: external_id/source index, date_found index
        await db.projects.create_index([("source", 1), ("external_id", 1)], unique=True)
        await db.projects.create_index("date_found")
        
        # Project Matches: user_id + project_id compound index, match_score
        await db.project_matches.create_index([("user_id", 1), ("project_id", 1)], unique=True)
        await db.project_matches.create_index("match_score")
        await db.project_matches.create_index("status")
        await db.project_matches.create_index("created_at")
        
        # Proposals: match_id index, status index
        await db.proposals.create_index("match_id", unique=True)
        await db.proposals.create_index("status")
        await db.proposals.create_index("user_id")
        
        # Feedback: user_id, match_id indexes
        await db.feedback.create_index("match_id")
        
        # Notifications: user_id + is_read indexes
        await db.notifications.create_index([("user_id", 1), ("is_read", 1)])
        await db.notifications.create_index("created_at")
        
        # Activity Logs: user_id index
        await db.activity_logs.create_index("user_id")
        await db.activity_logs.create_index("created_at")
        
        logger.info("Database indexes checked successfully.")
    except Exception as e:
        logger.error(f"Error creating database indexes: {e}")
