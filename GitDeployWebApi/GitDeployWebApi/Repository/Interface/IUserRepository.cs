using GitDeployWebApi.Context;
using GitDeployWebApi.Model.GetAllGroupDetail;
using GitDeployWebApi.Model.User;

namespace GitDeployWebApi.Repository.Interface
{
    public interface IUserRepository
    {
        public Task<int> Insert(UserReqModel req);

        public Task<int> Update(UserReqModel req);

        public Task<int> Delete(long id);

        public Task<List<UserDtoModel>> GetAll();
    }
}
