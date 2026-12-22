export interface Topic { id: string; name: string }
export interface Question { id: string; kind: string; topic: string; level: 1 | 2 | 3; habit: string; code: string; options: string[]; answer: number; beliefs: string[]; why: string }
declare const data: { topics: Topic[]; questions: Question[] };
export default data;
