
import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Pinterest } from 'lucide-react';
import { MenuItem } from '../types';

interface MenuCardProps {
  item: MenuItem;
  index: number;
}

const MenuCard: React.FC<MenuCardProps> = ({ item, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -10 }}
      className="glass rounded-2xl p-6 flex flex-col justify-between group transition-all duration-300"
    >
      <div>
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold group-hover:text-gray-300 transition-colors">{item.name}</h3>
          <span className="bg-white text-black px-2 py-1 rounded font-mono text-sm">
            {item.price} {item.currency}
          </span>
        </div>
        <p className="text-gray-400 text-sm leading-relaxed mb-6">
          {item.description}
        </p>
      </div>

      <a
        href={item.pinterest_link}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full py-3 border border-white/10 rounded-xl hover:bg-white hover:text-black transition-all duration-300 text-sm font-medium"
      >
        <span>عرض على Pinterest</span>
        <ExternalLink size={14} />
      </a>
    </motion.div>
  );
};

export default MenuCard;
