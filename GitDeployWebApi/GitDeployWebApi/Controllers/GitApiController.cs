using GitDeployWebApi.Context;
using GitDeployWebApi.Model;
using GitDeployWebApi.Model.CompareDB;
using GitDeployWebApi.Model.ConnectionDbConfig;
using GitDeployWebApi.Model.GetAllBranchNameInGit;
using GitDeployWebApi.Model.GetAllGroupDetail;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Model.GetHistoryPublishedLog;
using GitDeployWebApi.Model.GetRawFileFromGenerate;
using GitDeployWebApi.Model.GetRawFileInGit;
using GitDeployWebApi.Model.User;
using GitDeployWebApi.Repository.Interface;
using GitDeployWebApi.Services.Implement;
using GitDeployWebApi.Services.Interface;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using System.Text.RegularExpressions;
using static System.Net.Mime.MediaTypeNames;

namespace GitDeployWebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GitApiController : ControllerBase
    {
        private readonly IPublishFileService _publishFileService;
        private readonly IConnectionDbConfigService _connectionDbConfigService;
        private readonly IGroupNameService _groupNameService;
        private readonly IGroupDetailService _groupDetailService;
        private readonly IScriptReplacePathService _scriptReplacePathService;
        private readonly IUserService _userService;
        private readonly ICompareDbService _compareDbService;

        public GitApiController(IPublishFileService _publishFileService
            , IConnectionDbConfigService connectionDbConfigService
            , IGroupNameService groupNameService
            , IGroupDetailService groupDetailService
            , IScriptReplacePathService scriptReplacePathService
            , IUserService userService
            , ICompareDbService compareDbService)
        {
            this._publishFileService = _publishFileService;
            this._connectionDbConfigService = connectionDbConfigService;
            this._groupNameService = groupNameService;
            _groupDetailService = groupDetailService;
            this._scriptReplacePathService = scriptReplacePathService;
            this._userService = userService;
            _compareDbService = compareDbService;
        }
        [HttpPost("GetFilesFromGitAsync")]
        public async Task<GetFilesFromGitResModel> GetFilesFromGitAsync(GetFilesFromGitReqModel req)
        {
            var res = new GetFilesFromGitResModel();
            try
            {

                var result = await _publishFileService.GetFilesFromGit(req);

                res.files = result.Item1;
                res.Id = result.Item2;

                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";
                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }
        }

        [HttpPost("GetFilesFromGitAsyncNew")]
        public async Task<GetFilesFromGitResModel> GetFilesFromGitBranch(GetFilesFromGitReqModel req)
        {
            var res = new GetFilesFromGitResModel();
            try
            {


                var result = await _publishFileService.GetFilesFromGitBranch(req);

                res.files = result.Item1;
                res.Id = result.Item2;

                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";
                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }
        }


        [HttpPost("GetFilesFromRemote")]
        public async Task<GetFilesFromGitResModel> GetFilesFromRemote(GetFilesFromGitReqModel req)
        {
            var res = new GetFilesFromGitResModel();
            try
            {


                var result = await _publishFileService.GetFilesFromRemote(req);

                res.files = result.Item1;
                res.Id = result.Item2;

                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";
                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }
        }


        [HttpPost("PublishFileAsync")]
        public PublishFileAsyncResModel PublishFileAsync(PublishFileAsyncReqModel req)
        {
            var res = new PublishFileAsyncResModel();
            try
            {
                // Add to Queue
                //for (var i = 0; i < req.files.Count; i++) 
                //{
                //    _publishFileService.PublishFile(req);
                //}


                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";
                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }
        }

        [HttpPost("Start")]
        public IActionResult Start(PublishFileAsyncReqModel req)
        {
            var jobId = _publishFileService.StartJob(req);

            return Ok(new { jobId });
        }

        [HttpPost("Start2")]
        public IActionResult Start2(PublishFileBatchReqModel req)
        {
            var jobId = _publishFileService.StartJob2(req);

            return Ok(new { jobId });
        }

        [HttpPost("Cancel")]
        public IActionResult Cancel(string jobId)
        {
            var result = _publishFileService.CancelJob(jobId);

            var job = _publishFileService.GetJob(jobId);

            if (!result)
                return NotFound();

            //return Ok(new { message = "Cancelled" });

            return Ok(new
            {
                job.JobId,
                job.Status,
                job.Files
            });
        }

        [HttpPost("GetFileStatus")]
        public IActionResult GetFileStatus(string jobId)
        {
            var job = _publishFileService.GetJob(jobId);

            if (job == null)
            {
                job = new JobInfo()
                {
                    JobId = jobId,
                    Status = JobStatus.Running,
                    Files = new List<FileStatus>()
                };
            }
            // return NotFound();

            return Ok(new
            {
                job.JobId,
                job.Status,
                job.Files
            });
        }

        [HttpPost("GetConnection")]
        public async Task<GetConnectionResModel> GetConnection()
        {
            var res = new GetConnectionResModel();
            try
            {
                var result = await _publishFileService.GetConnection();
                res.result = result;

                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";
                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }
        }

        [HttpPost("AddConnectionDbConfig")]
        public async Task<GetConnectionResModel> AddConnectionDbConfig(ConnectionDbConfigReqModel req)
        {
            var res = new GetConnectionResModel();
            try
            {
                var result = await _connectionDbConfigService.Insert(req);

                if (result == 1)
                {
                    res.status_code = "00";
                    res.status_text = "OK";
                    res.status_description = "Successfully";
                    return res;
                }
                res.status_code = "99";
                res.status_text = "Fail";
                res.status_description = "UnSuccessfully";
                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }


        [HttpPost("EditConnectionDbConfig")]
        public async Task<GetConnectionResModel> EditConnectionDbConfig(ConnectionDbConfigReqModel req)
        {
            var res = new GetConnectionResModel();
            try
            {
                var result = await _connectionDbConfigService.Update(req);

                if (result == 1)
                {
                    res.status_code = "00";
                    res.status_text = "OK";
                    res.status_description = "Successfully";
                    return res;
                }
                res.status_code = "99";
                res.status_text = "Fail";
                res.status_description = "UnSuccessfully";
                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("RemoveConnectionDbConfig")]
        public async Task<GetConnectionResModel> RemoveConnectionDbConfig(long id)
        {
            var res = new GetConnectionResModel();
            try
            {
                var result = await _connectionDbConfigService.Delete(id);

                if (result == 1)
                {
                    res.status_code = "00";
                    res.status_text = "OK";
                    res.status_description = "Successfully";
                    return res;
                }
                res.status_code = "99";
                res.status_text = "Fail";
                res.status_description = "UnSuccessfully";
                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("GetHistoryPublishedLog")]
        public async Task<GetHistoryPublishedLogResModel> GetHistoryPublishedLog()
        {
            var res = new GetHistoryPublishedLogResModel();
            try
            {
                var result = await _publishFileService.GetHistoryPublishedLog();

                res.payload = result;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }


        [HttpPost("GetAllBranchNameInGit")]
        public async Task<GetAllBranchNameInGitRes> GetAllBranchNameInGit()
        {
            var res = new GetAllBranchNameInGitRes();
            try
            {
                var result = await _publishFileService.GetAllBranchNameInGit();

                res.payload = result;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }


        [HttpPost("GetRawFileInGit")]
        public async Task<GetRawFileInGitResModel> GetRawFileInGit(GetRawFileInGitReqModel req)
        {
            var res = new GetRawFileInGitResModel();
            try
            {
                var result = await _publishFileService.GetRawFileInGit(req);

                res.payload = result;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }


        [HttpPost("GetRawFileInGitDiff")]
        public async Task<GetRawFileInGitResModel> GetRawFileInGitDiff(GetRawFileInGitReqModel req)
        {
            var res = new GetRawFileInGitResModel();
            try
            {
                List<string> gitStatuses = new List<string>
                    {
                        "(Added):",
                        "(Modified):",
                        "(Deleted):",
                        "(Renamed):",
                        "(Copied):",
                        "(Moved):",
                        "(Type Changed):",
                        "(Untracked):",
                        "(Staged):",
                        "(Unstaged):",
                        "(Conflict):",
                        "(Binary):"
                    };

                req.RawFile = Regex.Replace(
                    req.RawFile,
                    string.Join("|", gitStatuses.Select(Regex.Escape)),
                    "",
                    RegexOptions.IgnoreCase
                ).Trim();

                var result = await _publishFileService.GetRawFileInGit(req);

                res.payload = result;

                req.branchName = req.targetBranchName;
                result = await _publishFileService.GetRawFileInGit(req);

                res.payload2 = result;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }


        [HttpPost("GetAllGroupName")]
        public async Task<GetAllGroupNameResModel> GetAllGroupName()
        {
            var res = new GetAllGroupNameResModel();
            try
            {
                var result = await _groupNameService.GetAll();

                res.payload = result.OrderBy(z => z.group_name).ToList();
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("AddGroupName")]
        public async Task<GetAllGroupNameResModel> AddGroupName(GetAllGroupNameReqModel req)
        {
            var res = new GetAllGroupNameResModel();
            try
            {
                var result = await _groupNameService.Insert(req);

                //res.payload = result;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("EditGroupName")]
        public async Task<GetAllGroupNameResModel> EditGroupName(GetAllGroupNameReqModel req)
        {
            var res = new GetAllGroupNameResModel();
            try
            {
                var result = await _groupNameService.Update(req);

                //res.payload = result;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("DeleteGroupName")]
        public async Task<GetAllGroupNameResModel> DeleteGroupName(string id)
        {
            var res = new GetAllGroupNameResModel();
            try
            {
                var result = await _groupNameService.Delete(id);

                //res.payload = result;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }


        [HttpPost("GetAllGroupDetail")]
        public async Task<GetAllGroupDetailResModel> GetAllGroupDetail()
        {
            var res = new GetAllGroupDetailResModel();
            try
            {
                var result = await _groupDetailService.GetAll();

                res.payload = result.OrderByDescending(z => z.id).ToList();
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("AddGroupDetail")]
        public async Task<GetAllGroupDetailResModel> AddGroupDetail(GetAllGroupDetailReqModel req)
        {
            var res = new GetAllGroupDetailResModel();
            try
            {
                var result = await _groupDetailService.Insert(req);

                res.payload = result;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("EditGroupDetail")]
        public async Task<GetAllGroupDetailResModel> EditGroupDetail(EditGroupDetailReqModel req)
        {
            var res = new GetAllGroupDetailResModel();
            try
            {
                var result = await _groupDetailService.Update(req);

                res.payload = result;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("DeleteGroupDetail")]
        public async Task<GetAllGroupDetailResModel> DeleteGroupDetail(EditGroupDetailReqModel req)
        {
            var res = new GetAllGroupDetailResModel();
            try
            {
                var result = await _groupDetailService.Delete(req);

                res.payload = result;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }



        [HttpPost("GetScriptReplacePath")]
        public async Task<GetAllGroupDetailResModel> GetScriptReplacePath()
        {
            var res = new GetAllGroupDetailResModel();
            try
            {
                var result = await _scriptReplacePathService.GetAll();

                //res.payload = result.OrderByDescending(z => z.id).ToList();
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }


        [HttpPost("RunScriptReplacePath")]
        public async Task<GetAllGroupDetailResModel> RunScriptReplacePath()
        {
            var res = new GetAllGroupDetailResModel();
            try
            {
                var result = await _groupDetailService.GetAll();

                res.payload = result.OrderByDescending(z => z.id).ToList();
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("UpdateScriptReplacePath")]
        public async Task<GetAllGroupDetailResModel> UpdateScriptReplacePath()
        {
            var res = new GetAllGroupDetailResModel();
            try
            {
                var result = await _groupDetailService.GetAll();

                res.payload = result.OrderByDescending(z => z.id).ToList();
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }



        [HttpPost("AddUser")]
        public async Task<UserResModel> AddUser(UserReqModel req)
        {
            var res = new UserResModel();
            try
            {
                var result = await _userService.Insert(req);

                //res.payload = result.OrderByDescending(z => z.id).ToList();
                //res.status_code = "00";
                //res.status_text = "OK";
                //res.status_description = "Successfully";


                return result;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("EditUser")]
        public async Task<UserResModel> EditUser(UserReqModel req)
        {
            var res = new UserResModel();
            try
            {
                var result = await _userService.Update(req);

                //res.payload = result.OrderByDescending(z => z.id).ToList();
                //res.status_code = "00";
                //res.status_text = "OK";
                //res.status_description = "Successfully";


                return result;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("GetUser")]
        public async Task<UserResModel> GetUser()
        {
            var res = new UserResModel();
            try
            {
                var result = await _userService.GetAll();

                res.Payload = result.OrderByDescending(z => z.id).ToList();
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }


        [HttpPost("CompareDB")]
        public async Task<CompareDBResModel> CompareDB(CompareDBReqModel req)
        {
            var res = new CompareDBResModel();
            try
            {
                var result = await _compareDbService.CompareDb(req);

                res.payload  = result.payload;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }

        [HttpPost("GetRawFileFromGenerate")]
        public async Task<GetRawFileFromGenerateResModel> GetRawFileFromGenerate(GetRawFileFromGenerateReqModel req)
        {
            var res = new GetRawFileFromGenerateResModel();
            try
            {
                var result = await _compareDbService.GetRawFileFromGenerate(req);

                res.payload = result.payload;
                res.status_code = "00";
                res.status_text = "OK";
                res.status_description = "Successfully";


                return res;
            }
            catch (Exception ex)
            {
                res.status_code = "99";
                res.status_text = "error";
                res.status_description = ex.Message;
                return res;
            }


        }


    }
}
