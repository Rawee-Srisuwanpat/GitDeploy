

namespace GitDeployWebApi.Model.GetAllBranchNameInGit
{
    public class GetAllBranchNameInGitDto
    {
        public string name { get; set; }
        public Commit commit { get; set; }
        public bool merged { get; set; }
        public bool protectedBranch { get; set; }
        public bool defaultBranch { get; set; }
    }

    public class Commit
    {
        public string id { get; set; }
        public string short_id { get; set; }
        public string title { get; set; }
    }
}
