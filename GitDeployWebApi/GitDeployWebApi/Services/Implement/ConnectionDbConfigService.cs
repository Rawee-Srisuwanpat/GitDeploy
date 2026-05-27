using GitDeployWebApi.Context;
using GitDeployWebApi.Model;
using GitDeployWebApi.Model.ConnectionDbConfig;
using GitDeployWebApi.Repository.Interface;
using GitDeployWebApi.Services.Interface;

namespace GitDeployWebApi.Services.Implement
{
    public class ConnectionDbConfigService : IConnectionDbConfigService
    {

        private readonly IServiceScopeFactory _scopeFactory;

        public ConnectionDbConfigService(IServiceScopeFactory scopeFactory)
        {
            _scopeFactory = scopeFactory;
        }


        public async Task<int> Delete(long id)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IConnectionConfigRepository>();

            
            var result = await repo.Delete(id);
            return result;
        }

        public Task<List<GetConnectionDtoModel>> GetAll()
        {
            throw new NotImplementedException();
        }

        public async Task<int> Insert(ConnectionDbConfigReqModel req)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IConnectionConfigRepository>();

            var existing =  repo.GetAll().Result.Where(z => z.Name == req.db_name).ToList();

            if ((existing != null ) && (existing.Count > 0))
            {
                throw new Exception("Database name already exists");
            }


            var itemAdd = new git_DbGit_config()
            {
                db_name = req.db_name,
                db_conection_string = req.db_conection_string,
                IsActive = 1,
                create_date = DateTime.Now,
                update_date = DateTime.Now,
                create_by = req.create_by,
                update_by = req.create_by,
            };


            var result = await repo.Insert(itemAdd);
            return result;
        }

        public async Task<int> Update(ConnectionDbConfigReqModel req)
        {
            using var scope = _scopeFactory.CreateScope();
            var repo = scope.ServiceProvider.GetRequiredService<IConnectionConfigRepository>();


            var existing = repo.GetAll().Result.Where(z => z.Id != req.id && z.Name == req.db_name).ToList();
            if (existing.Count > 0)
            {
                throw new Exception("Database name Duplicate");
            }

            existing = repo.GetAll().Result.Where(z => z.Id == req.id).ToList();

            if ((existing == null) || (existing.Count == 0))
            {
                throw new Exception("Database name not exists");
            }

           

            var itemAdd = new git_DbGit_config()
            {
                Id = req.id,
                db_name = req.db_name,
                db_conection_string = req.db_conection_string,
                IsActive = 1,
                create_date = DateTime.Now,
                update_date = DateTime.Now,
                create_by = req.create_by,
                update_by = req.create_by,
            };


            var result = await repo.Update(itemAdd);
            return result;
        }
    }
}
