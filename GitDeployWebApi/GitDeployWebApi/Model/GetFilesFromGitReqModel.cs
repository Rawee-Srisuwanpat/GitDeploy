namespace GitDeployWebApi.Model
{
    public class GetFilesFromGitReqModel
    {
        public string branchName { get; set; }

        public string commit_id { get; set; }

        public string IsDiffOnly { get; set; }

        public string targetBranchName { get; set; }

        public string IsGetEncoding { get; set; }
    }
}
