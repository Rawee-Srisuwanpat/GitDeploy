using GitDeployWebApi.Context;
using GitDeployWebApi.Hubs;
using GitDeployWebApi.Model;
using GitDeployWebApi.Model.GetAllGroupName;
using GitDeployWebApi.Model.GetHistoryPublishedLog;
using GitDeployWebApi.Repository.Interface;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Swashbuckle.AspNetCore.SwaggerGen;
using System.Text.RegularExpressions;

namespace GitDeployWebApi.Repository.Implement
{
    public class PublishFileRepository : IPublishFileRepository
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<JobHub> _hub;
        public PublishFileRepository(AppDbContext _context , IHubContext<JobHub> hub)
        {
            this._context = _context;
            _hub = hub;
        }

        public async Task<bool> ExecuteSql(string content, string file_name, PublishFileAsyncReqModel req)
        {
            var dbConfig = _context.git_DbGit_config.First(z => z.Id.ToString() == req.databaseConStr);

            var database_target_id = dbConfig.Id;

            var connStr = dbConfig.db_conection_string;

            using (var conn = new SqlConnection(connStr))
            {
                var logs = new List<string>();
                conn.InfoMessage += async (sender, e) =>
                {
                    logs.Add(e.Message);
                    Console.WriteLine("SQL PRINT: " + e.Message);
                    await _hub.Clients.Group("dev")
                           .SendAsync("ReceiveLog", new
                           {
                               file = file_name,
                               message = e.Message
                           });
                };

                conn.FireInfoMessageEventOnUserErrors = true;
                try
                {
                    await conn.OpenAsync();
                    //var serverConnection = new Microsoft.SqlServer.Management.Common.ServerConnection(conn)
                    //{
                    //    StatementTimeout = 0 // ไม่ timeout (หรือกำหนดเป็นวินาที เช่น 300)
                    //};

                    //var server = new Microsoft.SqlServer.Management.Smo.Server(serverConnection);
                    //server.ConnectionContext.ExecuteNonQuery(content);


                    var batches = SplitSqlBatches(content);
                    int step = 1;

                    foreach (var batch in batches)
                    {
                        if (string.IsNullOrWhiteSpace(batch))
                            continue;

                        logs.Add($"---- Step {step} ----");
                        Console.WriteLine($"---- Step {step} ----");

                        try
                        {
                            using (var cmd = new SqlCommand(batch, conn))
                            {
                                cmd.CommandTimeout = 0;

                                using (var reader = await cmd.ExecuteReaderAsync())
                                {
                                    int resultSetIndex = 1;

                                    do
                                    {
                                        bool hasRows = false;

                                        while (await reader.ReadAsync())
                                        {
                                            hasRows = true;

                                            var row = new List<string>();

                                            for (int i = 0; i < reader.FieldCount; i++)
                                            {
                                                row.Add(reader[i]?.ToString());
                                            }

                                            var result = $"RESULT[{resultSetIndex}]: " + string.Join(" | ", row);
                                            logs.Add(result);
                                            Console.WriteLine(result);
                                        }

                                        if (!hasRows)
                                        {
                                            logs.Add($"RESULT[{resultSetIndex}]: Commands completed successfully.");

                                            await _hub.Clients.Group("dev")
                                              .SendAsync("ReceiveLog", new
                                              {
                                                  file = file_name,
                                                  message = "Commands completed successfully."
                                              });
                                        }

                                        resultSetIndex++;

                                    } while (await reader.NextResultAsync());
                                }
                            }
                        }
                        catch (Exception ex)
                        {
                            var err = $"ERROR at Step {step}: {ex.Message}";
                            logs.Add(err);
                            Console.WriteLine(err);

                            await _hub.Clients.Group("dev")
                                             .SendAsync("ReceiveLog", new
                                             {
                                                 file = file_name,
                                                 message = "Error in C# :" + ex.Message
                                             });

                            //throw; // ❗ หรือจะ continue ก็ได้
                        }

                        step++;
                    }


                    var queuePublish = new git_queuePublish()
                    {
                        commit_id = req.Job_id,
                        create_by = req.create_by,
                        create_date = DateTime.Now,
                        desc = string.Join("\n", logs), // เก็บ PRINT log
                        database_target_id = database_target_id,
                        group_id = req.trans_id,
                        name = file_name,
                        status = "Done",
                        update_by = req.create_by,
                        update_date = DateTime.Now,
                        RunBy = req.RunBy
                    };

                    long id = this.Insert(queuePublish);
                    return true;
                }
                catch (Exception ex)
                {

                    var queuePublish = new git_queuePublish()
                    {
                        commit_id = req.Job_id,
                        create_by = req.create_by,
                        create_date = DateTime.Now,
                        desc = ex.ToString(),
                        database_target_id = database_target_id,
                        group_id = req.trans_id,
                        name = file_name,
                        status = "Fail",
                        update_by = req.create_by,
                        update_date = DateTime.Now,
                        RunBy = req.RunBy,
                    };

                    long id = this.Insert(queuePublish);

                    return false;
                }

            };

            

           
        }


        public async Task<(bool,long)> ExecuteSqlSmo(string content, string file_name, PublishFileAsyncReqModel req)
        {

            var dbConfig = _context.git_DbGit_config.First(z => z.Id.ToString() == req.databaseConStr);

            var database_target_id = dbConfig.Id;

            var connStr = dbConfig.db_conection_string;

            using (var conn = new SqlConnection(connStr))
            {
                var logs = new List<string>();
                conn.InfoMessage += async (sender, e) =>
                {
                    logs.Add(e.Message);
                    Console.WriteLine("SQL PRINT: " + e.Message);
                    await _hub.Clients.Group("dev")
                           .SendAsync("ReceiveLog", new
                           {
                               file = file_name,
                               message = e.Message
                           });
                };

                conn.FireInfoMessageEventOnUserErrors = true;
                try
                {
                    await conn.OpenAsync();
                    var serverConnection = new Microsoft.SqlServer.Management.Common.ServerConnection(conn)
                    {
                        StatementTimeout = 0 // ไม่ timeout (หรือกำหนดเป็นวินาที เช่น 300)
                    };

                    var server = new Microsoft.SqlServer.Management.Smo.Server(serverConnection);
                    server.ConnectionContext.ExecuteNonQuery(content);

                    await _hub.Clients.Group("dev")
                         .SendAsync("ReceiveLog", new
                         {
                             file = file_name,
                             message = @"<br>Completion time: " + DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss")
                         });



                    var queuePublish = new git_queuePublish()
                    {
                        commit_id = req.Job_id,
                        create_by = req.create_by,
                        create_date = DateTime.Now,
                        desc = string.Join("\n", logs), // เก็บ PRINT log
                        database_target_id = database_target_id,
                        group_id = req.trans_id,
                        name = file_name,
                        status = "Done",
                        update_by = req.create_by,
                        update_date = DateTime.Now,
                        RunBy = req.RunBy,

                    };

                    long id = this.Insert(queuePublish);


                    return (true,id);
                }
                catch (Exception ex)
                {

                    var queuePublish = new git_queuePublish()
                    {
                        commit_id = req.Job_id,
                        create_by = req.create_by,
                        create_date = DateTime.Now,
                        desc = ex.ToString(),
                        database_target_id = database_target_id,
                        group_id = req.trans_id,
                        name = file_name,
                        status = "Fail",
                        update_by = req.create_by,
                        update_date = DateTime.Now,
                        RunBy = req.RunBy,
                    };

                    long id = this.Insert(queuePublish);

                    return (false,id);
                }

            };




        }

        private List<string> SplitSqlBatches(string script)
        {
            var batches = new List<string>();

            var parts = Regex.Split(
                script,
                @"^\s*GO\s*$", // 👈 แยกเฉพาะบรรทัดที่เป็น GO
                RegexOptions.Multiline | RegexOptions.IgnoreCase
            );

            foreach (var part in parts)
            {
                if (!string.IsNullOrWhiteSpace(part))
                {
                    batches.Add(part.Trim());
                }
            }

            return batches;
        }

        int IPublishFileRepository.Delete()
        {
            throw new NotImplementedException();
        }

        async Task<List<GetHistoryPublishedLogDtoModel>> IPublishFileRepository.GetAll()
        {
            //var result =  await _context.git_queuePublish.Select(z => new GetHistoryPublishedLogDtoModel
            // {
            //    Id = z.Id,
            //    name = z.name,
            //    status = z.status,
            //    desc = z.desc,
            //    commit_id = z.commit_id,
            //    database_target_id = z.database_target_id,
            //    group_id = z.group_id,
            //    create_date = z.create_date,
            //    create_by = z.create_by,
            //    update_by = z.update_by,
            //    update_date = z.update_date
            //}).ToListAsync();

            var result = await (
                from q in _context.git_queuePublish
                join c in _context.git_DbGit_config
                    on q.database_target_id equals c.Id   // ปรับ field ให้ตรงจริง
                select new GetHistoryPublishedLogDtoModel
                {
                    Id = q.Id,
                    name = q.name,
                    status = q.status,
                    desc = q.desc,
                    commit_id = q.commit_id,
                    database_target_id = q.database_target_id,
                    group_id = q.group_id,
                    create_date = q.create_date,
                    create_by = q.create_by,
                    update_by = q.update_by,
                    update_date = q.update_date,

                    database_target_name = c.db_name,

                    RunBy = q.RunBy,
                    start_time = q.start_time,
                    end_time = q.end_time,
                    spent_time = q.spent_time


                }
            ).ToListAsync();
            return result;
        }

        public long Insert(git_queuePublish queuePublish)
        {
            _context.Add(queuePublish);
            _context.SaveChanges();
            return queuePublish.Id;
        }

        int IPublishFileRepository.Update(long cur_id, Model.FileStatus file)
        {
            var item = _context.git_queuePublish.FirstOrDefault(x => x.Id == cur_id);

            if (item != null)
            {
                item.start_time = file.StratTime;
                item.end_time = file.EndTime;
                item.spent_time = file.SpentTime;

                _context.SaveChanges();
            }
            return 0;
        }

        public async Task<List<GetConnectionDtoModel>> GetConnectionString()
        {
            var result = new List<GetConnectionDtoModel> ();

            string s = _context.Database.GetConnectionString();


            result = await _context.git_DbGit_config
                .AsNoTracking()
                .Where(x => x.IsActive == 1)
                .Select(z => new GetConnectionDtoModel
            {
                Id = z.Id,
                Name = z.db_name,
                ConnectionStr = z.db_conection_string
                
            }).ToListAsync();
            return result;
        }

        //public async Task<List<GetAllGroupNameDtoModel>> GetAllGroupName()
        //{
        //    var result = new List<GetAllGroupNameDtoModel>();

        //    string s = _context.Database.GetConnectionString();


        //    result = await _context.git_GroupName
        //        .AsNoTracking()
        //        //.Where(x => x.is_active == 1)
        //        .Select(z => new GetAllGroupNameDtoModel
        //        {
        //            id = z.id,
        //            group_name = z.group_name,
        //           is_active = z.is_delete,
        //           create_date = z.create_date,
        //           create_by =  z.create_by,
        //           update_by = z.update_by,
        //           update_date = z.update_date,

        //        }).ToListAsync();
        //    return result;
        //}
    }
}
