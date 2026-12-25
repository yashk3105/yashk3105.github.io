export interface Row { label: string; heads: string[]; cells: string[]; used: number[] }
/** `parts` holds, for each number of the sum, its row and column in the filing, or null. */
export interface Figure { before: string; number: string; after: string; sum: string; parts: Array<[number, number] | null>; rows: Row[] }
export interface Fraction { n: bigint; d: bigint }
export interface Checked { status: "right" | "wrong" | "empty" | "needs a person"; result?: Fraction; correction?: string; slip?: { text: string; cells?: Array<[number, number]> } | null }
export function check(figure: Figure, text: string): Checked;
export function show(value: Fraction, decimals: number): string;
export function tries(figure: Figure): Array<{ name: string; number: string }>;
