# Local Testing Guide

## Method 1: Use npm link (Easiest for Development)

This creates a symlink so changes to the library are reflected immediately.

### Step 1: Build and Link the Library

```bash
# In your library project (sticky-notes-ws)
npm run build:lib
cd dist/sticky-notes-lib
npm link
```

### Step 2: Create a Test Angular Project

```bash
# Navigate to where you want to create test project
cd ..
ng new test-sticky-notes-app --standalone
cd test-sticky-notes-app
```

### Step 3: Link the Library

```bash
# In your test project
npm link sticky-notes-lib
```

### Step 4: Install Peer Dependencies

```bash
npm install primeng@^19.0.0 primeicons@^7.0.0 quill@^2.0.0 --legacy-peer-deps
```

### Step 5: Configure the Test App

**Update `angular.json`** - Add PrimeNG styles:

```json
{
  "projects": {
    "test-sticky-notes-app": {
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

**Update `src/app/app.config.ts`**:

```typescript
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),
    MessageService
  ]
};
```

**Update `src/app/app.component.ts`**:

```typescript
import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StickyNotesComponent, RequestService } from 'sticky-notes-lib';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, StickyNotesComponent],
  template: `
    <div class="container" style="padding: 20px;">
      <h1>Testing Sticky Notes Library</h1>
      
      <lib-sticky-notes-component
        [id]="123"
        [pageCode]="'TEST_PAGE'"
        [title]="'Test Notes'"
        [viewOnly]="false">
      </lib-sticky-notes-component>
    </div>
  `
})
export class AppComponent implements OnInit {
  constructor(private requestService: RequestService) {}

  ngOnInit() {
    // Set your API base URL (or use a mock server)
    this.requestService.setBaseUrl('http://localhost:3000');
  }
}
```

### Step 6: Run the Test App

```bash
npm start
```

Navigate to `http://localhost:4200`

---

## Method 2: Install from Local Path

This installs a copy of the library (no live updates).

### In Your Test Project:

```bash
npm install D:/sticky-notes/sticky-notes-ws/dist/sticky-notes-lib
npm install primeng@^19.0.0 primeicons@^7.0.0 quill@^2.0.0 --legacy-peer-deps
```

Then configure as shown above.

---

## Method 3: Use npm pack (Most Similar to Real Install)

This creates a tarball just like npm publish would.

### Step 1: Create Package

```bash
# In sticky-notes-ws
npm run pack:lib
```

This creates `dist/sticky-notes-lib/sticky-notes-lib-1.0.0.tgz`

### Step 2: Install in Test Project

```bash
cd /path/to/test-project
npm install D:/sticky-notes/sticky-notes-ws/dist/sticky-notes-lib/sticky-notes-lib-1.0.0.tgz
npm install primeng@^19.0.0 primeicons@^7.0.0 quill@^2.0.0 --legacy-peer-deps
```

---

## Testing with a Mock API

Since the library requires a backend, you can create a simple mock server:

### Create `mock-server.js`:

```javascript
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let notes = [];
let idCounter = 1;

// Get notes
app.get('/api/notes', (req, res) => {
  const { 'id.equals': id, 'pageCode.equals': pageCode } = req.query;
  const filtered = notes.filter(n => n.id == id && n.pageCode == pageCode);
  res.json(filtered);
});

// Create note
app.post('/api/notes', (req, res) => {
  const note = { ...req.body, id: idCounter++ };
  notes.push(note);
  res.json(note);
});

// Update note
app.put('/api/notes/:id', (req, res) => {
  const index = notes.findIndex(n => n.id == req.params.id);
  if (index !== -1) {
    notes[index] = { ...notes[index], ...req.body };
    res.json(notes[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

// Delete note
app.delete('/api/notes/:id', (req, res) => {
  notes = notes.filter(n => n.id != req.params.id);
  res.json({ success: true });
});

app.listen(3000, () => console.log('Mock API running on http://localhost:3000'));
```

### Run the Mock Server:

```bash
npm install express cors
node mock-server.js
```

---

## Cleanup After Testing

### Unlink (if you used npm link):

```bash
# In test project
npm unlink sticky-notes-lib

# In library dist folder
cd D:/sticky-notes/sticky-notes-ws/dist/sticky-notes-lib
npm unlink
```

---

## Quick Test Checklist

- [ ] Library builds without errors
- [ ] Can import components in test app
- [ ] PrimeNG styles load correctly
- [ ] Can create a new note
- [ ] Can edit an existing note
- [ ] Can delete a note
- [ ] View-only mode works
- [ ] Toast messages appear
- [ ] Loading states work
- [ ] Form validation works
