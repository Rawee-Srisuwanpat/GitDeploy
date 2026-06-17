using GitDeployWebApi.Context;
using GitDeployWebApi.Hubs;
using GitDeployWebApi.Repository.Implement;
using GitDeployWebApi.Repository.Interface;
using GitDeployWebApi.Services.Implement;
using GitDeployWebApi.Services.Interface;
using Microsoft.EntityFrameworkCore;


var builder = WebApplication.CreateBuilder(args);



// Add services to the container.
builder.Services.AddSignalR();

builder.Services.AddSingleton<IPublishFileService, PublishFileService>();
builder.Services.AddSingleton<IConnectionDbConfigService, ConnectionDbConfigService>();
builder.Services.AddSingleton<IGroupNameService, GroupNameService>();
builder.Services.AddSingleton<IGroupDetailService, GroupDetailService>();
builder.Services.AddSingleton<IScriptReplacePathService, ScriptReplacePathService>();
builder.Services.AddSingleton<IAuthenService, AuthenService>();
builder.Services.AddSingleton<IUserService, UserService>();
builder.Services.AddTransient<ICompareDbService, CompareDbService>();


builder.Services.AddTransient<IPublishFileRepository, PublishFileRepository>();
builder.Services.AddTransient<IConnectionConfigRepository, ConnectionConfigRepository>();
builder.Services.AddTransient<IGroupNameRepository, GroupNameRepository>();
builder.Services.AddTransient<IGroupDetailRepository, GroupDetailRepository>();
builder.Services.AddTransient<IScriptReplacePathRepository, ScriptReplacePathRepository>();
builder.Services.AddTransient<IAuthenRepository, AuthenRepository>();
builder.Services.AddTransient<IUserRepository, UserRepository>();



builder.Services.AddControllers();

builder.Services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", policy =>
    {
        policy
            .WithOrigins(@"https://frsmobile.summitcapital.co.th",
                            @"http://localhost:4200",
                            @"https://frsmobile-uat.summitcapital.co.th",
                             @"https://frsmobile-uat.summitcapital.co.th:9002")

            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials(); // ถ้าใช้ cookie หรือ Authorization
    });
});

builder.Services.AddDbContext<AppDbContext>(opt =>
{
    //opt.UseSqlServer(builder.Configuration.GetSection("ConnectionStrings:FieldRecordingConnection").Get<string>());
    opt.UseSqlServer(builder.Configuration.GetConnectionString("FieldRecordingConnection"));
});

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.
//if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("CorsPolicy");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.MapHub<JobHub>("/jobHub");

app.Run();
