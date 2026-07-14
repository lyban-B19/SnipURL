"""
app.py - main entry point for the flask server
"""

from flask import Flask
from flask_cors import CORS
from db import init_db
from routes import api

# create the flask app instance
app = Flask(__name__)

# enable cors so the frontend can make requests to our api without getting blocked by the browser
CORS(app)

# intialize the database and create tables if they dont exist yet
init_db()

# register the routes blueprint so flask knows about our endpoints
app.register_blueprint(api)

# start the server on port 5000 if this file is run directly
if __name__ == "__main__":
    app.run(debug=True, port=5000)
