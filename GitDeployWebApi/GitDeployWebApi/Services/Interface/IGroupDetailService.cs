using GitDeployWebApi.Model.GetAllGroupDetail;
using GitDeployWebApi.Model.GetAllGroupName;

namespace GitDeployWebApi.Services.Interface
{
    public interface IGroupDetailService
    {
        public Task<List<GetAllGroupDetailDtoModel>> Insert(GetAllGroupDetailReqModel queuePublish);

        public Task<List<GetAllGroupDetailDtoModel>> Update(EditGroupDetailReqModel queuePublish);

        public Task<List<GetAllGroupDetailDtoModel>> Delete(EditGroupDetailReqModel req);

        public Task<List<GetAllGroupDetailDtoModel>> GetAll();
    }
}