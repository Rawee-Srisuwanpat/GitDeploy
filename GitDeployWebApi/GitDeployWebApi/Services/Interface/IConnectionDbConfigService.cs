using GitDeployWebApi.Context;
using GitDeployWebApi.Model;
using GitDeployWebApi.Model.ConnectionDbConfig;

namespace GitDeployWebApi.Services.Interface
{
    public interface IConnectionDbConfigService
    {
        public Task<int> Insert(ConnectionDbConfigReqModel queuePublish);

        public Task<int> Update(ConnectionDbConfigReqModel queuePublish);

        public Task<int> Delete(long id);

        public Task<List<GetConnectionDtoModel>> GetAll();
    }
}
