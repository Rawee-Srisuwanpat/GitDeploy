using GitDeployWebApi.Model.GetAllGroupName;

namespace GitDeployWebApi.Model.GetAllGroupDetail
{
    public class GetAllGroupDetailResModel : BaseStatus
    {
        public List<GetAllGroupDetailDtoModel> payload { get; set; }
    }
}
