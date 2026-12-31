
import { useState } from "react";
import { UploadCloud, LoaderCircle } from "lucide-react";

import { predictBulk } from "../services/api";

export default function BulkScanner() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a CSV file.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await predictBulk(file);
      setResult(data);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to process the CSV file."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-3xl font-bold">
        Bulk Email Scanner
      </h1>

      <p className="text-slate-400">
        Analyze multiple emails using a CSV file.
      </p>

      <div className="bg-slate-900 border-2 border-dashed border-slate-700 rounded-2xl p-10 text-center">

        <UploadCloud
          size={55}
          className="mx-auto text-emerald-400"
        />

        <h2 className="text-xl font-semibold mt-4">
          Upload Email Dataset
        </h2>

        <p className="text-slate-400 mt-2">
          CSV files only. Maximum 5 MB and 1000 emails.
        </p>

        <input
          type="file"
          accept=".csv"
          disabled={loading}
          onChange={(e) => {
            setFile(e.target.files[0] || null);
            setResult(null);
            setError("");
          }}
          className="block mx-auto mt-6 max-w-full text-sm"
        />

        {file && (
          <p className="text-emerald-400 mt-4">
            Selected: {file.name}
          </p>
        )}

        <button
          onClick={handleUpload}
          disabled={loading || !file}
          className="bg-emerald-500 text-slate-950 px-8 py-3 rounded-lg font-semibold mt-6"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <LoaderCircle className="animate-spin" />
              Processing...
            </span>
          ) : (
            "Analyze Emails"
          )}
        </button>

        {error && (
          <p className="text-red-400 mt-4">{error}</p>
        )}

      </div>

      {result && (
        <>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

            {[
              ["Total Emails", result.total_emails, "text-white"],
              ["Spam Emails", result.spam_count, "text-red-400"],
              ["Ham Emails", result.ham_count, "text-emerald-400"],
              ["Skipped", result.skipped_count, "text-amber-400"],
            ].map(([label, value, color]) => (

              <div
                key={label}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5"
              >
                <p className="text-slate-400">{label}</p>

                <h2 className={`text-3xl font-bold mt-3 ${color}`}>
                  {value}
                </h2>
              </div>

            ))}

          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-800">

                <tr>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Message</th>
                  <th className="p-4">Prediction</th>
                  <th className="p-4">Confidence</th>
                </tr>

              </thead>

              <tbody>

                {result.results.map((email, index) => (

                  <tr
                    key={index}
                    className="border-t border-slate-800"
                  >

                    <td className="p-4">{email.subject}</td>

                    <td className="p-4 max-w-xs truncate">
                      {email.message}
                    </td>

                    <td className="p-4">

                      <span
                        className={`px-3 py-1 rounded-full ${
                          email.is_spam
                            ? "bg-red-500/10 text-red-400"
                            : "bg-emerald-500/10 text-emerald-400"
                        }`}
                      >
                        {email.prediction}
                      </span>

                    </td>

                    <td className="p-4">
                      {email.confidence != null
                        ? `${email.confidence}%`
                        : "N/A"}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </>
      )}

    </div>
  );
}
