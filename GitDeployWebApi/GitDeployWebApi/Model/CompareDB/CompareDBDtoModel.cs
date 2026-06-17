using static GitDeployWebApi.Services.Implement.CompareDbService;

namespace GitDeployWebApi.Model.CompareDB
{
    public class CompareDBDtoModel
    {
        public string RelativePath { get; set; } = string.Empty;

        public CompareStatus Status { get; set; }
    }
}
