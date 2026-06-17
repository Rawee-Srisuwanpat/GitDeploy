using GitDeployWebApi.Model.CompareDB;
using GitDeployWebApi.Model.GetRawFileFromGenerate;
using GitDeployWebApi.Model.User;

namespace GitDeployWebApi.Services.Interface
{
    public interface ICompareDbService
    {
        public Task<CompareDBResModel> CompareDb(CompareDBReqModel req);

        public Task<GetRawFileFromGenerateResModel> GetRawFileFromGenerate(GetRawFileFromGenerateReqModel req);
    }
}
