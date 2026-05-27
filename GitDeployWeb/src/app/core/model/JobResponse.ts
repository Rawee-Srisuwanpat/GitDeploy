import { FileStatus } from "./FileStatus";

export interface JobResponse  {
  jobId: string;
  status: string;
  files: FileStatus[];
};