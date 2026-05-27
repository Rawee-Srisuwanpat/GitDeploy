using GitDeployWebApi.Model.GetAllBranchNameInGit;

namespace GitDeployWebApi.Model.GetAllGroupName
{
    public class GetAllGroupNameResModel : BaseStatus
    {
        public List<GetAllGroupNameDtoModel> payload { get; set; }
    }
}
