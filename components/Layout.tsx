
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className="min-h-screen flex flex-col items-center p-4 md:p-8"
    >
      <header className="w-full max-w-6xl mb-12 flex justify-between items-center">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex items-center gap-2"
        >
          <div className="w-10 h-10 bg-white rounded-sm flex items-center justify-center">
            <span className="text-black font-black text-xl">B</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">BARK</h1>
        </motion.div>
        <motion.p
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="text-gray-400 text-sm hidden sm:block"
        >
          مساعدك الذكي لتحليل قوائم الطعام
        </motion.p>
      </header>

      <main className="w-full max-w-6xl flex-grow">
        {children}
      </main>

      <footer className="w-full max-w-6xl mt-24 py-8 border-t border-white/10 text-center text-gray-500 text-sm">
        <p>Built with precision by <span className="text-white">youssefposaty</span></p>
      </footer>
    </motion.div>
  );
};

export default Layout;
