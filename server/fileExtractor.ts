import mammoth from 'mammoth';
// import * as pdfParse from 'pdf-parse'; // Temporarily disabled for build
import axios from 'axios';
import { ValidationError } from '../shared/_core/errors.js';

export async function extractTextFromFile(
  filePathOrBuffer: string | Buffer,
  fileType: 'pdf' | 'word'
): Promise<string> {
  try {
    if (fileType === 'pdf') {
      // PDF parsing temporarily disabled for build compatibility
      throw new ValidationError('PDF parsing is currently unavailable');
    } else if (fileType === 'word') {
      const buffer =
        typeof filePathOrBuffer === 'string'
          ? await axios.get(filePathOrBuffer, { responseType: 'arraybuffer' }).then((r) => r.data)
          : filePathOrBuffer;

      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    } else {
      throw new ValidationError('Unsupported file type');
    }
  } catch (error: any) {
    console.error('Error extracting text from file:', error.message);
    throw new ValidationError(`Failed to extract text from ${fileType} file`);
  }
}

export async function extractTextFromURL(url: string): Promise<string> {
  try {
    const response = await axios.get(url, { timeout: 30000 });
    
    // Simple HTML text extraction (remove tags)
    const text = response.data.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    
    return text;
  } catch (error: any) {
    console.error('Error extracting text from URL:', error.message);
    throw new ValidationError('Failed to extract text from URL');
  }
}
