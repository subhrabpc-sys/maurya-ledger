import React, { useState, useEffect } from "react";

// Ledger App
export default function App() {
  const [cadets, setCadets] = useState(() => {
    return JSON.parse(localStorage.getItem("cadets") || "[]");
  });
  const [transactions, setTransactions] = useState(() => {
    return JSON.parse(localStorage.getItem("transactions") || "[]");
  });

  const [newCadet, setNewCadet] = useState({ roll: "", name: "" });
  const [newTxn, setNewTxn] = useState({
    roll: "",
    date: "",
    type: "Deposit",
    amount: "",
    denomination: "",
    remarks: "",
  });

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("cadets", JSON.stringify(cadets));
  }, [cadets]);

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  // Add cadet
  const addCadet = () => {
    if (!newCadet.roll || !newCadet.name) return alert("Enter Roll & Name");
    if (cadets.find((c) => c.roll === newCadet.roll))
      return alert("Roll number already exists!");
    setCadets([...cadets, newCadet]);
    setNewCadet({ roll: "", name: "" });
  };

  // Add transaction
  const addTransaction = () => {
    if (!newTxn.roll || !newTxn.amount || !newTxn.date)
      return alert("Enter all details!");
    setTransactions([...transactions, { ...newTxn, id: Date.now() }]);
    setNewTxn({
      roll: "",
      date: "",
      type: "Deposit",
      amount: "",
      denomination: "",
      remarks: "",
    });
  };

  // Calculate balance
  const getBalance = (roll) => {
    return transactions
      .filter((t) => t.roll === roll)
      .reduce(
        (bal, t) =>
          bal + (t.type === "Deposit" ? Number(t.amount) : -Number(t.amount)),
        0
      );
  };

  const getCadetName = (roll) => {
    const cadet = cadets.find((c) => c.roll === roll);
    return cadet ? cadet.name : "Unknown";
  };

  // Export to CSV function
  const exportToCSV = (rows, filename) => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Balances
  const handleExportBalances = () => {
    const rows = [["Roll No", "Name", "Balance"]];
    cadets.forEach((c) =>
      rows.push([c.roll, c.name, getBalance(c.roll)])
    );
    exportToCSV(rows, "balances.csv");
  };

  // Export Transactions
  const handleExportTransactions = () => {
    const rows = [["Date", "Roll No", "Name", "Type", "Amount", "Remarks"]];
    transactions.forEach((t) =>
      rows.push([
        t.date,
        t.roll,
        getCadetName(t.roll),
        t.type,
        t.amount,
        t.remarks,
      ])
    );
    exportToCSV(rows, "transactions.csv");
  };

  // Reset Data
  const handleResetData = () => {
    if (window.confirm("⚠️ Are you sure you want to clear ALL data?")) {
      setCadets([]);
      setTransactions([]);
      localStorage.removeItem("cadets");
      localStorage.removeItem("transactions");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <h1 className="text-3xl font-bold text-center text-blue-700 mb-6">
        Maurya House Ledger 📒
      </h1>

      {/* Add Cadet */}
      <div className="bg-white rounded-2xl shadow p-4 mb-6">
        <h2 className="text-xl font-semibold mb-2 text-gray-700">Add Cadet</h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            placeholder="Roll No"
            value={newCadet.roll}
            onChange={(e) => setNewCadet({ ...newCadet, roll: e.target.value })}
            className="border p-2 rounded-lg flex-1"
          />
          <input
            placeholder="Name"
            value={newCadet.name}
            onChange={(e) => setNewCadet({ ...newCadet, name: e.target.value })}
            className="border p-2 rounded-lg flex-1"
          />
          <button
            onClick={addCadet}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg shadow"
          >
            ➕ Add
          </button>
        </div>
      </div>

      {/* Add Transaction */}
      <div className="bg-white rounded-2xl shadow p-4 mb-6">
        <h2 className="text-xl font-semibold mb-2 text-gray-700">
          Add Transaction
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <select
            value={newTxn.roll}
            onChange={(e) => setNewTxn({ ...newTxn, roll: e.target.value })}
            className="border p-2 rounded-lg"
          >
            <option value="">Select Cadet</option>
            {cadets.map((c) => (
              <option key={c.roll} value={c.roll}>
                {c.roll} - {c.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={newTxn.date}
            onChange={(e) => setNewTxn({ ...newTxn, date: e.target.value })}
            className="border p-2 rounded-lg"
          />
          <select
            value={newTxn.type}
            onChange={(e) => setNewTxn({ ...newTxn, type: e.target.value })}
            className="border p-2 rounded-lg"
          >
            <option>Deposit</option>
            <option>Withdrawal</option>
          </select>
          <input
            type="number"
            placeholder="Amount"
            value={newTxn.amount}
            onChange={(e) => setNewTxn({ ...newTxn, amount: e.target.value })}
            className="border p-2 rounded-lg"
          />
          <input
            placeholder="Denomination"
            value={newTxn.denomination}
            onChange={(e) =>
              setNewTxn({ ...newTxn, denomination: e.target.value })
            }
            className="border p-2 rounded-lg"
          />
          <input
            placeholder="Remarks"
            value={newTxn.remarks}
            onChange={(e) => setNewTxn({ ...newTxn, remarks: e.target.value })}
            className="border p-2 rounded-lg"
          />
        </div>
        <button
          onClick={addTransaction}
          className="mt-3 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg shadow"
        >
          💾 Save Transaction
        </button>
      </div>

      {/* Balances */}
      <div className="bg-white rounded-2xl shadow p-4 mb-6">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-semibold text-gray-700">Balances</h2>
          <div className="flex gap-2">
            <button
              onClick={handleExportBalances}
              className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded-lg shadow text-sm"
            >
              ⬇️ Export CSV
            </button>
            <button
              onClick={handleResetData}
              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg shadow text-sm"
            >
              🔄 Reset Data
            </button>
          </div>
        </div>
        <table className="w-full border text-sm">
          <thead>
            <tr className="bg-blue-100 text-gray-700">
              <th className="border p-2">Roll No</th>
              <th className="border p-2">Name</th>
              <th className="border p-2">Balance</th>
            </tr>
          </thead>
          <tbody>
            {cadets.map((c) => (
              <tr key={c.roll} className="text-center">
                <td className="border p-2">{c.roll}</td>
                <td className="border p-2">{c.name}</td>
                <td
                  className={`border p-2 font-semibold ${
                    getBalance(c.roll) >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  ₹ {getBalance(c.roll)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-2xl shadow p-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-semibold text-gray-700">
            Transaction History
          </h2>
          <button
            onClick={handleExportTransactions}
            className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded-lg shadow text-sm"
          >
            ⬇️ Export CSV
          </button>
        </div>
        <table className="w-full border text-sm">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="border p-2">Date</th>
              <th className="border p-2">Roll No</th>
              <th className="border p-2">Name</th>
              <th className="border p-2">Type</th>
              <th className="border p-2">Amount</th>
              <th className="border p-2">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id} className="text-center">
                <td className="border p-2">{t.date}</td>
                <td className="border p-2">{t.roll}</td>
                <td className="border p-2">{getCadetName(t.roll)}</td>
                <td className="border p-2">
                  <span
                    className={`px-2 py-1 rounded-full text-white text-xs ${
                      t.type === "Deposit" ? "bg-green-500" : "bg-red-500"
                    }`}
                  >
                    {t.type}
                  </span>
                </td>
                <td className="border p-2 font-semibold">₹ {t.amount}</td>
                <td className="border p-2">{t.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
