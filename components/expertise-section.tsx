"use client";

import { motion } from "framer-motion";
import { Layers, FileCode2, Database } from "lucide-react";
import { ExpertiseCard } from "./expertise-card";

const expertiseItems = [
  {
    title: "Next.js",
    description: "Modern web application architecture. Building performant, scalable solutions with server-side rendering and edge computing.",
    icon: Layers,
  },
  {
    title: "TypeScript",
    description: "Type-safe, scalable engineered systems. Crafting robust codebases with comprehensive type coverage and maintainability.",
    icon: FileCode2,
  },
  {
    title: "SQL",
    description: "Data architecture and complex modeling. Designing efficient database schemas and optimizing query performance at scale.",
    icon: Database,
  },
];

export function ExpertiseSection() {
  return (
    <section
      id="expertise"
      className="relative min-h-screen flex items-center py-24 md:py-32"
    >
      <div className="container mx-auto px-6 md:px-8 max-w-6xl">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mb-16 md:mb-20"
        >
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight text-foreground">
            Expertise
          </h2>
        </motion.div>

        {/* Expertise cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {expertiseItems.map((item, index) => (
            <ExpertiseCard
              key={item.title}
              title={item.title}
              description={item.description}
              icon={item.icon}
              index={index}
            />
          ))}
        </div>

        {/* Subtle decorative line */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mt-24 md:mt-32 h-px bg-gradient-to-r from-transparent via-border to-transparent origin-left"
        />
      </div>
    </section>
  );
}
