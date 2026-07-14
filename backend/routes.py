"""
routes.py - all the api endpoints that the frontend will call
"""

from flask import Blueprint, request, jsonify, redirect
from db import insert_url, get_url, increment_visit, get_stats
from utils import generate_short_code, is_valid_url

# defining a blueprint to keep our routes organized instead of putting them all in app.py
api = Blueprint("api", __name__)


@api.route("/shorten", methods=["POST"])
def shorten():
    # this endpoint handles creating a new short url
    data = request.get_json()

    # extract the original url from the request body
    long_url = (data or {}).get("url", "").strip()

    # check if they actually sent a url
    if not long_url:
        return jsonify({"error": "URL is required"}), 400

    # validate the url format using our helper function
    if not is_valid_url(long_url):
        return jsonify({"error": "Invalid URL — must start with http:// or https://"}), 400

    # generate a random short code for the url
    short_code = generate_short_code()
    # just in case the code already exists, keep generating a new one until we find a unique one
    while get_url(short_code) is not None:
        short_code = generate_short_code()

    # save it to the database
    insert_url(short_code, long_url)

    # construct the full short url and send it back to the frontend
    short_url = f"http://localhost:5000/{short_code}"
    return jsonify({"short_url": short_url, "short_code": short_code}), 201


@api.route("/<short_code>", methods=["GET"])
def redirect_to_url(short_code):
    # this endpoint handles redirecting the user when they visit a short link
    row = get_url(short_code)

    # if the code isnt in our db, return a 404
    if row is None:
        return jsonify({"error": "Short URL not found"}), 404

    # increment the visit counter for this link
    increment_visit(short_code)

    # redirect them to the actual original url
    return redirect(row["original_url"], 302)


@api.route("/stats/<short_code>", methods=["GET"])
def stats(short_code):
    # this endpoint returns the stats (like visit count) for a specific short link
    row = get_stats(short_code)

    if row is None:
        return jsonify({"error": "Short URL not found"}), 404

    # return all the data as json
    return jsonify({
        "short_code":   row["short_code"],
        "original_url": row["original_url"],
        "visit_count":  row["visit_count"],
        "created_at":   row["created_at"],
    }), 200
