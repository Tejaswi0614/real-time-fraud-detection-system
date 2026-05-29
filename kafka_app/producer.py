import json
import time
import random
import pandas as pd

from kafka import KafkaProducer


producer = KafkaProducer(
    bootstrap_servers='localhost:9092',
    value_serializer=lambda value: json.dumps(value).encode('utf-8')
)

data = pd.read_csv("data/transactions.csv")

print("Kafka Producer Started Sending Transactions...\n")

while True:
    row = data.sample(1).iloc[0]

    transaction = {
        "transaction_id": row["transaction_id"],
        "user_id": row["user_id"],
        "amount": float(row["amount"]),
        "transaction_hour": int(row["transaction_hour"]),
        "transactions_last_1hr": int(row["transactions_last_1hr"]),
        "is_new_location": int(row["is_new_location"])
    }

    producer.send("fraud_transactions", value=transaction)

    print(f"Sent Transaction: {transaction}")

    time.sleep(random.randint(1, 3))