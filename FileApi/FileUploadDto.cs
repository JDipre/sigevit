namespace Sigevit.FilesApi.DTOs;

using System.Text.Json.Serialization;

public record FileUploadDto(
    string FileName,
    [property: JsonPropertyName("base64")] string Base64,
    string? Subfolder = null
);
