# PowerShell script to create a test app for the sticky-notes library
# Run this from the sticky-notes-ws directory

Write-Host "Creating test application for sticky-notes-lib..." -ForegroundColor Green

# Step 1: Build the library
Write-Host "`nStep 1: Building the library..." -ForegroundColor Cyan
npm run build:lib

if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed! Please fix errors and try again." -ForegroundColor Red
    exit 1
}

# Step 2: Navigate to parent directory
Write-Host "`nStep 2: Creating test Angular application..." -ForegroundColor Cyan
cd ..

# Step 3: Create new Angular app
ng new test-sticky-notes --standalone --routing=false --style=css --skip-git

if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to create Angular app!" -ForegroundColor Red
    exit 1
}

cd test-sticky-notes

# Step 4: Install the library from local path
Write-Host "`nStep 3: Installing sticky-notes-lib from local build..." -ForegroundColor Cyan
npm install ../sticky-notes-ws/dist/sticky-notes-lib

# Step 5: Install peer dependencies
Write-Host "`nStep 4: Installing peer dependencies..." -ForegroundColor Cyan
npm install primeng@19.0.0 primeicons@7.0.0 quill@2.0.0 --legacy-peer-deps

# Step 6: Create test component
Write-Host "`nStep 5: Configuring test application..." -ForegroundColor Cyan

# Update app.config.ts
$appConfig = @"
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),
    MessageService
  ]
};
"@

Set-Content -Path "src/app/app.config.ts" -Value $appConfig

# Update app.component.ts
$appComponent = @"
import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StickyNotesComponent, RequestService } from 'sticky-notes-lib';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, StickyNotesComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  recordId = 123;
  
  constructor(private requestService: RequestService) {}

  ngOnInit() {
    // Set your API base URL (update this to your actual API)
    this.requestService.setBaseUrl('http://localhost:3000');
  }
}
"@

Set-Content -Path "src/app/app.component.ts" -Value $appComponent

# Update app.component.html
$appHtml = @"
<div style="padding: 20px;">
  <h1>Testing Sticky Notes Library</h1>
  <p>Click the bookmark icon on the right to open notes!</p>
  
  <lib-sticky-notes-component
    [id]="recordId"
    [pageCode]="'TEST_PAGE'"
    [title]="'Test Notes'"
    [viewOnly]="false">
  </lib-sticky-notes-component>
</div>
"@

Set-Content -Path "src/app/app.component.html" -Value $appHtml

Write-Host "`nStep 6: Updating angular.json to include PrimeNG styles..." -ForegroundColor Cyan

# Read angular.json
$angularJson = Get-Content "angular.json" -Raw | ConvertFrom-Json

# Add styles
$styles = @(
    "node_modules/primeng/resources/themes/lara-light-blue/theme.css",
    "node_modules/primeng/resources/primeng.min.css",
    "node_modules/primeicons/primeicons.css",
    "node_modules/quill/dist/quill.snow.css",
    "src/styles.css"
)

$angularJson.projects.'test-sticky-notes'.architect.build.options.styles = $styles

# Save angular.json
$angularJson | ConvertTo-Json -Depth 100 | Set-Content "angular.json"

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "Test application created successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. cd test-sticky-notes" -ForegroundColor White
Write-Host "2. npm start" -ForegroundColor White
Write-Host "3. Open http://localhost:4200 in your browser" -ForegroundColor White
Write-Host "`nNote: You'll need a backend API running on http://localhost:3000" -ForegroundColor Yellow
Write-Host "See LOCAL-TESTING-GUIDE.md for mock server setup" -ForegroundColor Yellow
