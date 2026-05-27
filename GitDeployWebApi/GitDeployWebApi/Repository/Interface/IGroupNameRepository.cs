using GitDeployWebApi.Context;
using GitDeployWebApi.Model;
using GitDeployWebApi.Model.GetAllGroupName;

namespace GitDeployWebApi.Repository.Interface
{
    public interface IGroupNameRepository
    {
        public Task<int> Insert(git_GroupName queuePublish);

        public Task<int> Update(git_GroupName queuePublish);

        public Task<int> Delete(string id);

        public Task<List<GetAllGroupNameDtoModel>> GetAll();
    }
}
