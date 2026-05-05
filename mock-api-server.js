/**
 * Mock API Server for Testing Sticky Notes Library
 * 
 * This creates a simple Express server that mimics the expected API endpoints.
 * 
 * To run:
 * 1. npm install express cors
 * 2. node mock-api-server.js
 * 3. Server will run on http://localhost:3000
 */

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory data store
let notes = [];
let idCounter = 1;

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

/**
 * GET /api/notes
 * Query params: id.equals, pageCode.equals
 * Returns: Array of notes matching the criteria
 */
app.get('/api/notes', (req, res) => {
  const { 'id.equals': id, 'pageCode.equals': pageCode } = req.query;
  
  console.log(`  Filtering by id=${id}, pageCode=${pageCode}`);
  
  let filtered = notes;
  
  if (id !== undefined) {
    filtered = filtered.filter(n => n.noteId == id);
  }
  
  if (pageCode !== undefined) {
    filtered = filtered.filter(n => n.pageCode === pageCode);
  }
  
  console.log(`  Found ${filtered.length} notes`);
  res.json(filtered);
});

/**
 * POST /api/notes
 * Body: { id: number, pageCode: string, title: string, notes: string }
 * Returns: Created note object
 */
app.post('/api/notes', (req, res) => {
  const { id, pageCode, title, notes: noteContent } = req.body;
  
  if (!id || !pageCode || !title || !noteContent) {
    return res.status(400).json({ 
      error: 'Missing required fields',
      required: ['id', 'pageCode', 'title', 'notes']
    });
  }
  
  const newNote = {
    id: idCounter++,
    noteId: id,
    pageCode,
    title,
    notes: noteContent,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  notes.push(newNote);
  
  console.log(`  Created note with id=${newNote.id}`);
  res.status(201).json(newNote);
});

/**
 * PUT /api/notes/:id
 * Params: id (note database ID, not the noteId)
 * Body: { id: number, pageCode: string, title: string, notes: string }
 * Returns: Updated note object
 */
app.put('/api/notes/:id', (req, res) => {
  const noteId = parseInt(req.params.id);
  const { id, pageCode, title, notes: noteContent } = req.body;
  
  const index = notes.findIndex(n => n.id === noteId);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Note not found' });
  }
  
  notes[index] = {
    ...notes[index],
    noteId: id !== undefined ? id : notes[index].noteId,
    pageCode: pageCode || notes[index].pageCode,
    title: title || notes[index].title,
    notes: noteContent || notes[index].notes,
    updatedAt: new Date().toISOString()
  };
  
  console.log(`  Updated note with id=${noteId}`);
  res.json(notes[index]);
});

/**
 * DELETE /api/notes/:id
 * Params: id (note database ID)
 * Returns: Success message
 */
app.delete('/api/notes/:id', (req, res) => {
  const noteId = parseInt(req.params.id);
  const initialLength = notes.length;
  
  notes = notes.filter(n => n.id !== noteId);
  
  if (notes.length === initialLength) {
    return res.status(404).json({ error: 'Note not found' });
  }
  
  console.log(`  Deleted note with id=${noteId}`);
  res.json({ success: true, message: 'Note deleted successfully' });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    totalNotes: notes.length,
    uptime: process.uptime()
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// Start server
app.listen(PORT, () => {
  console.log('===========================================');
  console.log('  Mock API Server for Sticky Notes Library');
  console.log('===========================================');
  console.log(`  Server running on http://localhost:${PORT}`);
  console.log(`  Health check: http://localhost:${PORT}/health`);
  console.log('');
  console.log('  Available endpoints:');
  console.log('  - GET    /api/notes?id.equals={id}&pageCode.equals={code}');
  console.log('  - POST   /api/notes');
  console.log('  - PUT    /api/notes/:id');
  console.log('  - DELETE /api/notes/:id');
  console.log('===========================================');
  console.log('  Press Ctrl+C to stop');
  console.log('===========================================\n');
});
