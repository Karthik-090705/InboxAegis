import { ShieldCheck } from "lucide-react";

export default function DemoNotice() {
  return (
    <div className="bg-slate-900 border border-slate-800
      rounded-xl p-10 text-center">

      <ShieldCheck
        size={56}
        className="mx-auto text-emerald-400 mb-5"
      />

      <h2 className="text-2xl font-bold">
        Available in Local Version
      </h2>

      <p className="text-slate-400 mt-3">
        This feature is disabled in the public demo
        to protect user privacy and email security.
      </p>

    </div>
  );
}