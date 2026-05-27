using GitDeployWebApi.Model.ScriptReplacePath;
using GitDeployWebApi.Repository.Interface;
using GitDeployWebApi.Services.Interface;

namespace GitDeployWebApi.Services.Implement
{
    public class ScriptReplacePathService : IScriptReplacePathService
    {
        private readonly IServiceScopeFactory _scopeFactory;

        public ScriptReplacePathService(IServiceScopeFactory scopeFactory)
        {
            _scopeFactory = scopeFactory;
        }

        public async Task<List<ScriptReplacePathDtoModel>> GetAll()
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var repo = scope.ServiceProvider.GetRequiredService<IScriptReplacePathRepository>();
                return await repo.GetAll();
            }
        }

        public void RunScriptPath(ScriptReplacePathReqModel req)
        {
            throw new NotImplementedException();
        }

        public void UpdateScriptReplacePath(ScriptReplacePathReqModel req)
        {
            throw new NotImplementedException();
        }
    }
}
