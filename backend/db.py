"""
db.py - handles all the database stuff using sqlite3
sqlite is nice cause it just uses a single file and no extra setup is needed (i googled it)
"""

import sqlite3

# this is the file where all our data will be saved
DATABASE_PATH = "urls.db"


def get_connection():
    # opens a connection to the db file
    conn = sqlite3.connect(DATABASE_PATH)
    # setting row_factory lets us access the columns by their name later
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    # this function intializes our table if it doesnt exist yet
    conn = get_connection()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS urls (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            short_code   TEXT    NOT NULL UNIQUE,
            original_url TEXT    NOT NULL,
            visit_count  INTEGER NOT NULL DEFAULT 0,
            created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
        )
        """
    )
    conn.commit()
    conn.close()


def insert_url(short_code: str, original_url: str) -> None:
    # inserts a newly generated short code and the original url into the db
    conn = get_connection()
    conn.execute(
        "INSERT INTO urls (short_code, original_url) VALUES (?, ?)",
        (short_code, original_url),
    )
    conn.commit()
    conn.close()


def get_url(short_code: str):
    # fetches a specific url record using its short code
    conn = get_connection()
    row = conn.execute(
        "SELECT * FROM urls WHERE short_code = ?", (short_code,)
    ).fetchone()
    conn.close()
    return row


def increment_visit(short_code: str) -> None:
    # updates the visit count by adding 1 everytime someone uses the link
    conn = get_connection()
    conn.execute(
        "UPDATE urls SET visit_count = visit_count + 1 WHERE short_code = ?",
        (short_code,),
    )
    conn.commit()
    conn.close()


def get_stats(short_code: str):
    # gets the stats for a link, right now it just re-uses get_url
    return get_url(short_code)
