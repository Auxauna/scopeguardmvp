"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";

function CountUp({ end, duration = 2 }: { end: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;

    let startTime: number | null = null;
    const animate = (currentTime: number) => {
      if (startTime === null) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };
    requestAnimationFrame(animate);
  }, [isInView, end, duration]);

  return <span ref={ref} className="font-mono font-bold">{count}</span>;
}

export function Stats() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="border-2 border-gray-300 rounded-sm p-6 text-center bg-white hover:border-gray-400 transition-colors"
      >
        <div className="text-4xl md:text-5xl font-bold text-black mb-2">
          <CountUp end={89} />%
        </div>
        <p className="text-base text-gray-700 font-semibold">
          of scope changes go unnoticed
        </p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="border-2 border-gray-300 rounded-sm p-6 text-center bg-white hover:border-gray-400 transition-colors"
      >
        <div className="text-4xl md:text-5xl font-bold text-black mb-2">
          $<CountUp end={47} />K
        </div>
        <p className="text-base text-gray-700 font-semibold">
          avg. revenue lost per project
        </p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="border-2 border-gray-300 rounded-sm p-6 text-center bg-white hover:border-gray-400 transition-colors"
      >
        <div className="text-4xl md:text-5xl font-bold text-black mb-2">
          <CountUp end={14} /> <span className="text-xl">min</span>
        </div>
        <p className="text-base text-gray-700 font-semibold">
          to audit a 150-page bulletin
        </p>
      </motion.div>
    </motion.div>
  );
}
