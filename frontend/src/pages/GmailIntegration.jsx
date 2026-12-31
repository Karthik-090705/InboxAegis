import { useEffect, useState } from "react";

import {
  Mail,
  ShieldCheck,
  ShieldAlert,
  ScanLine,
  RefreshCw,
  Unplug,
  Loader2,
  AlertCircle,
  Inbox
} from "lucide-react";

import {
  getGmailStatus,
  scanGmail,
  disconnectGmail,
  connectGmail
} from "../services/api";

export default function GmailIntegration() {

  const [status, setStatus] = useState(null);
  const [limit, setLimit] = useState(20);
  const [results, setResults] = useState(null);

  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const loadStatus = async () => {

    setLoading(true);
    setError("");

    try {
      const data = await getGmailStatus();
      setStatus(data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to retrieve Gmail connection status."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {

    loadStatus();

    const params = new URLSearchParams(
      window.location.search
    );

    if (params.get("error")) {
      setError("Gmail authorization failed. Please reconnect.");
    }

    window.history.replaceState(
      {},
      "",
      window.location.pathname
    );

  }, []);

  const handleScan = async () => {

    setScanning(true);
    setError("");
    setResults(null);

    try {
      const data = await scanGmail(limit);
      setResults(data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to scan Gmail messages."
      );
    } finally {
      setScanning(false);
    }
  };

  const handleDisconnect = async () => {

    if (!window.confirm("Disconnect your Gmail account?")) {
      return;
    }

    setDisconnecting(true);
    setError("");

    try {

      await disconnectGmail();

      setStatus({
        connected: false,
        email: null
      });

      setResults(null);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to disconnect Gmail."
      );
    } finally {
      setDisconnecting(false);
    }
  };

  const filteredResults = (results?.results || []).filter(
    (email) => {

      const query = search.toLowerCase();

      const matchesSearch =
        (email.subject || "").toLowerCase().includes(query) ||
        (email.sender || "").toLowerCase().includes(query);

      const matchesFilter =
        filter === "ALL" || email.prediction === filter;

      return matchesSearch && matchesFilter;
    }
  );

  return (

    <div className="space-y-6">

      {/* Page header */}

      <div>
        <h1 className="text-3xl font-bold">
          Gmail Integration
        </h1>

        <p className="text-slate-400 mt-2">
          Connect your Gmail account and detect suspicious
          emails using machine learning.
        </p>
      </div>

      {/* Error message */}

      {error && (
        <div className="flex items-center gap-3
          bg-red-500/10 border border-red-500/30
          text-red-400 p-4 rounded-xl">

          <AlertCircle size={20} />
          {error}

        </div>
      )}

      {/* Connection card */}

      <div className="bg-slate-900 border
        border-slate-800 rounded-xl p-6">

        {loading ? (

          <div className="flex items-center gap-3
            text-slate-400">

            <Loader2 className="animate-spin" />
            Checking Gmail connection...

          </div>

        ) : status?.connected ? (

          <div className="flex flex-wrap
            justify-between items-center gap-4">

            <div className="flex items-center gap-4">

              <div className="bg-emerald-500/10
                p-4 rounded-xl">

                <Mail
                  size={32}
                  className="text-emerald-400"
                />

              </div>

              <div>
                <h2 className="text-xl font-semibold">
                  Gmail Connected
                </h2>

                <p className="text-slate-400 break-all">
                  {status.email}
                </p>

                <p className="text-sm text-slate-500 mt-1">
                  {status.total_messages ?? "Unknown"}
                  {" "}total mailbox messages
                </p>
              </div>

            </div>

            <div className="flex flex-wrap gap-3">

              <button
                onClick={loadStatus}
                disabled={scanning || disconnecting}
                className="border border-slate-700
                  p-3 rounded-lg hover:bg-slate-800"
                aria-label="Refresh Gmail status"
              >
                <RefreshCw size={18} />
              </button>

              <button
                onClick={handleDisconnect}
                disabled={scanning || disconnecting}
                className="flex items-center gap-2
                  bg-red-500/10 text-red-400
                  px-4 py-3 rounded-lg
                  hover:bg-red-500/20"
              >
                <Unplug size={18} />
                Disconnect
              </button>

            </div>

          </div>

        ) : (

          <div className="text-center py-8">

            <Mail
              size={56}
              className="mx-auto text-emerald-400 mb-4"
            />

            <h2 className="text-2xl font-semibold">
              Connect your Gmail account
            </h2>

            <p className="text-slate-400 mt-2">
              Securely authorize InboxAegis to scan your emails.
            </p>

            <button
              onClick={connectGmail}
              className="mt-6 bg-emerald-600
                hover:bg-emerald-700 px-6 py-3
                rounded-lg font-medium"
            >
              Connect Gmail
            </button>

          </div>

        )}

        <div className="flex items-center gap-2
          text-sm text-slate-500 mt-5">

          <ShieldCheck size={16} />

          Read-only access. InboxAegis never deletes
          or modifies your emails.

        </div>

      </div>

      {/* Scan controls */}

      {status?.connected && (

        <div className="bg-slate-900 border
          border-slate-800 rounded-xl p-6">

          <h2 className="text-xl font-semibold mb-2">
            Scan Recent Emails
          </h2>

          <p className="text-slate-400 mb-5">
            Select how many inbox emails you want to analyze.
          </p>

          <div className="flex flex-wrap gap-4">

            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              disabled={scanning || disconnecting}
              className="bg-slate-800 border
                border-slate-700 rounded-lg px-4 py-3"
            >
              <option value={5}>5 Emails</option>
              <option value={10}>10 Emails</option>
              <option value={20}>20 Emails</option>
              <option value={30}>30 Emails</option>
              <option value={50}>50 Emails</option>
            </select>

            <button
              onClick={handleScan}
              disabled={scanning || disconnecting}
              className="flex items-center gap-2
                bg-emerald-600 hover:bg-emerald-700
                px-6 py-3 rounded-lg font-medium"
            >

              {scanning ? (
                <>
                  <Loader2
                    size={20}
                    className="animate-spin"
                  />
                  Scanning Emails...
                </>
              ) : (
                <>
                  <ScanLine size={20} />
                  Scan Emails
                </>
              )}

            </button>

          </div>

        </div>

      )}

      {/* Scan results */}

      {results && (

        <>

          <div className="grid grid-cols-1
            md:grid-cols-3 gap-4">

            <div className="bg-slate-900 border
              border-slate-800 rounded-xl p-5">

              <Inbox className="text-blue-400 mb-3" />

              <p className="text-slate-400">
                Total Scanned
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {results.total_emails}
              </h2>

            </div>

            <div className="bg-slate-900 border
              border-slate-800 rounded-xl p-5">

              <ShieldAlert className="text-red-400 mb-3" />

              <p className="text-slate-400">
                Spam Detected
              </p>

              <h2 className="text-3xl font-bold
                text-red-400 mt-2">
                {results.spam_count}
              </h2>

            </div>

            <div className="bg-slate-900 border
              border-slate-800 rounded-xl p-5">

              <ShieldCheck
                className="text-emerald-400 mb-3"
              />

              <p className="text-slate-400">
                Legitimate Emails
              </p>

              <h2 className="text-3xl font-bold
                text-emerald-400 mt-2">
                {results.ham_count}
              </h2>

            </div>

          </div>

          {/* Results table */}

          <div className="bg-slate-900 border
            border-slate-800 rounded-xl p-6">

            <h2 className="text-xl font-semibold mb-4">
              Email Detection Results
            </h2>

            <div className="flex flex-wrap gap-3 mb-5">

              <input
                type="text"
                placeholder="Search subject or sender..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-slate-800 border
                  border-slate-700 rounded-lg
                  px-4 py-3 flex-1 min-w-48"
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="bg-slate-800 border
                  border-slate-700 rounded-lg px-4 py-3"
              >
                <option value="ALL">All Emails</option>
                <option value="SPAM">Spam Only</option>
                <option value="HAM">Legitimate Only</option>
              </select>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full text-sm text-left">

                <thead className="bg-slate-800">

                  <tr>
                    <th className="p-4">Subject</th>
                    <th className="p-4">Sender</th>
                    <th className="p-4">Prediction</th>
                    <th className="p-4">Confidence</th>
                    <th className="p-4">Keywords</th>
                  </tr>

                </thead>

                <tbody>

                  {filteredResults.map((email) => (

                    <tr
                      key={email.id}
                      className="border-b border-slate-800
                        hover:bg-slate-800/40"
                    >

                      <td className="p-4 min-w-52">
                        {email.subject || "(No Subject)"}
                      </td>

                      <td className="p-4 text-slate-400
                        break-all min-w-40">
                        {email.sender}
                      </td>

                      <td className="p-4">

                        <span className={`px-3 py-1
                          rounded-full text-xs font-medium
                          ${
                            email.prediction === "SPAM"
                              ? "bg-red-500/10 text-red-400"
                              : "bg-emerald-500/10 text-emerald-400"
                          }`}
                        >
                          {email.prediction}
                        </span>

                      </td>

                      <td className="p-4">
                        {email.confidence == null
                          ? "N/A"
                          : `${email.confidence}%`}
                      </td>

                      <td className="p-4 text-slate-400">
                        {email.suspicious_keywords?.join(", ")
                          || "None"}
                      </td>

                    </tr>

                  ))}

                  {filteredResults.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-8 text-center
                          text-slate-400"
                      >
                        No matching emails found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

            <p className="text-sm text-slate-500 mt-4">
              Showing {filteredResults.length} of
              {" "}{results.total_emails} scanned emails.
              Skipped: {results.skipped_count ?? 0}.
            </p>

          </div>

          <p className="text-sm text-slate-500">
            Predictions are generated by a machine learning
            model and may contain false positives or false
            negatives. Verify suspicious messages manually.
          </p>

        </>

      )}

    </div>

  );
}