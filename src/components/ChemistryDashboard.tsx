import React from "react";
import { motion } from "motion/react";
import { Egg, Flame, Droplet, Leaf, AlertCircle, Sparkles } from "lucide-react";
import { InventoryAnalysis } from "../types";

interface ChemistryDashboardProps {
  analysis: InventoryAnalysis;
  gaps: string[];
}

export default function ChemistryDashboard({ analysis, gaps }: ChemistryDashboardProps) {
  const categories = [
    {
      title: "Proteins",
      items: analysis.proteins,
      icon: Egg,
      color: "bg-rose-50 border-rose-100 text-rose-700",
      badgeColor: "bg-rose-100 text-rose-800",
      desc: "High-molecular structure blocks providing foundational body and umami weight."
    },
    {
      title: "Fats & Oils",
      items: analysis.fats,
      icon: Flame,
      color: "bg-amber-50 border-amber-100 text-amber-700",
      badgeColor: "bg-amber-100/80 text-amber-900",
      desc: "Viscous mediums delivering satisfying mouthfeel, insulation, and heat conduction."
    },
    {
      title: "Acids",
      items: analysis.acids,
      icon: Droplet,
      color: "bg-lime-50 border-lime-100 text-lime-700",
      badgeColor: "bg-lime-100 text-lime-800",
      desc: "pH-active vectors that cut heavy richness, activate tastebuds, and brighten flavor profiles."
    },
    {
      title: "Aromatics & Spices",
      items: analysis.aromatics,
      icon: Leaf,
      color: "bg-emerald-50 border-emerald-100 text-emerald-700",
      badgeColor: "bg-emerald-100 text-emerald-800",
      desc: "Volatile compound elements giving dishes their distinct culinary identities and fragrance."
    }
  ];

  return (
    <div className="space-y-6">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-stone-50 border border-stone-200/60 rounded-2xl p-5"
      >
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-amber-600" />
          <h3 className="font-display font-semibold text-stone-800 text-lg">Culinary Chemistry Breakdown</h3>
        </div>
        <p className="text-stone-600 text-sm mb-6 leading-relaxed">
          The Alchemist has analyzed your inventory's chemical properties. Here is the active culinary breakdown of detected ingredients:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`border rounded-xl p-4 transition-all ${cat.color}`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-white/70 shadow-sm">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-semibold text-stone-800 text-sm tracking-wide">{cat.title}</span>
                  </div>
                  <span className="text-xs bg-white/60 px-2 py-0.5 rounded-full font-mono font-medium">
                    {cat.items.length} items
                  </span>
                </div>
                
                <p className="text-stone-500 text-[11px] mb-3 leading-snug">
                  {cat.desc}
                </p>

                {cat.items.length === 0 ? (
                  <span className="text-xs text-stone-400 italic block">None detected</span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {cat.items.map((item, id) => (
                      <span 
                        key={id}
                        className={`text-xs px-2 py-0.5 rounded-md font-medium capitalize border border-white/40 ${cat.badgeColor}`}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Culinary Balance Gaps Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-amber-50/50 border border-amber-200/50 rounded-2xl p-5"
      >
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle className="w-5 h-5 text-amber-700" />
          <h4 className="font-display font-semibold text-amber-900 text-base">Culinary Balance Gaps Detected</h4>
        </div>
        <p className="text-stone-600 text-xs mb-4">
          Below are the critical flavor profile gaps your inventory currently suffers from. The suggesting recipes are designed to bridge these gaps elegantly:
        </p>
        <ul className="space-y-2">
          {gaps.map((gap, id) => (
            <li key={id} className="flex gap-2 items-start text-xs text-stone-700 leading-relaxed">
              <span className="text-amber-600 font-bold font-mono mt-0.5">※</span>
              <span>{gap}</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
