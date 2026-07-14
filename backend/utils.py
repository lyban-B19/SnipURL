"""
utils.py - helper functions for the shortner
these are seperated so they are easier to test
"""

import random
import string
from urllib.parse import urlparse


def generate_short_code(length=6):
    # combines all upper/lower case letters and digits to use for the code
    pool = string.ascii_letters + string.digits
    # randomly select 'length' characters from the pool and join them
    return "".join(random.choices(pool, k=length))


def is_valid_url(url: str) -> bool:
    # try parsing the url to see if its valid
    try:
        parsed = urlparse(url)
        # make sure it starts with http or https, and actually has a domain part
        return parsed.scheme in ("http", "https") and bool(parsed.netloc)
    except Exception:
        # if it throws an error its probably not a good url
        return False
