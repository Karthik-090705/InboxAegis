
import { useState } from "react";
import {
    ShieldCheck,
    ShieldAlert,
    ScanLine,
    LoaderCircle,
    RotateCcw,
} from "lucide-react";

import { predictEmail } from "../services/api";

export default function EmailScanner() {
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleScan = async () => {
        if (!subject.trim() && !message.trim()) {
            setError("Please enter email content.");
            return;
        }

        setLoading(true);
        setError("");
        setResult(null);

        try {
            const data = await predictEmail(subject, message);
            setResult(data);
        } catch (err) {
            const detail = err.response?.data?.detail;

            setError(
                typeof detail === "string"
                    ? detail
                    : "Unable to analyze email. Check the backend."
            );
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setSubject("");
        setMessage("");
        setResult(null);
        setError("");
    };

    return (
        <div className="max-w-6xl mx-auto p-6">

            <h1 className="text-3xl font-bold mb-2">
                Email Scanner
            </h1>

            <p className="text-slate-400 mb-8">
                Analyze email content using machine learning.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6">

                    <h2 className="text-xl font-semibold mb-6">
                        Email Content
                    </h2>

                    <label className="block mb-2 text-sm">
                        Email Subject
                    </label>

                    <input
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Enter email subject"
                        maxLength={1000}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 mb-5 outline-none focus:border-emerald-500"
                    />

                    <label className="block mb-2 text-sm">
                        Email Message
                    </label>

                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Paste the email content here..."
                        rows={10}
                        maxLength={100000}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 outline-none focus:border-emerald-500"
                    />

                    {error && (
                        <p className="text-red-400 mt-3">
                            {error}
                        </p>
                    )}

                    <div className="flex gap-3 mt-5">

                        <button
                            onClick={handleScan}
                            disabled={loading}
                            className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold rounded-lg p-3"
                        >
                            {loading ? (
                                <LoaderCircle className="animate-spin" />
                            ) : (
                                <ScanLine size={20} />
                            )}

                            {loading ? "Analyzing..." : "Scan Email"}
                        </button>

                        <button
                            onClick={resetForm}
                            disabled={loading}
                            className="border border-slate-700 rounded-lg px-4"
                        >
                            <RotateCcw size={20} />
                        </button>

                    </div>

                </div>

                <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6">

                    <h2 className="text-xl font-semibold mb-6">
                        Analysis Result
                    </h2>

                    {!result ? (

                        <div className="flex flex-col items-center justify-center min-h-80 text-slate-500">

                            <ShieldCheck size={70} />

                            <p className="mt-4">
                                Scan an email to view its results.
                            </p>

                        </div>

                    ) : (

                        <div>

                            <div
                                className={`rounded-xl p-6 text-center ${result.is_spam
                                        ? "bg-red-500/10 text-red-400"
                                        : "bg-emerald-500/10 text-emerald-400"
                                    }`}
                            >

                                {result.is_spam ? (
                                    <ShieldAlert size={60} className="mx-auto" />
                                ) : (
                                    <ShieldCheck size={60} className="mx-auto" />
                                )}

                                <h3 className="text-2xl font-bold mt-4">
                                    {result.is_spam
                                        ? "Spam Detected"
                                        : "Likely Legitimate Email"}
                                </h3>

                                <p className="mt-2">
                                    Classification: {result.prediction}
                                </p>

                            </div>

                            <div className="mt-6">

                                <p className="text-slate-400 text-sm">
                                    Prediction Confidence
                                </p>

                                <p className="text-2xl font-bold mt-1">
                                    {result.confidence != null
                                        ? `${result.confidence}%`
                                        : "Not available"}
                                </p>

                                {result.confidence != null && (
                                    <div className="w-full h-2 bg-slate-700 rounded-full mt-3">

                                        <div
                                            className="h-2 bg-emerald-500 rounded-full"
                                            style={{
                                                width: `${result.confidence}%`,
                                            }}
                                        />

                                    </div>
                                )}

                            </div>

                            <div className="mt-6">

                                <p className="text-slate-400 text-sm mb-3">
                                    Suspicious Keywords
                                </p>

                                <div className="flex flex-wrap gap-2">

                                    {result.suspicious_keywords.length ? (
                                        result.suspicious_keywords.map((word) => (
                                            <span
                                                key={word}
                                                className="bg-amber-500/10 text-amber-400 px-3 py-1 rounded-full text-sm"
                                            >
                                                {word}
                                            </span>
                                        ))
                                    ) : (
                                        <p>No matching keywords found.</p>
                                    )}

                                </div>

                            </div>

                            <div className="mt-6">

                                <p className="text-slate-400 text-sm mb-2">
                                    Extracted URLs
                                </p>

                                {result.urls.length ? (
                                    result.urls.map((url, index) => (
                                        <p
                                            key={index}
                                            className="text-sm break-all text-amber-400 mb-2"
                                        >
                                            {url}
                                        </p>
                                    ))
                                ) : (
                                    <p>No URLs found.</p>
                                )}

                            </div>

                            <div className="mt-6 border-t border-slate-700 pt-4">

                                <p className="text-sm text-slate-400">
                                    ML Model: {result.model_name}
                                </p>

                                <p className="text-xs text-slate-500 mt-2">
                                    Predictions are not guarantees of email safety.
                                </p>

                            </div>

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
}
