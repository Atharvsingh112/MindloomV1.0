import youtubedl from 'youtube-dl-exec';
import fs from 'fs';
import path from 'path';

/**
 * Extracts audio from a YouTube video URL and saves as MP3
 * @param youtubeUrl - URL of the YouTube video
 * @returns path to the MP3 file
 */
export async function extractYoutubeAudio(youtubeUrl: string): Promise<string> {
  // Ensure audio directory exists
  const audioDir = path.resolve('./audio');
  if (!fs.existsSync(audioDir)) {
    fs.mkdirSync(audioDir, { recursive: true });
  }

  // Output path for extracted audio
  const outputPath = path.join(audioDir, `video_audio_${Date.now()}.mp3`);

  try {
    // Run youtube-dl-exec to extract audio
    await youtubedl(youtubeUrl, {
      extractAudio: true,
      audioFormat: 'mp3',
      output: outputPath,
      noCheckCertificate: true,
    });

    return outputPath; // MP3 ready for Whisper transcription
  } catch (error) {
    console.error('Error extracting YouTube audio:', error);
    throw new Error('Failed to extract audio from YouTube video');
  }
}

