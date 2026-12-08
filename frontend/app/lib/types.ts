export type ImportStatus = "completed" | "completed_with_errors" | "failed" | "running";

export interface ImportRecord {
  started_at: string;
  completed_at: string | null;
  status: ImportStatus;
  total_fetched: number;
  total_imported: number;
  new_jobs: number;
  updated_jobs: number;
  failed_jobs: number;
  error_message: string | null;
}

export interface ImportHistoryResponse {
  total: number;
  import_history: ImportRecord[];
}

export interface Job {
  external_id: string;
  title: string;
  company: string;
  location: string | null;
  description: string | null;
  job_url: string | null;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface JobsResponse {
  total: number;
  jobs: Job[];
}

export interface FailedRecord {
  import_log_id: string;
  external_id: string;
  title: string | null;
  company: string | null;
  error_message: string;
  created_at: string;
}

export interface FailedRecordsResponse {
  total: number;
  failed_records: FailedRecord[];
}
