
import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  getModelMetrics,
  getModelComparison,
  getConfusionMatrix,
} from "../services/api";

export default function ModelPerformance() {
  const [metrics, setMetrics] = useState(null);
  const [comparison, setComparison] = useState([]);
  const [matrix, setMatrix] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      getModelMetrics(),
      getModelComparison(),
      getConfusionMatrix(),
    ])
      .then(([metricsData, comparisonData, matrixData]) => {
        setMetrics(metricsData);

        setComparison(
          comparisonData.map((item) => ({
            ...item,
            score: Number(
              (item.cv_f1_score * 100).toFixed(2)
            ),
          }))
        );

        setMatrix(matrixData.matrix);
      })
      .catch(() => setError("Unable to load model performance."));
  }, []);

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-3xl font-bold">
        Model Performance
      </h1>

      <p className="text-slate-400">
        Evaluate and compare machine learning algorithms.
      </p>

      {error && <p className="text-red-400">{error}</p>}

      {metrics && (

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

          <p className="text-slate-400">
            Selected Model
          </p>

          <h2 className="text-2xl font-bold text-emerald-400 mt-2">
            {metrics.model}
          </h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">

            {["accuracy", "precision", "recall", "f1_score"].map(
              (key) => (

                <div
                  key={key}
                  className="bg-slate-800 rounded-lg p-4"
                >

                  <p className="capitalize text-slate-400">
                    {key.replaceAll("_", " ")}
                  </p>

                  <h3 className="text-2xl font-bold mt-2">
                    {(metrics[key] * 100).toFixed(2)}%
                  </h3>

                </div>

              )
            )}

          </div>

        </div>

      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

        <h2 className="text-xl font-semibold mb-6">
          Algorithm Comparison
        </h2>

        <ResponsiveContainer width="100%" height={350}>

          <BarChart data={comparison} layout="vertical">

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
            />

            <XAxis
              type="number"
              domain={[0, 100]}
              stroke="#94a3b8"
              unit="%"
            />

            <YAxis
              type="category"
              dataKey="model"
              width={150}
              stroke="#94a3b8"
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                color: "#ffffff",
              }}
              formatter={(value) => [`${value}%`, "CV F1 Score"]}
            />

            <Bar
              dataKey="score"
              fill="#10b981"
              radius={[0, 6, 6, 0]}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

      {matrix && (

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

          <h2 className="text-xl font-semibold mb-6">
            Confusion Matrix
          </h2>

          <div className="max-w-xl mx-auto grid grid-cols-2 gap-4">

            {[
              ["True Negative", matrix[0][0], true],
              ["False Positive", matrix[0][1], false],
              ["False Negative", matrix[1][0], false],
              ["True Positive", matrix[1][1], true],
            ].map(([label, value, correct]) => (

              <div
                key={label}
                className={`rounded-xl p-6 text-center ${
                  correct
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-red-500/10 text-red-400"
                }`}
              >

                <h3 className="text-3xl font-bold">
                  {value}
                </h3>

                <p className="text-sm mt-2">
                  {label}
                </p>

              </div>

            ))}

          </div>

        </div>

      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 overflow-x-auto">

        <h2 className="text-xl font-semibold mb-5">
          Training Results
        </h2>

        <table className="w-full text-left text-sm">

          <thead className="text-slate-400">

            <tr>
              <th className="p-3">Algorithm</th>
              <th className="p-3">CV F1 Score</th>
              <th className="p-3">Training Time</th>
            </tr>

          </thead>

          <tbody>

            {comparison.map((item) => (

              <tr
                key={item.model}
                className="border-t border-slate-800"
              >
                <td className="p-3">{item.model}</td>

                <td className="p-3 text-emerald-400">
                  {item.score}%
                </td>

                <td className="p-3">
                  {item.training_time.toFixed(2)} sec
                </td>
              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}
