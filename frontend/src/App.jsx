import { useEffect, useState } from "react";
import axios from "axios";
import {
  ShieldAlert,
  Activity,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  Database,
  Cpu,
  Search,
} from "lucide-react";
import { Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";
import "./App.css";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [formData, setFormData] = useState({
    transaction_id: "",
    user_id: "",
    amount: "",
    transaction_hour: "",
    transactions_last_1hr: "",
    is_new_location: 0,
  });

  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [modelInfo, setModelInfo] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");

  const apiUrl = "http://127.0.0.1:8000";

  useEffect(() => {
    loadPredictions();
    loadModelInfo();

    const timer = setInterval(() => {
      loadPredictions();
      loadModelInfo();
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const loadPredictions = async () => {
    try {
      const response = await axios.get(`${apiUrl}/predictions`);
      setHistory(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const loadModelInfo = async () => {
    try {
      const response = await axios.get(`${apiUrl}/model-info`);
      setModelInfo(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const predictFraud = async () => {
    try {
      const response = await axios.post(`${apiUrl}/predict`, {
        ...formData,
        amount: Number(formData.amount),
        transaction_hour: Number(formData.transaction_hour),
        transactions_last_1hr: Number(formData.transactions_last_1hr),
        is_new_location: Number(formData.is_new_location),
      });

      setResult(response.data);
      loadPredictions();
    } catch (error) {
      alert("API connection failed");
      console.log(error);
    }
  };

  const total = history.length;
  const fraud = history.filter((item) => item.prediction === "Fraud").length;
  const legitimate = history.filter((item) => item.prediction === "Legitimate").length;
  const highRisk = history.filter((item) => item.risk_level === "High").length;
  const mediumRisk = history.filter((item) => item.risk_level === "Medium").length;
  const lowRisk = history.filter((item) => item.risk_level === "Low").length;

  const filteredHistory = history.filter((item) => {
    const searchMatch =
      item.transaction_id?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.user_id?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.prediction?.toLowerCase().includes(searchText.toLowerCase());

    const riskMatch = riskFilter === "All" || item.risk_level === riskFilter;

    return searchMatch && riskMatch;
  });

  const doughnutData = {
    labels: ["Fraud", "Legitimate"],
    datasets: [
      {
        data: [fraud, legitimate],
        backgroundColor: ["#ef4444", "#22c55e"],
        borderWidth: 0,
      },
    ],
  };

  const barData = {
    labels: ["Low", "Medium", "High"],
    datasets: [
      {
        label: "Risk Count",
        data: [lowRisk, mediumRisk, highRisk],
        backgroundColor: ["#38bdf8", "#f59e0b", "#ef4444"],
        borderRadius: 10,
      },
    ],
  };

  const menuItems = ["Dashboard", "Transactions", "Risk Analytics", "Model Monitor"];

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <ShieldAlert size={28} />
          <div>
            <h2>FraudAI</h2>
            <p>Risk Intelligence</p>
          </div>
        </div>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={activePage === item ? "nav-active" : ""}
              onClick={() => setActivePage(item)}
            >
              {item}
            </button>
          ))}
        </nav>
      </aside>

      <main className="content">
        <section className="hero">
          <div>
            <p className="badge">Real-Time ML Monitoring</p>
            <h1>Real Time Fraud Detection System</h1>
            <p>Streaming fraud analytics using Kafka, FastAPI, XGBoost, React, and SQLite.</p>
          </div>

          <div className="system-status">
            <span></span>
            System Active
          </div>
        </section>

        {activePage === "Dashboard" && (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <Activity />
                <p>Total Transactions</p>
                <h2>{total}</h2>
              </div>

              <div className="stat-card red">
                <ShieldAlert />
                <p>Fraud Alerts</p>
                <h2>{fraud}</h2>
              </div>

              <div className="stat-card yellow">
                <AlertTriangle />
                <p>Medium Risk</p>
                <h2>{mediumRisk}</h2>
              </div>

              <div className="stat-card green">
                <CheckCircle />
                <p>Legitimate</p>
                <h2>{legitimate}</h2>
              </div>
            </section>

            <section className="main-grid">
              <div className="panel analyzer">
                <h2>Transaction Analyzer</h2>
                <p className="panel-subtitle">
                  Submit transaction details for real-time fraud scoring.
                </p>

                <input name="transaction_id" placeholder="Transaction ID" onChange={handleChange} />
                <input name="user_id" placeholder="User ID" onChange={handleChange} />
                <input name="amount" type="number" placeholder="Transaction Amount" onChange={handleChange} />
                <input name="transaction_hour" type="number" placeholder="Transaction Hour" onChange={handleChange} />
                <input name="transactions_last_1hr" type="number" placeholder="Transactions Last 1 Hour" onChange={handleChange} />

                <select name="is_new_location" onChange={handleChange}>
                  <option value="0">Known Location</option>
                  <option value="1">New Location</option>
                </select>

                <button className="primary-btn" onClick={predictFraud}>
                  Run Fraud Prediction
                </button>
              </div>

              <div className="panel result-panel">
                <h2>Latest Decision</h2>
                <p className="panel-subtitle">
                  Model response from FastAPI inference layer.
                </p>

                {result ? (
                  <div className={`decision ${result.risk_level?.toLowerCase()}`}>
                    <h3>{result.prediction}</h3>
                    <p><b>Transaction:</b> {result.transaction_id}</p>
                    <p><b>User:</b> {result.user_id}</p>
                    <p><b>Probability:</b> {result.fraud_probability}</p>
                    <p><b>Risk Level:</b> {result.risk_level}</p>
                  </div>
                ) : (
                  <div className="empty-box">No transaction analyzed yet.</div>
                )}
              </div>
            </section>
          </>
        )}

        {activePage === "Transactions" && (
          <section className="panel table-panel">
            <div className="table-header">
              <div>
                <h2>Recent Transaction History</h2>
                <p className="panel-subtitle">
                  Search and filter recent model predictions from SQLite storage.
                </p>
              </div>

              <div className="filters">
                <div className="search-box">
                  <Search size={18} />
                  <input
                    placeholder="Search transaction, user, prediction"
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                  />
                </div>

                <select
                  value={riskFilter}
                  onChange={(event) => setRiskFilter(event.target.value)}
                >
                  <option value="All">All Risk</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>User ID</th>
                  <th>Amount</th>
                  <th>Probability</th>
                  <th>Prediction</th>
                  <th>Risk</th>
                  <th>Created At</th>
                </tr>
              </thead>

              <tbody>
                {filteredHistory.map((item, index) => (
                  <tr key={index}>
                    <td>{item.transaction_id}</td>
                    <td>{item.user_id}</td>
                    <td>{item.amount}</td>
                    <td>{item.fraud_probability}</td>
                    <td>{item.prediction}</td>
                    <td>{item.risk_level}</td>
                    <td>{item.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {activePage === "Risk Analytics" && (
          <section className="chart-grid">
            <div className="panel chart-card">
              <h2>Fraud vs Legitimate</h2>
              <Doughnut data={doughnutData} />
            </div>

            <div className="panel chart-card">
              <h2>Risk Distribution</h2>
              <Bar data={barData} />
            </div>
          </section>
        )}

        {activePage === "Model Monitor" && (
          <section className="monitor-grid">
            <div className="panel monitor-card">
              <Cpu />
              <h2>{modelInfo?.model_name || "XGBoost Fraud Classifier"}</h2>
              <p>Model Version: {modelInfo?.model_version || "v1.0"}</p>
              <p>Last Trained: {modelInfo?.last_trained || "N/A"}</p>
            </div>

            <div className="panel monitor-card">
              <Database />
              <h2>Prediction Storage</h2>
              <p>{modelInfo?.storage || "SQLite"}</p>
              <p>Latest Records Loaded: {history.length}</p>
            </div>

            <div className="panel monitor-card">
              <Activity />
              <h2>API Status</h2>
              <p>{modelInfo?.api_status || "Active"}</p>
              <p>Auto Refresh: Every 5 seconds</p>
            </div>

            <div className="panel monitor-card features-card">
              <BarChart3 />
              <h2>Features Used</h2>

              <div className="feature-list">
                {(modelInfo?.features_used || []).map((feature) => (
                  <span key={feature}>{feature}</span>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;