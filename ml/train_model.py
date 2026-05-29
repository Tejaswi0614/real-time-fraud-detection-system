import os
import joblib
import pandas as pd

from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "data", "transactions.csv")
MODEL_PATH = os.path.join(BASE_DIR, "ml", "fraud_model.pkl")


def load_data():
    data = pd.read_csv(DATA_PATH)
    return data


def apply_fraud_rules(data):
    data.loc[
        (
            (data["amount"] > 8000)
            & (data["transaction_hour"] <= 4)
            & (data["transactions_last_1hr"] >= 7)
            & (data["is_new_location"] == 1)
        ),
        "is_fraud"
    ] = 1

    data.loc[
        (
            (data["amount"] < 500)
            & (data["transaction_hour"].between(8, 20))
            & (data["transactions_last_1hr"] <= 3)
            & (data["is_new_location"] == 0)
        ),
        "is_fraud"
    ] = 0

    return data


def prepare_features(data):
    feature_columns = [
        "amount",
        "transaction_hour",
        "transactions_last_1hr",
        "is_new_location",
    ]

    x = data[feature_columns]
    y = data["is_fraud"]

    return x, y


def train_model():
    data = load_data()
    data = apply_fraud_rules(data)

    x, y = prepare_features(data)

    x_train, x_test, y_train, y_test = train_test_split(
        x,
        y,
        test_size=0.25,
        random_state=42,
        stratify=y
    )

    model = XGBClassifier(
        n_estimators=150,
        max_depth=3,
        learning_rate=0.08,
        eval_metric="logloss",
        random_state=42
    )

    model.fit(x_train, y_train)

    predictions = model.predict(x_test)

    print("Model Training Completed")
    print("------------------------")
    print(f"Accuracy  : {accuracy_score(y_test, predictions):.4f}")
    print(f"Precision : {precision_score(y_test, predictions, zero_division=0):.4f}")
    print(f"Recall    : {recall_score(y_test, predictions, zero_division=0):.4f}")
    print(f"F1 Score  : {f1_score(y_test, predictions, zero_division=0):.4f}")

    joblib.dump(model, MODEL_PATH)

    print("------------------------")
    print(f"Model saved successfully at: {MODEL_PATH}")


if __name__ == "__main__":
    train_model()