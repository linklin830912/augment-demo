import Papa from "papaparse";

interface StreamOptions<T> {
  url?: string;
  chunkSize?: number;
  log?: boolean;
  onChunk: (rows: T[], total: number) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}

export function stream<T>({
  url = "/data/input/1_pre_surface.csv",
  chunkSize = 1024 * 1024,
  log = false,
  onChunk,
  onComplete,
  onError,
}: StreamOptions<T>): Promise<void> {
  return new Promise((resolve, reject) => {
    let totalRows = 0;
    let completed = false;

    const fail = (error: Error) => {
      if (completed) return;

      completed = true;
      if (log) console.error(`${url} Streaming failed:`, error);

      onError?.(error);
      reject(error);
    };

    Papa.parse<T>(url, {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: "greedy",
      worker: false,
      chunkSize,

      chunk(results) {
        if (completed) return;

        const rows = results.data.filter(
          (row) => row && Object.keys(row).length > 0,
        );

        if (rows.length === 0) return;

        try {
          onChunk(rows, totalRows);
          totalRows += rows.length;

          if (log)
            console.log(
              `${url} Received ${rows.length} rows. Total: ${totalRows}`,
            );
        } catch (error) {
          fail(error instanceof Error ? error : new Error(String(error)));
        }
      },

      complete() {
        if (completed) return;

        completed = true;
        if (log) console.log(`${url} Completed: ${totalRows} rows`);

        onComplete?.();
        resolve();
      },

      error(error) {
        fail(error);
      },
    });
  });
}
