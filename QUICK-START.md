# Quick Start Guide - Using Sticky Notes Library

## 🎯 For Developers Using This Library

### Step 1: Install the Library

```bash
# Install the library from local build
npm install /path/to/sticky-notes-ws/dist/sticky-notes-lib

# Or if published to npm
npm install sticky-notes-lib
```

### Step 2: Install Peer Dependencies

```bash
npm install primeng@^19.0.0 primeicons@^7.0.0 quill@^2.0.0 --legacy-peer-deps
```

### Step 3: Add Styles to Your angular.json

Add PrimeNG styles to your project:

```json
{
  "projects": {
    "your-app": {
      "architect": {
        "build": {
          "options": {
            "styles": [
              "node_modules/primeng/resources/themes/lara-light-blue/theme.css",
              "node_modules/primeng/resources/primeng.min.css",
              "node_modules/primeicons/primeicons.css",
              "node_modules/quill/dist/quill.snow.css",
              "src/styles.css"
            ]
          }
        }
      }
    }
  }
}
```

### Step 4: Provide MessageService

In your app configuration or main component:

```typescript
import { ApplicationConfig } from '@angular/core';
import { MessageService } from 'primeng/api';

export const appConfig: ApplicationConfig = {
  providers: [
    MessageService,
    // ... other providers
  ]
};
```

Or in a standalone component:

```typescript
import { Component } from '@angular/core';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-root',
  providers: [MessageService],
  // ...
})
export class AppComponent {}
```

### Step 5: Configure API Base URL

```typescript
import { Component, OnInit } from '@angular/core';
import { RequestService } from 'sticky-notes-lib';

@Component({
  selector: 'app-root',
  template: `<router-outlet></router-outlet>`
})
export class AppComponent implements OnInit {
  constructor(private requestService: RequestService) {}

  ngOnInit() {
    this.requestService.setBaseUrl('https://your-api-domain.com');
  }
}
```

### Step 6: Use the Component

```typescript
import { Component } from '@angular/core';
import { StickyNotesComponent } from 'sticky-notes-lib';

@Component({
  selector: 'app-my-page',
  standalone: true,
  imports: [StickyNotesComponent],
  template: `
    <div class="container">
      <h1>My Page</h1>
      
      <lib-sticky-notes-component
        [id]="recordId"
        [pageCode]="'MY_PAGE'"
        [title]="'Notes'"
        [viewOnly]="false">
      </lib-sticky-notes-component>
    </div>
  `
})
export class MyPageComponent {
  recordId = 12345;
}
```

## 📋 Component Inputs

| Input | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | `number` | Yes | Record ID to associate notes with |
| `pageCode` | `string` | Yes | Unique page identifier |
| `title` | `string` | No | Title for notes dialog |
| `viewOnly` | `boolean` | No | If true, notes are read-only |

## 🔌 API Endpoints Required

Your backend must implement these endpoints:

- **GET** `/api/notes?id.equals={id}&pageCode.equals={pageCode}` - Get notes
- **POST** `/api/notes` - Create note
- **PUT** `/api/notes/{id}` - Update note
- **DELETE** `/api/notes/{id}` - Delete note

### Request/Response Format

**Create/Update Request:**
```json
{
  "id": 123,
  "pageCode": "MY_PAGE",
  "title": "Note Title",
  "notes": "<p>HTML formatted content</p>"
}
```

**Get Response:**
```json
[
  {
    "id": 1,
    "pageCode": "MY_PAGE",
    "title": "Note Title",
    "notes": "<p>HTML formatted content</p>"
  }
]
```

## 🛠️ For Library Developers

### Build the Library

```bash
npm run build:lib
```

### Watch Mode

```bash
npm run build:lib:watch
```

### Create Package Tarball

```bash
npm run pack:lib
# Creates sticky-notes-lib-1.0.0.tgz in dist/sticky-notes-lib/
```

## 🔧 Troubleshooting

**Peer dependency warnings?**
```bash
npm install --legacy-peer-deps
```

**PrimeNG components not showing?**
- Check that styles are added to angular.json
- Verify MessageService is provided
- Check browser console for errors

**API calls not working?**
- Verify base URL is set with `RequestService.setBaseUrl()`
- Check network tab for API calls
- Verify API endpoints match expected format

## 📞 Need Help?

- See `SUMMARY.md` for complete overview
- See `PUBLISHING-GUIDE.md` for publishing to npm
- See `projects/sticky-notes-lib/README.md` for full documentation
