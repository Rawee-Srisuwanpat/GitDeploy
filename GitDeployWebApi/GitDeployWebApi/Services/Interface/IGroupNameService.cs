using GitDeployWebApi.Model.ConnectionDbConfig;
using GitDeployWebApi.Model;
using GitDeployWebApi.Model.GetAllGroupName;

namespace GitDeployWebApi.Services.Interface
{
    public interface IGroupNameService
    {
        public Task<int> Insert(GetAllGroupNameReqModel queuePublish);

        public Task<int> Update(GetAllGroupNameReqModel queuePublish);

        public Task<int> Delete(string id);

        public Task<List<GetAllGroupNameDtoModel>> GetAll();
    }
}
