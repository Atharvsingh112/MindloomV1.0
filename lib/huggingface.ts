// Hugging Face API client utilities

const HF_API_KEY = process.env.HF_API_KEY;
const HF_API_BASE = 'https://api-inference.huggingface.co/models';

export interface HFResponse {
  generated_text?: string;
  error?: string;
}

export async function callHuggingFaceAPI(
  model: string,
  inputs: string | object,
  options?: { wait_for_model?: boolean }
): Promise<HFResponse> {
  if (!HF_API_KEY) {
    throw new Error('HF_API_KEY is not set in environment variables');
  }

  const response = await fetch(`${HF_API_BASE}/${model}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${HF_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      inputs,
      options: {
        wait_for_model: true,
        ...options,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Hugging Face API error: ${error}`);
  }

  const data = await response.json();
  
  // Handle array responses
  if (Array.isArray(data)) {
    return data[0];
  }
  
  return data;
}

// Model-specific functions
export async function summarizeText(text: string): Promise<string> {
  const model = 'agemagician/mlong-t5-tglobal-large';
  const response = await callHuggingFaceAPI(model, text);
  
  if (response.error) {
    throw new Error(response.error);
  }
  
  return response.generated_text || text;
}

export async function generateWithMistral(prompt: string): Promise<string> {
  const model = 'mistralai/Mistral-7B-Instruct-v0.2';
  const formattedPrompt = `<s>[INST] ${prompt} [/INST]`;
  const response = await callHuggingFaceAPI(model, formattedPrompt);
  
  if (response.error) {
    throw new Error(response.error);
  }
  
  return response.generated_text || '';
}

export async function generateWithLlama(prompt: string): Promise<string> {
  const model = 'meta-llama/Llama-2-13b-chat-hf';
  const formattedPrompt = `<s>[INST] <<SYS>>\nYou are a helpful assistant.\n<</SYS>>\n\n${prompt} [/INST]`;
  const response = await callHuggingFaceAPI(model, formattedPrompt);
  
  if (response.error) {
    throw new Error(response.error);
  }
  
  return response.generated_text || '';
}

export async function transcribeAudio(audioBuffer: ArrayBuffer): Promise<string> {
  const model = 'openai/whisper-large-v3';
  
  if (!HF_API_KEY) {
    throw new Error('HF_API_KEY is not set');
  }

  // Convert ArrayBuffer to base64
  const base64Audio = Buffer.from(audioBuffer).toString('base64');
  
  const response = await fetch(`${HF_API_BASE}/${model}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${HF_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      inputs: base64Audio,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Whisper API error: ${error}`);
  }

  const data = await response.json();
  return data.text || '';
}

export async function generateEmbeddings(text: string): Promise<number[]> {
  const model = 'BAAI/bge-large-en-v1.5';
  
  if (!HF_API_KEY) {
    throw new Error('HF_API_KEY is not set');
  }

  const response = await fetch(`${HF_API_BASE}/${model}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${HF_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      inputs: text,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Embeddings API error: ${error}`);
  }

  const data = await response.json();
  return data[0] || [];
}

