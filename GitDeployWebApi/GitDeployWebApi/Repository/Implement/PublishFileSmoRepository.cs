using GitDeployWebApi.Context;
using GitDeployWebApi.Model;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace GitDeployWebApi.Repository.Implement
{
    public class PublishFileSmoRepository
    {

        public async Task<bool> ExecuteSql(string content, string file_name, PublishFileAsyncReqModel req)
        {

            var database_target_id = 0;

            var connStr = "";

            using (var conn = new SqlConnection(connStr))
            {
                var logs = new List<string>();
                conn.InfoMessage += async (sender, e) =>
                {
                    logs.Add(e.Message);
                    Console.WriteLine("SQL PRINT: " + e.Message);
                    //await _hub.Clients.Group("dev")
                    //       .SendAsync("ReceiveLog", new
                    //       {
                    //           file = file_name,
                    //           message = e.Message
                    //       });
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
                        RunBy =req.RunBy,
                    };

                    //this.Insert(queuePublish);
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
                        RunBy =req.RunBy,
                    };

                    //this.Insert(queuePublish);

                    return false;
                }

            };




        }
    }
}
