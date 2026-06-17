using GitDeployWebApi.Context;
using GitDeployWebApi.Hubs;
using GitDeployWebApi.Model.CompareDB;
using GitDeployWebApi.Model.GetRawFileFromGenerate;
using GitDeployWebApi.Services.Interface;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.SqlServer.Management.Common;
using Microsoft.SqlServer.Management.Sdk.Sfc;
using Microsoft.SqlServer.Management.Smo;
using System.Collections.Specialized;
using System.Data;
using System.Security.AccessControl;
using System.Security.Cryptography;

namespace GitDeployWebApi.Services.Implement
{
    public class CompareDbService : ICompareDbService
    {
        public enum CompareStatus
        {
            Same,
            Modified,
            Deleted,
            Added
        }

        public class CompareItem
        {
            public string RelativePath { get; set; } = string.Empty;

            public CompareStatus Status { get; set; }
        }

        public class CompareResult
        {
            public List<CompareItem> Items { get; set; } = [];
        }


        private readonly AppDbContext _context;
        private readonly IHubContext<JobHub> _hub;
        public CompareDbService(AppDbContext _context, IHubContext<JobHub> hub)
        {
            this._context = _context;
            this._hub = hub;
        }

        public async Task<CompareDBResModel> CompareDb(CompareDBReqModel req)
        {
            var res = new CompareDBResModel();

          


            var dbConfig = _context.git_DbGit_config.First(z => z.Id.ToString() == req.baseline_db);

            var connStr1 = dbConfig.db_conection_string;


            dbConfig = _context.git_DbGit_config.First(z => z.Id.ToString() == req.destination_db);

            var connStr2 = dbConfig.db_conection_string;


            string pathBaseLine = Path.Combine(AppContext.BaseDirectory,"DbScripts1");
            string pathDestination = Path.Combine(AppContext.BaseDirectory, "DbScripts2");

            if (req.is_skip_baseline_db == "0")
              createBaseLineFileList(connStr1, pathBaseLine);

            if (req.is_skip_destination_db == "0")
                createTargetFileList(connStr2 , pathDestination);

                var result = Compare(pathBaseLine, pathDestination);


            res.payload = new List<CompareDBDtoModel>();

            foreach (var x in result.Items)
            { 
                var item = new CompareDBDtoModel();
                item.RelativePath = x.RelativePath;
                item.Status = x.Status;

                res.payload.Add(item);
            }


            return res;
        }

        private void createTargetFileList(string connStr2,string path)
        {
            //var conn = new SqlConnection("Server=128.1.5.145;Database=SIIS_StopCal_HpPDPA;TrustServerCertificate=True;Persist Security Info=True;User ID=sa_upd;Password=12345678;");

            var conn = new SqlConnection(connStr2);

            var server = new Server(new ServerConnection(conn));

            var db = server.Databases[conn.Database];

            var root = path; // @"D:\DbScripts2";

            if (Directory.Exists(root))
                Directory.Delete(root, true);
            else
                Directory.CreateDirectory(root);

            var scripter = new Scripter(server);

            scripter.Options.ScriptSchema = true;
            scripter.Options.ScriptData = false;
            scripter.Options.IncludeHeaders = false;
            //scripter.Options.DriAll = true;
            scripter.Options.DriPrimaryKey = true;
            scripter.Options.DriForeignKeys = true;

            scripter.Options.Indexes = true;
            scripter.Options.Triggers = true;
            scripter.Options.Permissions = true;
            scripter.Options.SchemaQualify = true;

            var objects = db.EnumObjects(DatabaseObjectTypes.All);

            foreach (DataRow row in objects.Rows)
            {
                var urnString = row["Urn"].ToString();

                if (string.IsNullOrWhiteSpace(urnString))
                    continue;

                var urn = new Urn(urnString);

                try
                {
                    var lines = scripter.Script(new[] { urn });

                    if (lines.Count == 0)
                        continue;


                    var folder = Path.Combine(root, urn.Type);

                    Directory.CreateDirectory(folder);

                    var objectName = urn.GetAttribute("Name");

                    var fileName =
                        $"{objectName}.sql"
                            .Replace("/", "_")
                            .Replace("\\", "_")
                            .Replace(":", "_");

                    File.WriteAllLines(
                        Path.Combine(folder, fileName),
                        lines.Cast<string>());

                    _hub.Clients.Group("dev")
                      .SendAsync("ReceiveLog", new
                      {
                          file = fileName,
                          status = "created"
                      });
                }
                catch (Exception ex)
                {
                    Console.WriteLine(
                        $"{urn.Type} : {ex.Message}");
                }

            }
        }

        private void createBaseLineFileList(string connStr2, string path)
        {
            //var conn = new SqlConnection("Server=128.1.5.187;Database=Report_SIIS;TrustServerCertificate=True;Persist Security Info=True;User ID=sa;Password=12345678;");
            var conn = new SqlConnection(connStr2);

            var server = new Server(new ServerConnection(conn));

            var db = server.Databases[conn.Database];

            var root = path; // @"D:\DbScripts1";

            if (Directory.Exists(root))
                Directory.Delete(root, true);
            else
                Directory.CreateDirectory(root);

            var scripter = new Scripter(server);

            scripter.Options.ScriptSchema = true;
            scripter.Options.ScriptData = false;
            scripter.Options.IncludeHeaders = false;
            //scripter.Options.DriAll = true;
            scripter.Options.DriPrimaryKey = true;
            scripter.Options.DriForeignKeys = true;

            scripter.Options.Indexes = true;
            scripter.Options.Triggers = true;
            scripter.Options.Permissions = true;
            scripter.Options.SchemaQualify = true;

            var objects = db.EnumObjects(DatabaseObjectTypes.All);

            foreach (DataRow row in objects.Rows)
            {
                var urnString = row["Urn"].ToString();

                if (string.IsNullOrWhiteSpace(urnString))
                    continue;

                var urn = new Urn(urnString);

                try
                {
                    var lines = scripter.Script(new[] { urn });

                    if (lines.Count == 0)
                        continue;


                    var folder = Path.Combine(root, urn.Type);

                    Directory.CreateDirectory(folder);

                    var objectName = urn.GetAttribute("Name");

                    var fileName =
                        $"{objectName}.sql"
                            .Replace("/", "_")
                            .Replace("\\", "_")
                            .Replace(":", "_");

                    File.WriteAllLines(
                        Path.Combine(folder, fileName),
                        lines.Cast<string>());

                     _hub.Clients.Group("dev")
                       .SendAsync("ReceiveLog", new
                       {
                           file = fileName,
                           status = "created"
                       });
                }




                catch (Exception ex)
                {
                    Console.WriteLine(
                        $"{urn.Type} : {ex.Message}");
                }

            }
        }

        public  CompareResult Compare(string baselineFolder,string targetFolder)
        {
            var result = new CompareResult();

            var baselineFiles = Directory
                .GetFiles(
                    baselineFolder,
                    "*.sql",
                    SearchOption.AllDirectories)
                .Select(x => Path.GetRelativePath(
                    baselineFolder,
                    x))
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var targetFiles = Directory
                .GetFiles(
                    targetFolder,
                    "*.sql",
                    SearchOption.AllDirectories)
                .Select(x => Path.GetRelativePath(
                    targetFolder,
                    x))
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var allFiles = baselineFiles
                .Union(targetFiles, StringComparer.OrdinalIgnoreCase);

            foreach (var relativePath in allFiles)
            {
                var existsInBaseline =
                    baselineFiles.Contains(relativePath);

                var existsInTarget =
                    targetFiles.Contains(relativePath);

                if (existsInBaseline && !existsInTarget)
                {
                    result.Items.Add(new CompareItem
                    {
                        RelativePath = relativePath,
                        Status = CompareStatus.Deleted
                    });

                    continue;
                }

                if (!existsInBaseline && existsInTarget)
                {
                    result.Items.Add(new CompareItem
                    {
                        RelativePath = relativePath,
                        Status = CompareStatus.Added
                    });

                    continue;
                }

                var baselineFile =
                    Path.Combine(
                        baselineFolder,
                        relativePath);

                var targetFile =
                    Path.Combine(
                        targetFolder,
                        relativePath);

                var baselineHash =
                    GetFileHash(baselineFile);

                var targetHash =
                    GetFileHash(targetFile);

                result.Items.Add(new CompareItem
                {
                    RelativePath = relativePath,
                    Status = baselineHash == targetHash
                        ? CompareStatus.Same
                        : CompareStatus.Modified
                });
            }

            return result;
        }

        private static string GetFileHash(string filePath)
        {
            using var sha = SHA256.Create();

            using var stream =
                File.OpenRead(filePath);

            return Convert.ToHexString(
                sha.ComputeHash(stream));
        }

        public async Task<GetRawFileFromGenerateResModel> GetRawFileFromGenerate(GetRawFileFromGenerateReqModel req)
        {
            var result = new GetRawFileFromGenerateResModel();
            result.payload = new List<GetRawFileFromGenerateDtoModel>();
            string pathBaseLine = Path.Combine(AppContext.BaseDirectory, "DbScripts1");
            string pathDestination = Path.Combine(AppContext.BaseDirectory, "DbScripts2");


            string content = string.Empty;
            var itemBaseLine = new GetRawFileFromGenerateDtoModel();
            try
            {
                content = await File.ReadAllTextAsync(pathBaseLine + "\\" + req.viewfileName) ?? "";
                itemBaseLine = new GetRawFileFromGenerateDtoModel();
                itemBaseLine.content = content;
                result.payload.Add(itemBaseLine);
            }
            catch (Exception)
            {
                content = string.Empty;
                itemBaseLine = new GetRawFileFromGenerateDtoModel();
                itemBaseLine.content = content;
                result.payload.Add(itemBaseLine);

            }

            try
            {
                content = await File.ReadAllTextAsync(pathDestination + "\\" + req.viewfileName) ?? "";
                itemBaseLine = new GetRawFileFromGenerateDtoModel();
                itemBaseLine.content = content;
                result.payload.Add(itemBaseLine);
            }
            catch (Exception)
            {
                content = string.Empty;
                itemBaseLine = new GetRawFileFromGenerateDtoModel();
                itemBaseLine.content = content;
                result.payload.Add(itemBaseLine);
            }
          


            return result;
        }
    }
}
