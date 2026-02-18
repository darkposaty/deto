
export interface MenuItem {
  name: string;
  price: number;
  currency: string;
  description: string;
  pinterest_link: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface AnalysisResponse {
  items: MenuItem[];
}
