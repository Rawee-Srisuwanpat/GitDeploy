namespace GitDeployWebApi.Model
{
    public enum JobStatus
    {
        Running,
        Completed,
        Cancelled,
        Failed
    }

    public class FileStatus
    {
        public long Id { get; set; }
        public string Name { get; set; }

        public string BranchName { get; set; }

        public string Status { get; set; } // Pending, Running, Done, Failed

        public string DatabaseTarget { get; set; }

        public string StratTime { get; set; }
        public string EndTime { get; set; }
        public string SpentTime { get; set; }
    }
    public class JobInfo
    {
        public string JobId { get; set; }
        public JobStatus Status { get; set; }

        public List<FileStatus> Files { get; set; } = new();
        public CancellationTokenSource Cts { get; set; }
    }
}
