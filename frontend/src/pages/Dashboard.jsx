
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Target,
    ShieldCheck,
    Activity,
    Brain,
    ScanLine,
    Files,
} from "lucide-react";

import StatCard from "../components/StatCard";
import { getModelMetrics } from "../services/api";
import {
    Mail,
    ShieldAlert,
    Shield,
    Percent,
} from "lucide-react";

import { getStatistics } from "../services/api";

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts";

export default function Dashboard() {
    const [metrics, setMetrics] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        getModelMetrics()
            .then(setMetrics)
            .catch(() => setError("Unable to load model metrics."));
    }, []);

    const percent = (value) =>
        value == null ? "—" : `${(value * 100).toFixed(2)}%`;

    const [stats, setStats] = useState(null);

    useEffect(() => {
        getStatistics()
            .then(setStats)
            .catch(() => setError("Unable to load scan statistics."));
    }, []);

    const pieData = [
        {
            name: "Spam",
            value: stats?.spam_count || 0,
        },
        {
            name: "Ham",
            value: stats?.ham_count || 0,
        },
    ];

    return (
        <div className="p-6 space-y-6">

            <div>
                <h1 className="text-3xl font-bold">Dashboard</h1>

                <p className="text-slate-400 mt-2">
                    Monitor your InboxAegis AI-powered email security system.
                </p>
            </div>

            {error && <p className="text-red-400">{error}</p>}


            <h2 className="text-xl font-semibold">
                Email Detection Overview
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

                <StatCard
                    title="Total Emails Scanned"
                    value={stats?.total_emails ?? "—"}
                    icon={Mail}
                    color="text-blue-400"
                />

                <StatCard
                    title="Spam Detected"
                    value={stats?.spam_count ?? "—"}
                    icon={ShieldAlert}
                    color="text-red-400"
                />

                <StatCard
                    title="Legitimate Emails"
                    value={stats?.ham_count ?? "—"}
                    icon={Shield}
                />

                <StatCard
                    title="Spam Rate"
                    value={
                        stats
                            ? `${stats.spam_percentage}%`
                            : "—"
                    }
                    icon={Percent}
                    color="text-amber-400"
                />

            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                    <h2 className="text-xl font-semibold">
                        Spam Distribution
                    </h2>

                    {stats?.total_emails > 0 ? (

                        <ResponsiveContainer width="100%" height={280}>

                            <PieChart>

                                <Pie
                                    data={pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={65}
                                    outerRadius={100}
                                    label
                                >
                                    <Cell fill="#ef4444" />
                                    <Cell fill="#10b981" />
                                </Pie>

                                <Tooltip />

                            </PieChart>

                        </ResponsiveContainer>

                    ) : (

                        <p className="text-slate-400 py-20 text-center">
                            Scan emails to view distribution.
                        </p>

                    )}

                    <div className="flex justify-center gap-6">

                        <span className="text-red-400">Spam</span>

                        <span className="text-emerald-400">Ham</span>

                    </div>

                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                    <h2 className="text-xl font-semibold mb-5">
                        Daily Detection Trends
                    </h2>

                    <ResponsiveContainer width="100%" height={280}>

                        <LineChart data={stats?.daily_trends || []}>

                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#334155"
                            />

                            <XAxis
                                dataKey="date"
                                stroke="#94a3b8"
                            />

                            <YAxis
                                allowDecimals={false}
                                stroke="#94a3b8"
                            />

                            <Tooltip />

                            <Line
                                type="monotone"
                                dataKey="count"
                                name="Emails Scanned"
                                stroke="#10b981"
                                strokeWidth={3}
                            />

                        </LineChart>

                    </ResponsiveContainer>

                </div>

            </div>

            <h2 className="text-xl font-semibold">
                Machine Learning Performance
            </h2>


            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

                <StatCard
                    title="Model Accuracy"
                    value={percent(metrics?.accuracy)}
                    icon={Target}
                />

                <StatCard
                    title="Precision"
                    value={percent(metrics?.precision)}
                    icon={ShieldCheck}
                    color="text-blue-400"
                />

                <StatCard
                    title="Recall"
                    value={percent(metrics?.recall)}
                    icon={Activity}
                    color="text-purple-400"
                />

                <StatCard
                    title="F1 Score"
                    value={percent(metrics?.f1_score)}
                    icon={Brain}
                    color="text-amber-400"
                />

            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                <p className="text-sm text-slate-400">
                    Active Machine Learning Model
                </p>

                <h2 className="text-2xl font-bold text-emerald-400 mt-3">
                    {metrics?.model || "—"}
                </h2>

                <p className="text-slate-400 mt-3">
                    Trained on the Enron email spam dataset using
                    NLP preprocessing and TF-IDF feature extraction.
                </p>

            </div>

            <h2 className="text-xl font-semibold">
                Quick Actions
            </h2>

            <div className="grid md:grid-cols-2 gap-5">

                <Link
                    to="/scanner"
                    className="bg-slate-900 border border-slate-800 hover:border-emerald-500 rounded-2xl p-6"
                >
                    <ScanLine size={35} className="text-emerald-400" />

                    <h3 className="text-xl font-semibold mt-4">
                        Scan an Email
                    </h3>

                    <p className="text-slate-400 mt-2">
                        Analyze individual emails for potential spam.
                    </p>
                </Link>

                <Link
                    to="/bulk"
                    className="bg-slate-900 border border-slate-800 hover:border-blue-500 rounded-2xl p-6"
                >
                    <Files size={35} className="text-blue-400" />

                    <h3 className="text-xl font-semibold mt-4">
                        Bulk Email Scanner
                    </h3>

                    <p className="text-slate-400 mt-2">
                        Upload a CSV file to analyze multiple emails.
                    </p>
                </Link>

            </div>

        </div>
    );
}
