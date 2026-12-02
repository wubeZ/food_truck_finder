import os

import mongoengine
from dotenv import load_dotenv

load_dotenv()

DEFAULT_MONGO_URL = "mongodb://localhost:27017/food_truck_finder"


def get_database():
    """Register the default mongoengine connection.

    mongoengine connects lazily, so this does not touch the network.
    A missing or unreachable server shows up on the first query, after
    the 5 second server selection timeout.
    """
    mongo_url = os.getenv("MONGO_URL") or DEFAULT_MONGO_URL
    return mongoengine.connect(
        host=mongo_url,
        alias="default",
        serverSelectionTimeoutMS=5000,
        uuidRepresentation="standard",
    )
