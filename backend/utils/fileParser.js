// Utility function to parse file content for reading plans

// Parse file content (supports CSV, TSV, and plain text formats)
export const parseFileContent = (content) => {
  const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
  
  // Check if it's CSV or TSV
  if (lines[0].includes(',') || lines[0].includes('\t')) {
    return parseDelimitedContent(lines);
  }
  
  // Otherwise treat as plain text with one entry per line
  return parsePlainTextContent(lines);
};

// Parse CSV/TSV content
const parseDelimitedContent = (lines) => {
  const days = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    // Split by comma or tab
    const delimiter = line.includes(',') ? ',' : '\t';
    const parts = line.split(delimiter).map(part => part.trim().replace(/^"|"$/g, ''));
    
    if (parts.length >= 2) {
      const day = {
        book: parts[0],
        chapter_start: parseInt(parts[1]) || 1,
        chapter_end: parseInt(parts[2]) || parseInt(parts[1]) || 1,
        verse_start: parts[3] ? parseInt(parts[3]) : null,
        verse_end: parts[4] ? parseInt(parts[4]) : null,
        notes: parts[5] || ''
      };
      days.push(day);
    }
  }
  
  return days;
};

// Parse plain text content
const parsePlainTextContent = (lines) => {
  const days = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    // Try to extract book and chapter info
    const match = line.match(/^([\w\s]+?)\s+(\d+)(?:[-:](\d+))?(?:\s*[-~]\s*(\d+))?(?:\s*\(([^)]+)\))?/i);
    
    if (match) {
      const day = {
        book: match[1].trim(),
        chapter_start: parseInt(match[2]) || 1,
        chapter_end: parseInt(match[4]) || parseInt(match[2]) || 1,
        verse_start: match[3] ? parseInt(match[3]) : null,
        verse_end: null,
        notes: match[5] || ''
      };
      days.push(day);
    } else {
      // Fallback: treat entire line as book name with chapter 1
      days.push({
        book: line,
        chapter_start: 1,
        chapter_end: 1,
        verse_start: null,
        verse_end: null,
        notes: ''
      });
    }
  }
  
  return days;
};