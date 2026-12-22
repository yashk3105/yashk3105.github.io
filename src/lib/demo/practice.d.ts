import type { Question, Topic } from "./questions";
export interface Given { q: Question; right: boolean }
export function choose(topics: Topic[], bank: Question[], answers: Given[]): { q: Question; why: string; p: number } | null;
