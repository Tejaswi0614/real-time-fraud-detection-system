# Real-Time Fraud Detection System

## Overview

Real-Time Fraud Detection System built using **Kafka, FastAPI, XGBoost, React, and SQLite** for monitoring financial transactions and identifying suspicious activity through machine learning and rule-based fraud detection.

The platform streams transaction events, predicts fraud probability in real time, stores prediction history in SQLite, and visualizes fraud analytics through an interactive dashboard.

---

# Tech Stack

## Backend

* Python
* FastAPI
* XGBoost
* SQLite
* Pandas
* Joblib

## Frontend

* React.js
* Chart.js
* Axios
* Lucide React Icons

## Streaming

* Apache Kafka

---

# Features

* Real-time fraud prediction
* Kafka transaction streaming
* XGBoost fraud classification
* Rule-based risk detection
* SQLite prediction storage
* Fraud analytics dashboard
* Search and filter transactions
* Live dashboard auto-refresh
* Model monitoring section

---

# Project Architecture

Producer → Kafka → FastAPI → XGBoost Model → SQLite → React Dashboard

---

# Folder Structure

```bash
fraud-detection-system/
│
├── api/
├── data/
├── frontend/
├── kafka_app/
├── ml/
├── output/
├── spark/
├── requirements.txt
└── README.md
```

---

# API Endpoints

## Health Check

```http
GET /
```

## Predict Fraud

```http
POST /predict
```

---

# Install Dependencies

## Backend

```bash
pip install -r requirements.txt
```

## Frontend

```bash
cd frontend
npm install
npm install axios
npm install chart.js react-chartjs-2
npm install lucide-react
```

---

# Run Project

## Start Backend

```bash
py -m uvicorn api.app:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Swagger API:

```text
http://127.0.0.1:8000/docs
```

---

## Start Frontend

```bash
cd frontend
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

# Start Kafka Server

Open a new terminal and run:

```bash
cd C:\kafka_2.13-4.3.0
.\bin\windows\kafka-server-start.bat .\config\server.properties
```

---

# Start Kafka Producer

Open another terminal and run:

```bash
cd C:\Users\Admin\Desktop\fraud-detection-system
py kafka_app/producer.py
```

Producer sends live transaction events into Kafka topic.

---

# Start Kafka Consumer / Stream Processor

Open another terminal and run:

```bash
cd C:\Users\Admin\Desktop\fraud-detection-system
py spark/stream_processor.py
```

Consumer receives transactions from Kafka and processes fraud predictions in real time.

---

# Dashboard Pages

## Dashboard

* Real-time transaction analyzer
* Fraud prediction results
* Fraud statistics cards

## Transactions

* Search transaction history
* Filter by risk level
* SQLite prediction records

## Risk Analytics

* Fraud vs Legitimate charts
* Risk distribution charts

## Model Monitor

* Model version
* Features used
* API status
* Storage information

---

# Database

Predictions are stored inside:

```text
output/fraud_predictions.db
```

---

# Sample High-Risk Test Case

```text
Transaction ID: TXN9999
User ID: U999
Amount: 25000
Transaction Hour: 1
Transactions Last 1 Hour: 15
Location: New Location
```

Expected Result:

```text
Prediction: Fraud
Risk Level: High
```

---

# Future Improvements

* Docker Deployment
* Kubernetes Deployment
* PostgreSQL Integration
* JWT Authentication
* AWS Deployment
* Live Kafka Monitoring

---

# Business Use Cases

* Banking Fraud Detection
* Credit Card Monitoring
* AML Monitoring
* FinTech Risk Analytics

---

# Author

Developed as an end-to-end machine learning and streaming analytics project demonstrating:

* Real-time fraud detection
* ML inference APIs
* Kafka streaming
* Dashboard analytics
* Persistent transaction monitoring
