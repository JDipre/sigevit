// Program.cs
using System.Text.Json.Serialization;
using Sigevit.FilesApi.DTOs;

var builder = WebApplication.CreateBuilder(args);

// Config
var basePath = builder.Configuration.GetValue<string>("Storage:BasePath")
              ?? Path.Combine(AppContext.BaseDirectory, "Uploads");
var allowedExts = builder.Configuration.GetSection("AllowedExtensions").Get<string[]>()
                  ?? new[] { ".pdf", ".jpg", ".jpeg", ".png" };
var maxFileSizeMB = builder.Configuration.GetValue<int?>("MaxFileSizeMB") ?? 50;
var maxBytes = maxFileSizeMB * 1024 * 1024;

// (Opcional) CORS
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .AllowAnyHeader().AllowAnyMethod().AllowAnyOrigin()));

var app = builder.Build();
app.UseCors();

// Endpoint
app.MapPost("/files", async (FileUploadDto input) =>
{
    if (string.IsNullOrWhiteSpace(input.Base64))
        return Results.BadRequest(new { error = "El campo 'base64' es requerido." });

    if (string.IsNullOrWhiteSpace(input.FileName))
        return Results.BadRequest(new { error = "El campo 'fileName' es requerido." });

    // Limpia prefijo dataURL si viene así
    var b64 = input.Base64;
    var commaIdx = b64.IndexOf(',');
    if (commaIdx >= 0) b64 = b64[(commaIdx + 1)..];

    byte[] bytes;
    try { bytes = Convert.FromBase64String(b64); }
    catch { return Results.BadRequest(new { error = "Base64 inválido." }); }

    if (bytes.Length == 0)
        return Results.BadRequest(new { error = "Archivo vacío." });

    if (bytes.Length > maxBytes)
        return Results.BadRequest(new { error = $"Archivo supera {maxFileSizeMB} MB." });

    var ext = Path.GetExtension(input.FileName).ToLowerInvariant();
    if (string.IsNullOrWhiteSpace(ext) || !allowedExts.Contains(ext))
        return Results.BadRequest(new { error = $"Extensión no permitida. Permitidas: {string.Join(", ", allowedExts)}" });

    var targetFolder = string.IsNullOrWhiteSpace(input.Subfolder)
        ? basePath
        : Path.Combine(basePath, input.Subfolder);

    Directory.CreateDirectory(targetFolder);

    var safeName = Path.GetFileNameWithoutExtension(input.FileName);
    var uniqueName = $"{safeName}_{Guid.NewGuid():N}{ext}";
    var fullPath = Path.Combine(targetFolder, uniqueName);

    await File.WriteAllBytesAsync(fullPath, bytes);

    return Results.Created($"/files/{uniqueName}", new
    {
        savedFile = uniqueName,
        relativePath = Path.GetRelativePath(AppContext.BaseDirectory, fullPath),
        absolutePath = Path.GetFullPath(fullPath),
        sizeBytes = bytes.Length
    });
})
.WithName("FileApi")
.Produces(StatusCodes.Status201Created)
.Produces(StatusCodes.Status400BadRequest);

// Salud
app.MapGet("/", () => "Base64 File API running");

// Ejecuta
app.Run();
