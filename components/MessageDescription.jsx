"use client";

import { motion } from "framer-motion";

export default function MessageDescription() {
  return (
    <motion.div initial={{ y: 30 }} animate={{ y: 0 }}>
      <h1 className="text-4xl font-semibold">留言板</h1>
      <p className="font-light ">随便说点什么吧</p>
    </motion.div>
  );
}
