
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Camera, FileJson, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import Layout from './components/Layout';
import MenuCard from './components/MenuCard';
import Chatbot from './components/Chatbot';
import { MenuItem } from './types';
import { parseMenuImageWithAI } from './services/geminiService';

const App: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]); // إزالة الجزء التعريفي data:image/png;base64,
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setError(null);
    setMenuItems([]);
    
    try {
      setStatus('جاري قراءة الصورة وتحليل الأصناف والأسعار...');
      const base64Data = await fileToBase64(file);
      
      // إرسال الصورة مباشرة إلى Gemini (Vision) للدقة القصوى
      const items = await parseMenuImageWithAI(base64Data, file.type);
      
      if (!items || items.length === 0) {
        throw new Error('لم نتمكن من استخراج أصناف واضحة. يرجى التأكد من جودة الصورة ووضوح الأسعار.');
      }

      setMenuItems(items);
      setStatus('');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'حدث خطأ أثناء معالجة الصورة. يرجى المحاولة مرة أخرى بصورة أوضح.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(menuItems, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "bark_menu_analysis.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <Layout>
      <div className="space-y-12">
        {/* Hero Section */}
        <section className="text-center space-y-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/20 bg-white/5 text-xs text-gray-300 mb-4"
          >
            <Sparkles size={14} className="text-yellow-400" />
            <span>مدعوم بـ Gemini 3 Vision للدقة القصوى</span>
          </motion.div>
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-6xl font-black"
          >
            حلّل قائمة طعامك بذكاء
          </motion.h2>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-gray-400 max-w-2xl mx-auto"
          >
            ارفع صورة المنيو وسنقوم فوراً باستخراج الأصناف، الأسعار الدقيقة، وإنشاء وصف فاخر لكل صنف باستخدام رؤية الذكاء الاصطناعي.
          </motion.p>
        </section>

        {/* Upload Section */}
        <section className="flex justify-center">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="w-full max-w-xl"
          >
            <label className="relative glass border-dashed border-2 border-white/20 rounded-3xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-white/40 transition-all group overflow-hidden">
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileUpload}
                disabled={isProcessing}
              />
              <div className="relative z-10 flex flex-col items-center text-center">
                {isProcessing ? (
                  <div className="relative">
                    <Loader2 className="animate-spin text-white mb-4" size={48} />
                    <div className="absolute inset-0 blur-xl bg-white/20 animate-pulse"></div>
                  </div>
                ) : (
                  <div className="bg-white text-black p-4 rounded-2xl mb-4 group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                    <Camera size={32} />
                  </div>
                )}
                <span className="text-xl font-bold mb-2 block">
                  {isProcessing ? 'جاري التحليل العميق...' : 'ارفع صورة المنيو الآن'}
                </span>
                <p className="text-gray-500 text-sm">ندعم جميع أنواع قوائم الطعام المكتوبة والمطبوعة</p>
                {status && (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-6 text-white text-sm bg-white/10 px-4 py-2 rounded-full border border-white/5"
                  >
                    {status}
                  </motion.p>
                )}
              </div>
            </label>
            
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm"
                >
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* Results Section */}
        {menuItems.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-white/10 pb-6">
              <div>
                <h3 className="text-2xl font-bold">الأصناف المكتشفة</h3>
                <p className="text-gray-500">تم تحليل {menuItems.length} صنفاً بدقة عالية</p>
              </div>
              <button
                onClick={downloadJSON}
                className="flex items-center gap-2 px-6 py-3 bg-white text-black rounded-xl hover:bg-gray-200 transition-all font-bold shadow-lg"
              >
                <FileJson size={18} />
                <span>تحميل البيانات JSON</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {menuItems.map((item, index) => (
                <MenuCard key={`${item.name}-${index}`} item={item} index={index} />
              ))}
            </div>
          </motion.section>
        )}

        {/* Empty State placeholder */}
        {menuItems.length === 0 && !isProcessing && (
          <div className="h-48 flex flex-col items-center justify-center opacity-30 select-none border border-white/5 rounded-3xl border-dashed">
            <Upload size={48} className="mb-4" />
            <p className="text-lg">بانتظار القائمة الخاصة بك...</p>
          </div>
        )}
      </div>

      <Chatbot menuItems={menuItems} />
    </Layout>
  );
};

export default App;
