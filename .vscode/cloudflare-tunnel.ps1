$cloudflared = "E:\_OPENCODE\_CLOUDFLARED-TUNNEL\cloudflared-windows-amd64.exe"

& $cloudflared tunnel --url http://localhost:3000 2>&1 |
    ForEach-Object {
        $line = $_.ToString()

        if ($line -match 'https://[a-zA-Z0-9-]+\.trycloudflare\.com') {
            $url = $Matches[0]

            Set-Clipboard -Value $url

            Write-Host ""
            Write-Host "========================================" -ForegroundColor Green
            Write-Host "  CCR WEBSITE PUBLIC URL" -ForegroundColor Green
            Write-Host "  $url" -ForegroundColor Cyan
            Write-Host "  (Copied to clipboard)" -ForegroundColor DarkGray
            Write-Host "========================================" -ForegroundColor Green
            Write-Host ""
        }

        Write-Host $line
    }
