namespace GitDeployWebApi.Model
{
    public class GetFilesFromGitResModel : BaseStatus
    {
        public string Id { get; set; }
        public List<string> files { get; set; }
    }
}
