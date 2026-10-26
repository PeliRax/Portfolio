"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface ExpertiseCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  index: number;
}

export function ExpertiseCard({ title, description, icon: Icon, index }: ExpertiseCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{
        duration: 0.8,
        delay: index * 0.15,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      whileHover={{ y: -4, transition: { duration: 0.3 } }}
      className="group relative"
    >
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card/50 backdrop-blur-xl p-8 md:p-10 transition-all duration-500 hover:border-accent/50 hover:bg-white/[0.03]">
        {/* Glow effect on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/5 border border-border group-hover:border-accent/30 transition-colors duration-500">
            <Icon className="w-6 h-6 text-muted-foreground group-hover:text-accent transition-colors duration-500" />
          </div>

          <h3 className="text-xl md:text-2xl font-medium text-foreground mb-3 tracking-tight">
            {title}
          </h3>

          <p className="text-muted-foreground text-sm md:text-base leading-relaxed font-light">
            {description}
          </p>
        </div>

        {/* Subtle corner accent */}
        <div className="absolute top-0 right-0 w-20 h-20 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div className="absolute top-4 right-4 w-1 h-8 bg-gradient-to-b from-accent/50 to-transparent rounded-full" />
          <div className="absolute top-4 right-4 w-8 h-1 bg-gradient-to-r from-accent/50 to-transparent rounded-full" />
        </div>
      </div>
    </motion.div>
  );
}
