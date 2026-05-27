using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Model.User;

namespace GitDeployWebApi.Services.Interface
{
    public interface IUserService
    {
        public Task<UserResModel> Insert(UserReqModel queuePublish);

        public Task<UserResModel> Update(UserReqModel queuePublish);

        //public Task<int> Delete(string id);

        public Task<List<UserDtoModel>> GetAll();
    }
}
