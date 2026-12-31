
import { useEffect, useState } from "react";

import {
  Trash2,
  Search,
  RefreshCw,
} from "lucide-react";

import {
  getHistory,
  deleteHistory,
  clearHistory,
  submitFeedback,
} from "../services/api";

export default function History() {

  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getHistory();
      setRecords(data);
    } catch {
      setError("Unable to load detection history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const removeRecord = async (id) => {
    if (!window.confirm("Delete this record?")) return;

    try {
      await deleteHistory(id);
      await loadHistory();
    } catch {
      setError("Unable to delete record.");
    }
  };

  const removeAll = async () => {
    if (!window.confirm("Delete all detection history?")) return;

    try {
      await clearHistory();
      await loadHistory();
    } catch {
      setError("Unable to clear history.");
    }
  };

  const handleFeedback = async (id, value) => {
    if (!value) return;

    try {
      await submitFeedback(id, value);
      await loadHistory();
    } catch {
      setError("Unable to save feedback.");
    }
  };

  const filteredRecords = records.filter((record) => {
    const matchesSearch = (record.subject || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "ALL" ||
      record.prediction === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-6 space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          Detection History
        </h1>

        <p className="text-slate-400 mt-2">
          View and manage your recent email scans.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">

        <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-lg px-3">

          <Search size={18} className="text-slate-400" />

          <input
            placeholder="Search email subjects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none py-3"
          />

        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-lg px-4"
        >
          <option value="ALL">All Emails</option>
          <option value="SPAM">Spam</option>
          <option value="HAM">Ham</option>
        </select>

        <button
          onClick={loadHistory}
          className="border border-slate-700 rounded-lg px-4"
        >
          <RefreshCw size={18} />
        </button>

        <button
          onClick={removeAll}
          disabled={!records.length}
          className="flex items-center gap-2 bg-red-500/10 text-red-400 rounded-lg px-4 py-3"
        >
          <Trash2 size={18} />
          Clear History
        </button>

      </div>

      {error && <p className="text-red-400">{error}</p>}

      {loading ? (

        <p className="text-slate-400">Loading history...</p>

      ) : (

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-800">

              <tr>
                <th className="p-4">Subject</th>
                <th className="p-4">Prediction</th>
                <th className="p-4">Confidence</th>
                <th className="p-4">Source</th>
                <th className="p-4">Date</th>
                <th className="p-4">Feedback</th>
                <th className="p-4">Action</th>
              </tr>

            </thead>

            <tbody>

              {filteredRecords.map((record) => (

                <tr
                  key={record.id}
                  className="border-t border-slate-800"
                >

                  <td className="p-4">
                    {record.subject || "(No subject)"}
                  </td>

                  <td className="p-4">

                    <span
                      className={`px-3 py-1 rounded-full ${
                        record.prediction === "SPAM"
                          ? "bg-red-500/10 text-red-400"
                          : "bg-emerald-500/10 text-emerald-400"
                      }`}
                    >
                      {record.prediction}
                    </span>

                  </td>

                  <td className="p-4">
                    {record.confidence != null
                      ? `${record.confidence}%`
                      : "N/A"}
                  </td>

                  <td className="p-4 capitalize">
                    {record.source}
                  </td>

                  <td className="p-4">
                    {new Date(record.created_at).toLocaleString()}
                  </td>

                  <td className="p-4">

                    <select
                      value={record.feedback || ""}
                      onChange={(e) =>
                        handleFeedback(
                          record.id,
                          e.target.value
                        )
                      }
                      className="bg-slate-800 rounded p-2"
                    >
                      <option value="">Select</option>
                      <option value="SPAM">Actual Spam</option>
                      <option value="HAM">Actual Ham</option>
                    </select>

                  </td>

                  <td className="p-4">

                    <button
                      onClick={() => removeRecord(record.id)}
                      className="text-red-400"
                    >
                      <Trash2 size={18} />
                    </button>

                  </td>

                </tr>

              ))}

              {!filteredRecords.length && (

                <tr>
                  <td
                    colSpan={7}
                    className="p-10 text-center text-slate-400"
                  >
                    No detection records found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      )}

    </div>
  );
}
