import type { BlogFaqItem } from '../blogArticles';

export interface ArticleSeed {
  intro: string[];
  problemContext: string[];
  browserAdvantage: string;
  useCases: { title: string; detail: string }[];
  step1: { title: string; detail: string[] };
  step2: { title: string; detail: string[] };
  step3: { title: string; detail: string[] };
  bestPractices: string[];
  proTuning: string[];
  commonMistakes: string[];
  conclusion: string;
  faqs: [BlogFaqItem, BlogFaqItem, BlogFaqItem, BlogFaqItem];
}
