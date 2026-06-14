# Waterfront Restaurant Local Server
# This script starts a lightweight HTTP server on port 8080 using built-in Windows .NET HttpListener.

$port = 8080
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")

try {
    $listener.Start()
    Write-Host "--------------------------------------------------------"
    Write-Host "Waterfront Restaurant local server started successfully!"
    Write-Host "Access the website at: http://localhost:$port/"
    Write-Host "Press Ctrl+C in this terminal to stop the server."
    Write-Host "--------------------------------------------------------"
} catch {
    Write-Error "Failed to start the server. Port $port might already be in use or requires administration privileges."
    Exit
}

$baseDir = "c:\Users\omarn\Desktop\Waterfront-Restaurant"

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $urlPath = $request.Url.LocalPath
        if ($urlPath -eq "/") {
            $urlPath = "/index.html"
        }

        # Handle URI decoding (e.g. %20 for spaces)
        $urlPath = [System.Uri]::UnescapeDataString($urlPath)

        # Resolve path
        $filePath = Join-Path $baseDir $urlPath.Replace("/", "\")
        
        # Verify the file is within the base directory to avoid path traversal
        $resolvedBaseDir = [System.IO.Path]::GetFullPath($baseDir)
        $resolvedFilePath = [System.IO.Path]::GetFullPath($filePath)

        if ($resolvedFilePath.StartsWith($resolvedBaseDir, [System.StringComparison]::OrdinalIgnoreCase)) {
            if (Test-Path $filePath -PathType Leaf) {
                # Determine Content-Type
                $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
                $contentType = switch ($ext) {
                    ".html" { "text/html; charset=utf-8" }
                    ".css"  { "text/css; charset=utf-8" }
                    ".js"   { "application/javascript; charset=utf-8" }
                    ".png"  { "image/png" }
                    ".jpg"  { "image/jpeg" }
                    ".jpeg" { "image/jpeg" }
                    ".gif"  { "image/gif" }
                    ".svg"  { "image/svg+xml" }
                    ".ico"  { "image/x-icon" }
                    ".webp" { "image/webp" }
                    default { "application/octet-stream" }
                }

                $response.ContentType = $contentType
                $bytes = [System.IO.File]::ReadAllBytes($filePath)
                $response.ContentLength64 = $bytes.Length
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            } else {
                $response.StatusCode = 404
                $bytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: The file '$urlPath' could not be found.")
                $response.ContentLength64 = $bytes.Length
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            }
        } else {
            $response.StatusCode = 403
            $bytes = [System.Text.Encoding]::UTF8.GetBytes("403 Forbidden")
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        }
        $response.Close()
    } catch {
        # Ignore errors from closed connections/cancelled requests
        if ($listener.IsListening) {
            Write-Host "Request error: $_"
        }
    }
}
