export const CORE_FOLDER: string;
export function splitCore(options: { distDirectory: string; outputDirectory: string }): Promise<Record<string, number>>;
