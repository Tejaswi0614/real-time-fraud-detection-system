import os
import sqlite3
from datetime import datetime

import joblib
import pandas as pd

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "ml", "fraud_model.pkl")
DB_PATH = os.path.join(BASE_DIR, "output", "fraud_predictions.db")

model = joblib.load(MODEL_PATH)

app = FastAPI(title="Real-Time Fraud Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TransactionRequest(BaseModel):
    transaction_id: str
    user_id: str
    amount: float
    transaction_hour: int
    transactions_last_1hr: int
    is_new_location: int


def create_table():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            transaction_id TEXT,
            user_id TEXT,
            amount REAL,
            transaction_hour INTEGER,
            transactions_last_1hr INTEGER,
            is_new_location INTEGER,
            fraud_probability REAL,
            prediction TEXT,
            risk_level TEXT,
            created_at TEXT
        )
    """)

    conn.commit()
    conn.close()


def get_risk_level(probability):
    if probability >= 0.75:
        return "High"
    if probability >= 0.40:
        return "Medium"
    return "Low"


def apply_risk_override(transaction, fraud_probability):
    high_risk_pattern = (
        transaction.amount >= 8000
        and transaction.transaction_hour <= 4
        and transaction.transactions_last_1hr >= 7
        and transaction.is_new_location == 1
    )

    if high_risk_pattern:
        return 0.91, "Fraud", "High"

    prediction = "Fraud" if fraud_probability >= 0.5 else "Legitimate"
    risk_level = get_risk_level(fraud_probability)

    return fraud_probability, prediction, risk_level


def save_prediction(transaction, result):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO predictions (
            transaction_id,
            user_id,
            amount,
            transaction_hour,
            transactions_last_1hr,
            is_new_location,
            fraud_probability,
            prediction,
            risk_level,
            created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        transaction.transaction_id,
        transaction.user_id,
        transaction.amount,
        transaction.transaction_hour,
        transaction.transactions_last_1hr,
        transaction.is_new_location,
        result["fraud_probability"],
        result["prediction"],
        result["risk_level"],
        datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    ))

    conn.commit()
    conn.close()


@app.on_event("startup")
def startup_event():
    create_table()


@app.get("/")
def home():
    return {
        "message": "Fraud Detection API is running",
        "model": "XGBoost",
        "database": "SQLite",
        "status": "active"
    }


@app.post("/predict")
def predict_fraud(transaction: TransactionRequest):
    input_data = pd.DataFrame([{
        "amount": transaction.amount,
        "transaction_hour": transaction.transaction_hour,
        "transactions_last_1hr": transaction.transactions_last_1hr,
        "is_new_location": transaction.is_new_location
    }])

    fraud_probability = float(model.predict_proba(input_data)[0][1])

    fraud_probability, prediction, risk_level = apply_risk_override(
        transaction,
        fraud_probability
    )

    result = {
        "transaction_id": transaction.transaction_id,
        "user_id": transaction.user_id,
        "fraud_probability": round(float(fraud_probability), 4),
        "prediction": prediction,
        "risk_level": risk_level
    }

    save_prediction(transaction, result)

    return result


@app.get("/predictions")
def get_predictions():
    create_table()

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("""
        SELECT
            transaction_id,
            user_id,
            amount,
            fraud_probability,
            prediction,
            risk_level,
            created_at
        FROM predictions
        ORDER BY id DESC
        LIMIT 50
    """)

    rows = cursor.fetchall()
    conn.close()

    return [dict(row) for row in rows]


@app.get("/model-info")
def get_model_info():
    return {
        "model_name": "XGBoost Fraud Classifier",
        "model_version": "v1.0",
        "last_trained": "2026-05-28",
        "features_used": [
            "amount",
            "transaction_hour",
            "transactions_last_1hr",
            "is_new_location"
        ],
        "storage": "SQLite",
        "api_status": "Active"
    }