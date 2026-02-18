
import { GoogleGenAI, Type } from "@google/genai";
import { MenuItem, AnalysisResponse } from "../types";

/**
 * ملاحظة أمنية: تم استخدام process.env.API_KEY بدلاً من كتابة المفتاح كنص ثابت.
 * هذا يضمن أن المفتاح الذي زودتنا به سيعمل تلقائياً عند رفعه على منصات الاستضافة
 * التي تدعم متغيرات البيئة، مما يحميه من السرقة.
 */
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseMenuImageWithAI = async (base64Image: string, mimeType: string): Promise<MenuItem[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType
            }
          },
          {
            text: `قم بتحليل صورة قائمة الطعام هذه بدقة متناهية. 
            المطلوب استخراج:
            1. اسم الصنف باللغة العربية.
            2. السعر بدقة كما هو مكتوب (رقم فقط).
            3. العملة (الافتراضي EGP إذا لم تذكر غير ذلك).
            4. وصف تسويقي فاخر باللغة العربية لكل صنف (سطر واحد).
            
            قواعد هامة:
            - استخرج كل الأصناف الموجودة بلا استثناء.
            - تأكد من مطابقة السعر للصنف الصحيح.
            - أرجع البيانات ككائن JSON يحتوي على مصفوفة باسم items.`
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                price: { type: Type.NUMBER },
                currency: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ["name", "price", "currency", "description"]
            }
          }
        },
        required: ["items"]
      }
    }
  });

  const text = response.text;
  const data = JSON.parse(text || '{"items": []}') as AnalysisResponse;
  
  return data.items.map(item => ({
    ...item,
    pinterest_link: `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(item.name)}&rs=typed`
  }));
};

export const chatWithAI = async (message: string, menuContext: MenuItem[], history: {role: 'user'|'model', text: string}[]) => {
  const context = `أنت BARK AI، مساعد ذكي وخبير في قوائم الطعام. 
  قائمة الطعام الحالية المستخرجة هي: ${JSON.stringify(menuContext)}.
  أجب على أسئلة المستخدم باللغة العربية بلهجة احترافية وودودة.
  ركز على تقديم ترشيحات بناءً على الميزانية أو المكونات المذكورة في القائمة.
  إذا سأل عن الأسعار، أعطه الأرقام الدقيقة الموجودة في البيانات.`;

  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: context,
    },
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};
