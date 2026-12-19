from flask import Flask, request, jsonify, send_from_directory
from datetime import datetime
import sqlite3

app = Flask(__name__, static_folder="src", static_url_path="")

DATABASE = "saferoute.db"


# Database Connection
def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


# Create Database Table
def create_table():
    connection = get_db_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            location TEXT NOT NULL,
            type TEXT NOT NULL,
            severity TEXT NOT NULL,
            description TEXT,
            status TEXT DEFAULT 'Open',
            date TEXT
        )
    """)

    connection.commit()
    connection.close()


# Home Page
@app.route("/")
def home():
    return send_from_directory("src", "index.html")


# View All Reports
@app.route("/api/reports", methods=["GET"])
def get_reports():

    connection = get_db_connection()

    reports = connection.execute(
        "SELECT * FROM reports ORDER BY id DESC"
    ).fetchall()

    connection.close()

    return jsonify([dict(report) for report in reports])


# Add New Report
@app.route("/api/reports", methods=["POST"])
def add_report():

    data = request.get_json()

    if not data:
        return jsonify({"error": "Invalid report data"}), 400

    location = data.get("location", "").strip()
    hazard = data.get("type", "").strip()
    severity = data.get("severity", "").strip()
    description = data.get("description", "").strip()

    if not location or not hazard or not severity:
        return jsonify({"error": "Required fields are missing"}), 400

    connection = get_db_connection()

    cursor = connection.execute("""
        INSERT INTO reports
        (location, type, severity, description, status, date)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        location,
        hazard,
        severity,
        description,
        "Open",
        datetime.now().strftime("%Y-%m-%d %H:%M")
    ))

    connection.commit()

    report_id = cursor.lastrowid

    report = connection.execute(
        "SELECT * FROM reports WHERE id = ?",
        (report_id,)
    ).fetchone()

    connection.close()

    return jsonify({
        "message": "Report added successfully",
        "report": dict(report)
    }), 201


# Edit Existing Report
@app.route("/api/reports/<int:report_id>", methods=["PUT"])
def update_report(report_id):

    data = request.get_json()

    if not data:
        return jsonify({"error": "Invalid report data"}), 400

    location = data.get("location", "").strip()
    hazard = data.get("type", "").strip()
    severity = data.get("severity", "").strip()
    description = data.get("description", "").strip()

    if not location or not hazard or not severity:
        return jsonify({"error": "Required fields are missing"}), 400

    connection = get_db_connection()

    cursor = connection.execute("""
        UPDATE reports
        SET location = ?,
            type = ?,
            severity = ?,
            description = ?
        WHERE id = ?
    """, (
        location,
        hazard,
        severity,
        description,
        report_id
    ))

    connection.commit()
    updated = cursor.rowcount

    report = connection.execute(
        "SELECT * FROM reports WHERE id = ?",
        (report_id,)
    ).fetchone()

    connection.close()

    if updated == 0:
        return jsonify({"error": "Report not found"}), 404

    return jsonify({
        "message": "Report updated successfully",
        "report": dict(report)
    }), 200


# Update Report Status
@app.route("/api/reports/<int:report_id>/status", methods=["PUT"])
def update_status(report_id):

    data = request.get_json()

    if not data:
        return jsonify({"error": "Invalid data"}), 400

    status = data.get("status", "")

    if status not in ["Open", "Resolved"]:
        return jsonify({"error": "Invalid status"}), 400

    connection = get_db_connection()

    cursor = connection.execute(
        "UPDATE reports SET status = ? WHERE id = ?",
        (status, report_id)
    )

    connection.commit()
    updated = cursor.rowcount

    connection.close()

    if updated == 0:
        return jsonify({"error": "Report not found"}), 404

    return jsonify({
        "message": "Status updated successfully"
    }), 200


# Delete Report
@app.route("/api/reports/<int:report_id>", methods=["DELETE"])
def delete_report(report_id):

    connection = get_db_connection()

    cursor = connection.execute(
        "DELETE FROM reports WHERE id = ?",
        (report_id,)
    )

    connection.commit()
    deleted = cursor.rowcount

    connection.close()

    if deleted == 0:
        return jsonify({"error": "Report not found"}), 404

    return jsonify({
        "message": "Report deleted successfully"
    }), 200


# Run Application
if __name__ == "__main__":
    create_table()
    app.run(debug=True)