import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Target,
    ShieldCheck,
    Activity,
    Brain,
    ScanLine,
    Files,
    Mail,
    ShieldAlert,
    Shield,
    Percent,
    Info,
} from "lucide-react";

import StatCard from "../components/StatCard";

import {
    getModelMetrics,
    getStatistics,
} from "../services/api";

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


// Detect production demo mode
const isDemoMode =
    import.meta.env.VITE_DEMO_MODE === "true";


export default function Dashboard() {

    const [metrics, setMetrics] = useState(null);
    const [stats, setStats] = useState(null);

    const [metricsError, setMetricsError] = useState("");
    const [statsError, setStatsError] = useState("");


    // Load machine learning metrics in both modes
    useEffect(() => {

        getModelMetrics()
            .then(setMetrics)
            .catch(() =>
                setMetricsError(
                    "Unable to load model metrics."
                )
            );

    }, []);


    // Load scan statistics only in local mode
    useEffect(() => {

        if (isDemoMode) {
            return;
        }

        getStatistics()
            .then(setStats)
            .catch(() =>
                setStatsError(
                    "Unable to load scan statistics."
                )
            );

    }, []);


    const percent = (value) =>
        value == null
            ? "—"
            : `${(value * 100).toFixed(2)}%`;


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

            {/* Dashboard Header */}

            <div>

                <h1 className="text-3xl font-bold">
                    Dashboard
                </h1>

                <p className="text-slate-400 mt-2">
                    Monitor your InboxAegis AI-powered
                    email security system.
                </p>

            </div>


            {/* Model Metrics Error */}

            {metricsError && (
                <p className="text-red-400">
                    {metricsError}
                </p>
            )}


            {/* Public Demo Notice */}

            {isDemoMode && (

                <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6">

                    <div className="flex items-start gap-4">

                        <div className="bg-emerald-500/10 p-3 rounded-xl">

                            <ShieldCheck
                                size={28}
                                className="text-emerald-400"
                            />

                        </div>

                        <div>

                            <h2 className="text-xl font-semibold text-emerald-400">
                                Public Demo Mode
                            </h2>

                            <p className="text-slate-400 mt-2">
                                Explore InboxAegis using the
                                AI-powered email scanner,
                                bulk scanner and machine
                                learning performance dashboard.
                            </p>

                            <div className="flex items-start gap-2 mt-4 text-sm text-slate-400">

                                <Info
                                    size={18}
                                    className="text-blue-400 shrink-0"
                                />

                                <p>
                                    Scan history, detection
                                    statistics and Gmail
                                    integration are available
                                    in the local version.
                                    Email scan history is not
                                    saved by the public demo.
                                </p>

                            </div>

                        </div>

                    </div>

                </div>

            )}


            {/* Local Scan Statistics */}

            {!isDemoMode && (

                <>

                    {statsError && (

                        <p className="text-red-400">
                            {statsError}
                        </p>

                    )}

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


                        {/* Spam Distribution */}

                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                            <h2 className="text-xl font-semibold">
                                Spam Distribution
                            </h2>

                            {stats?.total_emails > 0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height={280}
                                >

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

                                    {statsError
                                        ? "Scan statistics are unavailable."
                                        : !stats
                                            ? "Loading scan statistics..."
                                            : "Scan emails to view distribution."}

                                </p>

                            )}

                            <div className="flex justify-center gap-6">

                                <span className="text-red-400">
                                    Spam
                                </span>

                                <span className="text-emerald-400">
                                    Ham
                                </span>

                            </div>

                        </div>


                        {/* Daily Detection Trends */}

                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                            <h2 className="text-xl font-semibold mb-5">
                                Daily Detection Trends
                            </h2>

                            <ResponsiveContainer
                                width="100%"
                                height={280}
                            >

                                <LineChart
                                    data={stats?.daily_trends || []}
                                >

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

                </>

            )}


            {/* Machine Learning Performance */}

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


            {/* Active Machine Learning Model */}

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                <p className="text-sm text-slate-400">
                    Active Machine Learning Model
                </p>

                <h2 className="text-2xl font-bold text-emerald-400 mt-3">
                    {metrics?.model || "—"}
                </h2>

                <p className="text-slate-400 mt-3">
                    Trained on the Enron email spam dataset
                    using NLP preprocessing and TF-IDF
                    feature extraction.
                </p>

            </div>


            {/* Quick Actions */}

            <h2 className="text-xl font-semibold">
                Quick Actions
            </h2>


            <div className="grid md:grid-cols-2 gap-5">

                <Link
                    to="/scanner"
                    className="bg-slate-900 border border-slate-800 hover:border-emerald-500 rounded-2xl p-6"
                >

                    <ScanLine
                        size={35}
                        className="text-emerald-400"
                    />

                    <h3 className="text-xl font-semibold mt-4">
                        Scan an Email
                    </h3>

                    <p className="text-slate-400 mt-2">
                        Analyze individual emails
                        for potential spam.
                    </p>

                </Link>


                <Link
                    to="/bulk"
                    className="bg-slate-900 border border-slate-800 hover:border-blue-500 rounded-2xl p-6"
                >

                    <Files
                        size={35}
                        className="text-blue-400"
                    />

                    <h3 className="text-xl font-semibold mt-4">
                        Bulk Email Scanner
                    </h3>

                    <p className="text-slate-400 mt-2">
                        Upload a CSV file to analyze
                        multiple emails.
                    </p>

                </Link>

            </div>

        </div>
    );
}