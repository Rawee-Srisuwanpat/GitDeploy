namespace GitDeployWebApi.Model.GetRawFileInGit
{
    public class GetRawFileInGitReqModel
    {
        public string RawFile { get; set; }
        public string branchName { get; set; }

        public string targetBranchName { get; set; }
    }
}
