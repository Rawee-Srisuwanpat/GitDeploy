using GitDeployWebApi.Model;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Model.ScriptReplacePath;

namespace GitDeployWebApi.Services.Interface
{
    public interface IScriptReplacePathService
    {
        public Task<List<ScriptReplacePathDtoModel>> GetAll();

        public void RunScriptPath(ScriptReplacePathReqModel req);

        public void UpdateScriptReplacePath(ScriptReplacePathReqModel req);
    }
}

