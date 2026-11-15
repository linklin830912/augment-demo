import Papa from "papaparse";
import type { MbmData } from "./type";

interface StreamMBMOptions {
  url?: string;
  chunkSize?: number;
  capacity?: number;
  onChunk: (rows: MbmData[]) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}

export function streamSurface({
  url = "/data/input/1_pre_surface.csv",
  chunkSize = 1024 * 1024,
  capacity = 1_000_000,
  onChunk,
  onComplete,
  onError,
}: StreamMBMOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    let totalRows = 0;
    let completed = false;

    const finish = () => {
      if (completed) return;

      completed = true;
      console.log(`[MBM] Completed: ${totalRows} rows`);

      onComplete?.();
      resolve();
    };

    const fail = (error: Error) => {
      if (completed) return;

      completed = true;
      console.error("[MBM] Streaming failed:", error);

      onError?.(error);
      reject(error);
    };

    console.log("[MBM] Starting CSV stream:", url);

    Papa.parse<MbmData>(url, {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: "greedy",

      // Temporarily disable worker for debugging.
      worker: false,

      chunkSize,

      chunk(results, parser) {
        if (completed) return;

        const rows = results.data.filter(
          (row) => row && Object.keys(row).length > 0,
        );

        if (rows.length === 0) return;

        const remaining = capacity - totalRows;
        const batch = rows.slice(0, remaining);

        if (batch.length > 0) {
          totalRows += batch.length;

          console.log(
            `[MBM] Received ${batch.length} rows. Total: ${totalRows}`,
          );

          try {
            onChunk(batch);
          } catch (error) {
            parser.abort();

            fail(error instanceof Error ? error : new Error(String(error)));

            return;
          }
        }

        if (totalRows >= capacity) {
          parser.abort();
        }
      },

      complete() {
        finish();
      },

      error(error) {
        fail(new Error(`Failed to stream MBM CSV: ${error.message}`));
      },
    });
  });
}
