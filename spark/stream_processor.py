import json
import joblib
import pandas as pd

from kafka import KafkaConsumer


model = joblib.load("ml/fraud_model.pkl")

consumer = KafkaConsumer(
    "fraud_transactions",
    bootstrap_servers="localhost:9092",
    auto_offset_reset="earliest",
    value_deserializer=lambda x: json.loads(x.decode("utf-8"))
)

print("Fraud Detection Stream Started...\n")

for message in consumer:
    transaction = message.value

    input_data = pd.DataFrame([{
        "amount": transaction["amount"],
        "transaction_hour": transaction["transaction_hour"],
        "transactions_last_1hr": transaction["transactions_last_1hr"],
        "is_new_location": transaction["is_new_location"]
    }])

    fraud_probability = model.predict_proba(input_data)[0][1]

    prediction = (
        "Fraud"
        if fraud_probability >= 0.5
        else "Legitimate"
    )

    result = {
        "transaction_id": transaction["transaction_id"],
        "user_id": transaction["user_id"],
        "fraud_probability": round(float(fraud_probability), 4),
        "prediction": prediction
    }

    print(result)

    result_df = pd.DataFrame([result])

    result_df.to_csv(
        "output/predictions.csv",
        mode="a",
        header=False,
        index=False
    )