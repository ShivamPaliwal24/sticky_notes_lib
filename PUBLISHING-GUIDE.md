# Publishing Guide for Sticky Notes Library

## Changes Made

Your Angular library has been prepared for publication with the following updates:

### 1. **Public API Exports** (`projects/sticky-notes-lib/src/public-api.ts`)
   - Now exports `StickyNotesComponent` (main component)
   - Exports all services: `CommonService`, `CommonMessageService`, `Loading`, `RequestService`, `StickynotesService`
   - Exports utility functions like `noWhitespaceValidator`

### 2. **Package Metadata** (`projects/sticky-notes-lib/package.json`)
   - Updated to version 1.0.0
   - Added description, keywords, author, license (MIT)
   - Added repository and homepage URLs (you need to update these)
   - Added all peer dependencies including `@angular/forms` and `rxjs`

### 3. **Build Scripts** (`package.json`)
   - `npm run build:lib` - Build the library
   - `npm run build:lib:watch` - Build and watch for changes
   - `npm run pack:lib` - Build and create an npm package tarball

### 4. **Documentation** (`projects/sticky-notes-lib/README.md`)
   - Complete usage guide with examples
   - API endpoint documentation
   - Installation instructions
   - Service documentation

## Important: PrimeNG Dependencies

This library uses PrimeNG components. Before building, you need to install PrimeNG and its dependencies:

```bash
npm install primeng@^19.0.0 primeicons@^7.0.0 quill@^2.0.0 --save-dev
```

These are listed as peer dependencies, meaning consuming applications must also install them.

## Before Publishing

### Step 1: Update Package Metadata

Edit `projects/sticky-notes-lib/package.json` and update:

```json
{
  "name": "sticky-notes-lib",  // Change this if publishing to npm (must be unique)
  "author": "Your Name <your.email@example.com>",  // Your info
  "repository": {
    "type": "git",
    "url": "https://github.com/yourusername/sticky-notes-lib.git"  // Your repo
  },
  "bugs": {
    "url": "https://github.com/yourusername/sticky-notes-lib/issues"  // Your repo
  },
  "homepage": "https://github.com/yourusername/sticky-notes-lib#readme"  // Your repo
}
```

### Step 2: Choose Publishing Method

You have three options:

#### Option A: Publish to NPM (Public)
1. Create an npm account at https://www.npmjs.com/signup
2. Login via CLI: `npm login`
3. Build: `npm run build:lib`
4. Navigate to dist: `cd dist/sticky-notes-lib`
5. Publish: `npm publish`

#### Option B: Publish to NPM (Private/Scoped)
1. Use a scoped package name: `@your-org/sticky-notes-lib` in package.json
2. Build: `npm run build:lib`
3. Navigate to dist: `cd dist/sticky-notes-lib`
4. Publish: `npm publish --access public` (or `--access restricted` for private)

#### Option C: Use Locally or Via Git
1. Build: `npm run build:lib`
2. Create tarball: `npm run pack:lib`
3. In other projects, install via:
   - Local path: `npm install ../path/to/dist/sticky-notes-lib`
   - Tarball: `npm install /path/to/sticky-notes-lib-1.0.0.tgz`
   - Git: `npm install git+https://github.com/yourusername/sticky-notes-lib.git`

## How to Use in Another Project

### Installation

First, install the required peer dependencies:

```bash
npm install @angular/common@^21.2.0 @angular/core@^21.2.0 @angular/forms@^21.2.0
npm install primeng@^19.0.0 primeicons@^7.0.0 quill@^2.0.0
npm install rxjs@^7.8.0
```

Then install the library:

```bash
# If published to npm
npm install sticky-notes-lib

# Or from local build
npm install /path/to/dist/sticky-notes-lib

# Or from tarball
npm install /path/to/sticky-notes-lib-1.0.0.tgz
```

### Usage Example

```typescript
import { Component, OnInit } from '@angular/core';
import { StickyNotesComponent, RequestService } from 'sticky-notes-lib';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [StickyNotesComponent],
  template: `
    <lib-sticky-notes-component
      [id]="recordId"
      [pageCode]="'MY_PAGE'"
      [title]="'Notes'"
      [viewOnly]="false">
    </lib-sticky-notes-component>
  `
})
export class ExampleComponent implements OnInit {
  recordId = 123;

  constructor(private requestService: RequestService) {}

  ngOnInit() {
    // Configure API base URL
    this.requestService.setBaseUrl('https://your-api.com');
  }
}
```

## Next Steps

1. ✅ Review and update package.json metadata (author, repo URLs)
2. ✅ Decide on package name (must be unique on npm if publishing publicly)
3. ✅ Build the library: `npm run build:lib`
4. ✅ Test the build in another Angular project
5. ✅ Publish using one of the methods above

## Testing Before Publishing

Create a test Angular project and install your library locally:

```bash
# In your library project
npm run build:lib

# In a test project
npm install /path/to/sticky-notes-ws/dist/sticky-notes-lib

# Then import and use the component
```

## Versioning

When updating the library:
1. Update version in `projects/sticky-notes-lib/package.json`
2. Rebuild: `npm run build:lib`
3. Republish

Follow semantic versioning:
- MAJOR: Breaking changes (2.0.0)
- MINOR: New features, backward compatible (1.1.0)
- PATCH: Bug fixes (1.0.1)
