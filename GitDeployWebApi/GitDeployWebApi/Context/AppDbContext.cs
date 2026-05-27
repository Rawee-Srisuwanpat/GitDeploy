using Microsoft.EntityFrameworkCore;

namespace GitDeployWebApi.Context
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
       : base(options) { }

        public virtual DbSet<git_queuePublish> git_queuePublish { get; set; }

        public virtual DbSet<git_DbGit_config> git_DbGit_config { get; set; }

        public virtual DbSet<git_GroupName> git_GroupName { get; set; }

        public virtual DbSet<git_GroupDetail> git_GroupDetail { get; set; }

        public virtual DbSet<git_script> git_script { get; set; }

        public virtual DbSet<git_M_User> git_M_User { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<git_DbGit_config>();
            modelBuilder.Entity<git_queuePublish>();
        }
    }
}
