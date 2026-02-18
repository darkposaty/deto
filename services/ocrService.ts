
import Tesseract from 'tesseract.js';

export const extractTextFromImage = async (imageFile: File): Promise<string> => {
  const result = await Tesseract.recognize(
    imageFile,
    'ara+eng', // Supporting both Arabic and English for menus
    {
      logger: (m) => console.log(m),
    }
  );
  return result.data.text;
};
