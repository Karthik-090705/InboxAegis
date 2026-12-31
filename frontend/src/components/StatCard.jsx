
export default function StatCard({
  title,
  value,
  icon: Icon,
  color = "text-emerald-400",
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">

      <div className="flex justify-between items-center">

        <p className="text-sm text-slate-400">
          {title}
        </p>

        <Icon size={24} className={color} />

      </div>

      <h2 className="text-3xl font-bold mt-4">
        {value}
      </h2>

    </div>
  );
}
