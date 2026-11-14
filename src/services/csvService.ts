import Papa from "papaparse";

export type CsvFolder = "input" | "output";

export class CsvService {
  static async get<T>(
    filename: string,
    folder: CsvFolder = "input",
  ): Promise<T[]> {
    const response = await fetch(
      `/data/${folder}/${encodeURIComponent(filename)}`,
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch ${filename}: HTTP ${response.status}`);
    }

    const csv = await response.text();

    if (csv.trimStart().toLowerCase().startsWith("<!doctype html")) {
      throw new Error(`${filename} returned HTML instead of CSV.`);
    }

    const result = Papa.parse<T>(csv, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
    });

    if (result.errors.length > 0) {
      console.warn(`CSV parsing warnings: ${filename}`, result.errors);
    }

    return result.data;
  }
}
