import os
from urllib.parse import urlsplit, urlunsplit

import mongoengine
import pytest

from utils.database import DEFAULT_MONGO_URL


def test_database_url(url):
    """Return url pointing at a database whose name ends in _test.

    Some tests replace the whole food truck collection, so they must
    never run against the database the app uses.
    """
    parts = urlsplit(url)
    name = parts.path.lstrip("/") or "food_truck_finder"
    if not name.endswith("_test"):
        name += "_test"
    return urlunsplit(parts._replace(path="/" + name))


@pytest.fixture(scope="session", autouse=True)
def mongo_test_database():
    url = test_database_url(os.getenv("MONGO_URL") or DEFAULT_MONGO_URL)
    mongoengine.disconnect(alias="default")
    mongoengine.connect(host=url, alias="default", serverSelectionTimeoutMS=5000, uuidRepresentation="standard")
    yield
    mongoengine.get_connection().drop_database(mongoengine.get_db().name)
    mongoengine.disconnect(alias="default")
