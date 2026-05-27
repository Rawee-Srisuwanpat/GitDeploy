using GitDeployWebApi.Context;
using GitDeployWebApi.Model;

namespace GitDeployWebApi.Repository.Interface
{
    public interface IConnectionConfigRepository
    {
        public Task<int> Insert(git_DbGit_config queuePublish);

        public Task<int> Update(git_DbGit_config queuePublish);

        public Task<int> Delete(long id);

        public Task<List<GetConnectionDtoModel>> GetAll();
    }
}
