interface OgSatz { w?: number; r?: number; rir?: number | null; warm?: boolean; type?: string }
interface OgWorkout { d: string; start?: number; end?: number; name?: string; n?: string; entries: { id: string; sets: OgSatz[] }[] }
interface OgZustand { unit: string; customEx: { id: string; n: string }[]; workouts: OgWorkout[]; exWeights: Record<string, unknown>; bodyweight: { d: string; w: number; at?: number | null; t?: number | null }[]; [k: string]: unknown }
interface OgErgebnis { error?: string | { error: string }; kind?: string; source?: string; matched?: number; matchedSets?: number; unmatchedNames?: (string | { name?: string; n?: string })[]; sets?: number; workouts?: OgWorkout[]; bodyweight?: unknown[]; from?: string | null; to?: string | null }
export function parseImportFile(text: string, opts: unknown): OgErgebnis
export function mergeImport(S: OgZustand, p: OgErgebnis): { added: number; skipped: number; activities?: number }
export function choiceOpts(S: OgZustand, o?: { picks?: Map<string, { name: string; id: string | null }> }): unknown
export function nameKey(n: string): string
export const EXIDX: Record<string, { n: string; bp: string }>
export const HEVY_TITLE_MAP: Record<string, string>
