using GitDeployWebApi.Context;
using GitDeployWebApi.Hubs;
using GitDeployWebApi.Model;
using GitDeployWebApi.Model.GetAllBranchNameInGit;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Model.GetHistoryPublishedLog;
using GitDeployWebApi.Model.GetRawFileInGit;
using GitDeployWebApi.Repository.Interface;
using GitDeployWebApi.Services.Interface;
using LibGit2Sharp;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore.Migrations.Internal;
using Newtonsoft.Json.Linq;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Globalization;
using System.Net;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using static System.Net.Mime.MediaTypeNames;
using System.Text.RegularExpressions;


namespace GitDeployWebApi.Services.Implement
{
    public class PublishFileService : IPublishFileService
    {
        //private readonly IPublishFileRepository _publishFileRepository;
        private readonly ConcurrentDictionary<string, JobInfo> _jobs = new();
        private readonly IServiceScopeFactory _scopeFactory;

        private readonly IHubContext<JobHub> _hub;

        public PublishFileService(IServiceScopeFactory scopeFactory ,IHubContext<JobHub> hub) //, IPublishFileRepository publishFileRepository)
        {
            _scopeFactory = scopeFactory;
            //this._publishFileRepository = publishFileRepository;

            this._hub = hub;
        }

        public async Task<(List<string>, string)>
            GetFilesFromGit(GetFilesFromGitReqModel req)
        {
            var projectPath = "migrate-sql/siis/siis_sql";
            var projectId = Uri.EscapeDataString(projectPath);

            var branch = "dev";
            var token = "glpat-G7QV5Ge23wNDPuZYjJOKQ286MQp1OmoH.01.0w1hax1iy";

            using var client = new HttpClient();
            client.DefaultRequestHeaders.Add("PRIVATE-TOKEN", token);

            // 🔹 1. ดึง commit ล่าสุด
            var commitUrl = $"https://gitcode.summitcapital.co.th/api/v4/projects/{projectId}/repository/commits?ref_name={branch}&per_page=1";

            //string sha = "d7f90ab9601d989180c3de0d30a812d4db8b93b9";
            //commitUrl = $"https://gitcode.summitcapital.co.th/api/v4/projects/{projectId}/repository/commits/{sha}/diff";

            var commitRes = await client.GetStringAsync(commitUrl);
            var commitJson = JsonDocument.Parse(commitRes);

            var latestCommitSha = commitJson.RootElement[0].GetProperty("id").GetString();
            latestCommitSha = req.commit_id; //d7f90ab9601d989180c3de0d30a812d4db8b93b9";

            // 🔹 2. ดึง diff (ไฟล์ที่เปลี่ยน)
            var diffUrl = $"https://gitcode.summitcapital.co.th/api/v4/projects/{projectId}/repository/commits/{latestCommitSha}/diff";
            var diffRes = await client.GetStringAsync(diffUrl);
            var diffJson = JsonDocument.Parse(diffRes);

            var files = new List<string>();

            foreach (var item in diffJson.RootElement.EnumerateArray())
            {
                var fileName = item.GetProperty("new_path").GetString();

                // 👉 filter เฉพาะ .sql
                if (fileName.EndsWith(".sql"))
                {
                    files.Add(fileName);
                }
            }
            return (files, latestCommitSha);
        }


        public void PublishFile(PublishFileAsyncReqModel req)
        {

            //var item = new queuePublish();

            //item.name = "";

            //item.status = "";

            //item.commit_id = "";

            //item.create_by = req.create_by;

            //item.update_by = req.create_by;

            //item.create_date = DateTime.Now;

            //item.update_date = DateTime.Now;


            //this._publishFileRepository.Insert(item);
        }

        public string StartJob(PublishFileAsyncReqModel req)
        {
            var cts = new CancellationTokenSource();

            //for (int i = 0; i < req.files.Count; i++)
            //{
            //    req.files[i] = removeEncoddingText(req.files[i]);
            //}

            var job = new JobInfo
            {
                JobId = req.Job_id,
                Status = JobStatus.Running,
                Cts = cts,
                //Files = req.files.Select(f => new FileStatus
                //{
                //    Name = f,
                //    Status = "Pending" ,
                //}).ToList()
                Files = new List<Model.FileStatus>()
            };

            long seq = 0;
            foreach (var db in req.databaseConStrList)
            {
                var files = req.files.Select(f => new Model.FileStatus
                {
                    Id = ++seq,
                    Name = f,
                    BranchName = req.Job_id,
                    Status = "Pending",
                    DatabaseTarget = db.ToString(),
                    StratTime = DateTime.Now.ToString("dd/MM/yyyy HH:mm"),
                    EndTime = "",
                    SpentTime = "",
                }).ToList();

                foreach (var f in files)
                {
                    job.Files.Add(f);
                }
            }

            _jobs[req.Job_id] = job;

            // run background
            _ = Task.Run(() => DoWork(job, req));

            return req.Job_id;
        }

        private string removeEncoddingText(string text)
        {
            string result = Regex.Match(text, @".*?\.sql").Value;
            return result;
        }

        public  string StartJob2(PublishFileBatchReqModel req)
        {
            req.files =  getFileFromGroupDetail(req.batch_id).Result;
            var cts = new CancellationTokenSource();

            var job = new JobInfo
            {
                JobId = req.Job_id,
                Status = JobStatus.Running,
                Cts = cts,
                Files = new List<Model.FileStatus>()
            };

            long seq = 0;
            foreach (var db in req.databaseConStrList)
            {
                var files = req.files.Select(f => new Model.FileStatus
                {
                    Id = ++seq,
                    Name = f.file,
                    BranchName = f.branch_name,
                    Status = "Pending",
                    DatabaseTarget = db.ToString(),
                    StratTime = DateTime.Now.ToString("dd/MM/yyyy HH:mm"),
                    EndTime = "",
                    SpentTime = "",
                }).ToList();

                files = files.OrderBy(z => z.Id).ToList();

                foreach (var f in files)
                {
                    job.Files.Add(f);
                }
            }

            _jobs[req.Job_id] = job;

            // run background
            var reqNew = new PublishFileAsyncReqModel()
            {
                databaseConStr = req.databaseConStr,
                databaseConStrList = req.databaseConStrList,
                files = req.files.Select(x => x.file).ToList(),
                Job_id = req.Job_id,
                trans_id = req.trans_id,
            };


            _ = Task.Run(() => DoWork2(job, reqNew, req.files));

            

            return req.Job_id;
        }

        private async Task<List<BatchFile>> getFileFromGroupDetail(string group_code)
        {
            using var scope = _scopeFactory.CreateScope();

            var repo = scope.ServiceProvider.GetRequiredService<IGroupDetailRepository>();

            var data = await repo.GetAll();

            var result = data.Where(x => x.is_delete != 1 && x.group_code == group_code)
                .Select(x => new BatchFile
                {
                    Id = x.id,
                    branch_name  = x.branch_name,
                    file  = x.file_name ,
                    file_status_is_active = x.is_active,
                    file_status_is_oneTime = x.is_run_onetime
                })
                .ToList();

            return result;
        }

        private async Task DoWork(JobInfo job, PublishFileAsyncReqModel req)
        {
            try
            {
                long cur_id = 0;
                foreach (var file in job.Files)
                {
                    job.Cts.Token.ThrowIfCancellationRequested();

                    file.Status = "Running";

                    Console.WriteLine($"Job {job.JobId}  file {file.Name} status {file.Status}");

                    try
                    {
                        string content = await GetFileContent(file.Name, req.Job_id);

                        req.databaseConStr = file.DatabaseTarget;

                        (bool, long)  result = await ExecuteContentSql(content, file.Name, req);

                        //await Task.Delay(5000, job.Cts.Token);

                        if (result.Item1)
                            file.Status = "Done";
                        else
                            file.Status = "Fail";

                        cur_id = result.Item2;

                    }
                    catch (Exception ex)
                    {
                        file.Status = "Error";
                        var queuePublish = new git_queuePublish()
                        {
                            commit_id = req.Job_id,
                            create_by = req.create_by,
                            create_date = DateTime.Now,
                            desc = ex.Message.ToString(),
                            database_target_id = Convert.ToInt64(file.DatabaseTarget),
                            group_id = req.trans_id,
                            name = file.Name,
                            status = "Error",
                            update_by = req.create_by,
                            update_date = DateTime.Now,
                            RunBy = req.RunBy,
                        };

                        cur_id = await InsertLog(queuePublish);
                    }
                    finally
                    {
                        file.EndTime = DateTime.Now.ToString("dd/MM/yyyy HH:mm");

                        DateTime dateStart = DateTime.ParseExact(
                            file.StratTime,
                            "dd/MM/yyyy HH:mm",
                            CultureInfo.InvariantCulture
                        );

                        DateTime dateEnd = DateTime.ParseExact(
                            file.EndTime,
                            "dd/MM/yyyy HH:mm",
                            CultureInfo.InvariantCulture
                        );

                        var diff = dateEnd - dateStart;

                        file.SpentTime = $"{(int)diff.TotalHours:D2}:{diff.Minutes:D2}";

                        await UpdateLog(cur_id, file);
                    }

                }

                job.Status = JobStatus.Completed;
            }
            catch (OperationCanceledException)
            {
                job.Status = JobStatus.Cancelled;
                foreach (var f in job.Files.Where(f => f.Status != "Done"))
                {
                    f.Status = "Cancelled";
                }
            }
            catch (Exception)
            {
                job.Status = JobStatus.Failed;
            }
           
        }

        private async Task UpdateLog(long cur_id, Model.FileStatus file)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IPublishFileRepository>();
            long id = repo.Update(cur_id,file);
        }

        private async Task DoWork2(JobInfo job, PublishFileAsyncReqModel req,List<BatchFile> files)
        {
            try
            {
                long cur_id = 0;
                foreach (var file in job.Files)
                {
                    job.Cts.Token.ThrowIfCancellationRequested();

                    file.Status = "Running";

                    Console.WriteLine($"Job {job.JobId}  file {file.Name} status {file.Status}");

                    try
                    {
                        req.Job_id = files.First(x => x.Id == file.Id).branch_name;

                        if (files.First(x => x.Id == file.Id).file_status_is_active == 1)
                        {
                            if (files.First(x => x.Id == file.Id).file_status_is_oneTime == 1 && await HasEverRuned(file.Name, file.DatabaseTarget))
                            {
                                file.Status = "SkipOnRuleOneTime";
                            }
                            else {
                                
                                string content = await GetFileContent(file.Name, req.Job_id);

                                req.databaseConStr = file.DatabaseTarget;


                                (bool, long)  result = await ExecuteContentSql (content, file.Name, req);
                                if (result.Item1)
                                    file.Status = "Done";
                                else
                                    file.Status = "Fail";

                                cur_id = result.Item2;
                            }
                        }
                        else {
                            file.Status = "Inactive";
                        }

                    }
                    catch (Exception ex)
                    {
                        file.Status = "Error";
                        var queuePublish = new git_queuePublish()
                        {
                            commit_id = req.Job_id,
                            create_by = req.create_by,
                            create_date = DateTime.Now,
                            desc = ex.Message.ToString(),
                            database_target_id = Convert.ToInt64(file.DatabaseTarget),
                            group_id = req.trans_id,
                            name = file.Name,
                            status = "Error",
                            update_by = req.create_by,
                            update_date = DateTime.Now,
                            RunBy = req.RunBy,
                        };

                        cur_id = await InsertLog(queuePublish);
                    }
                    finally
                    {
                        file.EndTime = DateTime.Now.ToString("dd/MM/yyyy HH:mm");

                        DateTime dateStart = DateTime.ParseExact(
                            file.StratTime,
                            "dd/MM/yyyy HH:mm",
                            CultureInfo.InvariantCulture
                        );

                        DateTime dateEnd = DateTime.ParseExact(
                            file.EndTime,
                            "dd/MM/yyyy HH:mm",
                            CultureInfo.InvariantCulture
                        );

                        var diff = dateEnd - dateStart;

                        file.SpentTime = $"{(int)diff.TotalHours:D2}:{diff.Minutes:D2}";
                        await UpdateLog(cur_id, file);
                    }

                }

                job.Status = JobStatus.Completed;
            }
            catch (OperationCanceledException)
            {
                job.Status = JobStatus.Cancelled;
                foreach (var f in job.Files.Where(f => f.Status != "Done"))
                {
                    f.Status = "Cancelled";
                }
            }
            catch (Exception)
            {
                job.Status = JobStatus.Failed;
            }
        }

        private async Task<bool> HasEverRuned(string fileName,string database_target_name)
        {
            using var scope = _scopeFactory.CreateScope();

            var publishRepo = scope.ServiceProvider.GetRequiredService<IPublishFileRepository>();
            var configRepo = scope.ServiceProvider.GetRequiredService<IConnectionConfigRepository>();

            //var configs = await configRepo.GetAll();

            //var config = configs
            //    .FirstOrDefault(z => z.Name == database_target_name);


            var publishData = await publishRepo.GetAll();

            bool result = publishData.Any(z =>
                z.name == fileName &&
                z.database_target_id == Convert.ToInt64(database_target_name) //config.Id
            );

            return result;
        }

        private async Task<(bool,long)> ExecuteContentSql(string content, string file_name, PublishFileAsyncReqModel req)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IPublishFileRepository>();
            (bool,long) result = await repo.ExecuteSqlSmo(content, file_name, req);
            return result;
        }

        private async Task<long> InsertLog(git_queuePublish git_queuePublish)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IPublishFileRepository>();
            long id =  repo.Insert(git_queuePublish);
            return id;
        }

        public bool CancelJob(string jobId)
        {
            if (_jobs.TryGetValue(jobId, out var job))
            {
                job.Cts.Cancel();
                return true;
            }
            return false;
        }

        public JobInfo GetJob(string jobId)
        {
            _jobs.TryGetValue(jobId, out var job);
            return job;
        }


        public async Task<string> GetFileContent(string fileName, string commit_id)
        {
            var projectPath = "migrate-sql/siis/siis_sql";
            var projectId = Uri.EscapeDataString(projectPath);
            var branch = "dev";

            //var commit_id = "d7f90ab9601d989180c3de0d30a812d4db8b93b9";
            var token = "glpat-G7QV5Ge23wNDPuZYjJOKQ286MQp1OmoH.01.0w1hax1iy";

            if (fileName.Contains("):"))
            {

                int startIndex = fileName.IndexOf("):") + 2;

                fileName = fileName.Substring(startIndex);
            }


            using var client = new HttpClient();

            client.DefaultRequestHeaders.Add("PRIVATE-TOKEN", token);

            // 🔥 ต้อง encode path
            var encodedPath = Uri.EscapeDataString($"{fileName}");

            var url = $"https://gitcode.summitcapital.co.th/api/v4/projects/{projectId}/repository/files/{encodedPath}?ref={commit_id}";

            var response = await client.GetAsync(url);

            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                throw new Exception($"Git error: {response.StatusCode} - {error}");
            }

            var json = await response.Content.ReadAsStringAsync();

            using var doc = JsonDocument.Parse(json);

            var contentBase64 = doc.RootElement.GetProperty("content").GetString();



            // 🔥 decode base64 → text
            var bytes = Convert.FromBase64String(contentBase64);

            string Encoding_type = checkEncoding(bytes);
            await _hub.Clients.Group("dev")
                          .SendAsync("ReceiveLog", new
                          {
                              file = fileName,
                              message = Encoding_type
                          });





            var content = System.Text.Encoding.UTF8.GetString(bytes);


            content = content.TrimStart('\uFEFF'); // ลบ BOM

            return content;
        }

        private string checkEncoding(byte[] bytes)
        {
            string Encoding_type = String.Empty;
            // UTF-8 BOM
            if (bytes.Length >= 3 &&
                bytes[0] == 0xEF &&
                bytes[1] == 0xBB &&
                bytes[2] == 0xBF)
            {
                Encoding_type =  "Encoding: UTF-8 with BOM";
                return Encoding_type;
            }

            // UTF-16 LE
            if (bytes.Length >= 2 &&
                bytes[0] == 0xFF &&
                bytes[1] == 0xFE)
            {
                Encoding_type = "Encoding: UTF-16 LE";
                return Encoding_type;
            }

            // UTF-16 BE
            if (bytes.Length >= 2 &&
                bytes[0] == 0xFE &&
                bytes[1] == 0xFF)
            {
                Encoding_type = "Encoding: UTF-16 BE";
                return Encoding_type;
            }

            // try UTF-8 decode
            try
            {
                var utf8 = new UTF8Encoding(false, true);
                utf8.GetString(bytes);

                Encoding_type = "Encoding: UTF-8 without BOM";
                return Encoding_type;
            }
            catch
            {
                Encoding_type = "Encoding: ANSI / Unknown Encoding";
                return Encoding_type;
            }
        }

        async Task<List<GetConnectionDtoModel>> IPublishFileService.GetConnection()
        {
            //using var scope = _scopeFactory.CreateScope();
            //var repo = scope.ServiceProvider.GetRequiredService<IPublishFileRepository>();
            //var result = await repo.GetConnectionString();
            //return result;


            using (var scope = _scopeFactory.CreateScope())
            {
                var repo = scope.ServiceProvider.GetRequiredService<IPublishFileRepository>();
                return await repo.GetConnectionString();
            }

        }

        public async Task<(List<string>, string)> GetFilesFromGitBranch(GetFilesFromGitReqModel req)
        {

            //string path = @"D:\sp_Trans_ContractInfo_CalculatorGetTransactionAmount.sql";

            //string content = File.ReadAllText(path);
            //using var scope = _scopeFactory.CreateScope();
            //var repo = scope.ServiceProvider.GetRequiredService<IPublishFileRepository>();
            //var tmp = new PublishFileAsyncReqModel()
            //{
            //    databaseConStr = "1"
            //};
            //bool result = await repo.ExecuteSql(content, "sss", tmp);




            var projectPath = "migrate-sql/siis/siis_sql";
            var projectId = Uri.EscapeDataString(projectPath);

            var branch = "main";
            var token = "glpat-G7QV5Ge23wNDPuZYjJOKQ286MQp1OmoH.01.0w1hax1iy";

            using var client = new HttpClient();
            client.DefaultRequestHeaders.Add("PRIVATE-TOKEN", token);

            // 🔹 1. ดึง commit ล่าสุด
            var commitUrl = $"https://gitcode.summitcapital.co.th/api/v4/projects/{projectId}/repository/compare?from={branch}&to=dev";



            var commitRes = await client.GetStringAsync(commitUrl);
            var commitJson = JsonDocument.Parse(commitRes);

            var latestCommitSha = commitJson.RootElement[0].GetProperty("id").GetString();
            latestCommitSha = req.commit_id; //d7f90ab9601d989180c3de0d30a812d4db8b93b9";

            // 🔹 2. ดึง diff (ไฟล์ที่เปลี่ยน)
            var diffUrl = $"https://gitcode.summitcapital.co.th/api/v4/projects/{projectId}/repository/commits/{latestCommitSha}/diff";
            var diffRes = await client.GetStringAsync(diffUrl);
            var diffJson = JsonDocument.Parse(diffRes);

            var files = new List<string>();

            foreach (var item in diffJson.RootElement.EnumerateArray())
            {
                var fileName = item.GetProperty("new_path").GetString();

                // 👉 filter เฉพาะ .sql
                if (fileName.EndsWith(".sql"))
                {
                    files.Add(fileName);
                }
            }
            return (files, latestCommitSha);
        }


        public async Task<(List<string>, string)> GetFilesFromRemote(GetFilesFromGitReqModel req)
        {
            string repoUrl = "https://gitcode.summitcapital.co.th/migrate-sql/siis/siis_sql.git";
            string branchName = req.branchName;
            var tempPath = Path.Combine(
                AppDomain.CurrentDomain.BaseDirectory,
                "git-temp",
                Guid.NewGuid().ToString()
            );
            Directory.CreateDirectory(tempPath);
            // ลบ temp
            //Directory.Delete(tempPath, true);

            var options = new CloneOptions
            {
                IsBare = true, 
            };
            var token = "glpat-G7QV5Ge23wNDPuZYjJOKQ286MQp1OmoH.01.0w1hax1iy";
            //options.FetchOptions.Depth = 0;
            options.FetchOptions.CredentialsProvider = (_url, _user, _cred) =>
            new UsernamePasswordCredentials
            {
                Username = "rawee.s",
                Password = token
            };


            LibGit2Sharp.Repository.Clone(repoUrl, tempPath, options);
           
            var files = new List<string>();

            using (var repo = new LibGit2Sharp.Repository(tempPath))
            {
                var branch = repo.Branches[branchName] ?? repo.Branches["origin/" + branchName];
                //var main = repo.Branches["main"] ?? repo.Branches["origin/main"];



                if (branch == null)
                    throw new Exception("Branch not found");

                if (req.IsDiffOnly == "1")
                {
                    var main = repo.Branches[req.targetBranchName] ?? repo.Branches[$"origin/{req.targetBranchName}"];
                    if (main == null)
                        throw new Exception("Branch target not found");


                    var mergeBase = repo.ObjectDatabase.FindMergeBase(branch.Tip, main.Tip);



                    var changes = repo.Diff.Compare<TreeChanges>(mergeBase.Tree, branch.Tip.Tree);
                    files = changes
                          //.Where(c => c.Status != ChangeKind.Deleted) // เอาเฉพาะที่ยังมีอยู่
                          .Select(c => $"({c.Status}):{c.Path}")
                          .ToList();

                }
                else
                {
                    TraverseTree(branch.Tip.Tree, "", files);
                }





                files = files.Where(z => z.EndsWith(".sql")).ToList();
                //var result = new List<string>();
                var result = new ConcurrentDictionary<string, string>();
                if (req.IsGetEncoding == "1")
                {
                    //foreach (var x in files)
                    Parallel.ForEach(files, x =>
                    {
                        var entry = branch.Tip[x];
                        if (entry == null)
                            //continue;
                            return;
                        if (entry.TargetType != TreeEntryTargetType.Blob)
                            //continue;
                            return;

                        var blob = (Blob)entry.Target;

                        using var content = blob.GetContentStream();
                        using var ms = new MemoryStream();

                        content.CopyTo(ms);

                        byte[] bytes = ms.ToArray();

                        string encoding = checkEncoding(bytes);
                        //result.Add($"{x}({encoding})");
                        result[x] = $"{x}({encoding})";


                    });
                    //files = result.ToList();
                    files = files
                         .Select(x =>
                         {
                             result.TryGetValue(x, out var value);
                             return value;
                         })
                         .Where(x => x != null)
     .ToList();
                }

            }


            if (Directory.Exists(tempPath))
            {
                foreach (var file in Directory.GetFiles(tempPath, "*", SearchOption.AllDirectories))
                {
                    File.SetAttributes(file, FileAttributes.Normal);
                }

                Directory.Delete(tempPath, true);
            }

          

            return (files, "");
        }

       

        private static void TraverseTree(LibGit2Sharp.Tree tree, string prefix, List<string> files)
        {
            foreach (var entry in tree)
            {
                if (entry.TargetType == LibGit2Sharp.TreeEntryTargetType.Blob)
                {
                    files.Add(prefix + entry.Name);
                }
                else if (entry.TargetType == LibGit2Sharp.TreeEntryTargetType.Tree)
                {
                    TraverseTree((LibGit2Sharp.Tree)entry.Target, prefix + entry.Name + "/", files);
                }
            }
        }

        public async Task<List<GetHistoryPublishedLogDtoModel>> GetHistoryPublishedLog()
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IPublishFileRepository>();
            var result = await repo.GetAll();

            result = result.OrderByDescending(z => z.Id).ToList();

            return result;
        }

        async Task<List<GetAllBranchNameInGitDto>> IPublishFileService.GetAllBranchNameInGit()
        {
           
            var token = "glpat-G7QV5Ge23wNDPuZYjJOKQ286MQp1OmoH.01.0w1hax1iy";

            var branchList = new List<GetAllBranchNameInGitDto>();


            string gitlabUrl = "https://gitcode.summitcapital.co.th";
            string projectPath = "migrate-sql/siis/siis_sql"; // project path

            

            using var client = new HttpClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

            int page = 1;
            int perPage = 100;


            while (true)
            {
                string url = $"{gitlabUrl}/api/v4/projects/{Uri.EscapeDataString(projectPath)}/repository/branches?page={page}&per_page={perPage}";
                var response = await client.GetAsync(url);
                response.EnsureSuccessStatusCode();

                var json = await response.Content.ReadAsStringAsync();
                var branches = JsonSerializer.Deserialize<List<GetAllBranchNameInGitDto>>(json);

                if (branches == null || branches.Count == 0)
                    break;

                if (branches == null || branches.Count == 0)
                    break;

                branchList.AddRange(branches);

                page++;

            }

            return branchList;

        }

        public async Task<string> GetRawFileInGit(GetRawFileInGitReqModel req)
        {

            //var url = "https://gitlab.com/api/v4/projects/123456/repository/files/path%2Fto%2Ffile.sql/raw?ref=main";


            var token = "glpat-G7QV5Ge23wNDPuZYjJOKQ286MQp1OmoH.01.0w1hax1iy";

            var branchList = new List<GetAllBranchNameInGitDto>();


            string gitlabUrl = "https://gitcode.summitcapital.co.th";
            string projectPath = "migrate-sql/siis/siis_sql"; // project path

            string url = $"{gitlabUrl}/api/v4/projects/{Uri.EscapeDataString(projectPath)}/repository/files/{Uri.EscapeDataString(req.RawFile)}/raw?ref={Uri.EscapeDataString(req.branchName)}";

            using var client = new HttpClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

            var response = await client.GetAsync(url);

            if (response.StatusCode == HttpStatusCode.NotFound)
            {
                return "";
            }

            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadAsStringAsync();


            return json;
        }


        public async Task<string> GetRawFileInGitDiff(GetRawFileInGitReqModel req)
        {

            //var url = "https://gitlab.com/api/v4/projects/123456/repository/files/path%2Fto%2Ffile.sql/raw?ref=main";


            var token = "glpat-G7QV5Ge23wNDPuZYjJOKQ286MQp1OmoH.01.0w1hax1iy";

            var branchList = new List<GetAllBranchNameInGitDto>();


            string gitlabUrl = "https://gitcode.summitcapital.co.th";
            string projectPath = "migrate-sql/siis/siis_sql"; // project path

            string url = $"{gitlabUrl}/api/v4/projects/{Uri.EscapeDataString(projectPath)}/repository/files/{Uri.EscapeDataString(req.RawFile)}/raw?ref={req.branchName}";

            using var client = new HttpClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

            var response = await client.GetAsync(url);
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadAsStringAsync();


            return json;
        }

        //public async Task<List<GetAllGroupNameDtoModel>> GetAllGroupName()
        //{
        //    using (var scope = _scopeFactory.CreateScope())
        //    {
        //        var repo = scope.ServiceProvider.GetRequiredService<IPublishFileRepository>();
        //        return await repo.GetAllGroupName();
        //    }
        //}
    }
}
