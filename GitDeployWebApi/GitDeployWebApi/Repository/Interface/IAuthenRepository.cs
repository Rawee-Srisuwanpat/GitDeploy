using GitDeployWebApi.Context;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Model.Login;

namespace GitDeployWebApi.Repository.Interface
{
    public interface IAuthenRepository
    {
        public Task<int> Insert(LoginReqModel req);

        public Task<int> Update(LoginReqModel req);

        public Task<int> Delete(string id);

        public Task<List<LoginDtoModel>> GetAll();
    }
}
