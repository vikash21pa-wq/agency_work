from flask import Flask, send_from_directory, request, jsonify
from flask_cors import CORS
import os
import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime

app = Flask(__name__, static_folder='static')
CORS(app)

# Initialize Firebase
db = None
try:
    cred_path = 'serviceAccountKey.json'
    if os.path.exists(cred_path):
        cred = credentials.Certificate(cred_path)
        firebase_admin.initialize_app(cred)
        db = firestore.client()
        print("[SUCCESS] Firebase connected successfully!")
    else:
        print("[WARNING] 'serviceAccountKey.json' not found. App running in offline mode (no database storage).")
except Exception as e:
    print(f"[ERROR] Failed to initialize Firebase: {e}")

# Serve static files from the root directory
@app.route('/<path:filename>')
def serve_static(filename):
    if os.path.exists(os.path.join(os.getcwd(), filename)):
         return send_from_directory('.', filename)
    return "File not found", 404

# Serve the main index.html
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

# Contact API endpoint
@app.route('/api/contact', methods=['POST'])
def contact():
    data = request.json
    print("------------------------------------------------")
    print("NEW CONTACT FORM SUBMISSION")
    print("------------------------------------------------")
    print(f"Name:    {data.get('name')}")
    print(f"Email:   {data.get('email')}")
    print(f"Message: {data.get('message')}")
    print("------------------------------------------------")
    
    # Save to Firestore if connected
    if db:
        try:
            doc_ref = db.collection('contacts').add({
                'name': data.get('name'),
                'email': data.get('email'),
                'message': data.get('message'),
                'timestamp': datetime.now()
            })
            print(f"[SUCCESS] Saved to Firestore with ID: {doc_ref[1].id}")
        except Exception as e:
            print(f"[ERROR] Error saving to Firestore: {e}")
    else:
        print("[INFO] Skipped saving to database (Firebase not configured)")
    
    return jsonify({"success": True, "message": "Message received"})

if __name__ == '__main__':
    print("Server running on http://localhost:5000")
    app.run(debug=True, port=5000)
