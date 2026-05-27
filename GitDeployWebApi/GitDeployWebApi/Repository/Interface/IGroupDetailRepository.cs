using GitDeployWebApi.Context;
using GitDeployWebApi.Model.GetAllGroupDetail;
using GitDeployWebApi.Model.GetAllGroupName;

namespace GitDeployWebApi.Repository.Interface
{
    public interface IGroupDetailRepository
    {
        public Task<int> Insert(git_GroupDetail queuePublish);

        public Task<int> Update(git_GroupDetail queuePublish);

        public Task<int> Delete(long id);

        public Task<List<GetAllGroupDetailDtoModel>> GetAll();
    }
}