import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// ES module environment setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lazy initialization of Gemini client to prevent startup crashes if GEMINI_API_KEY is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing. Please add it to Settings > Secrets in AI Studio.');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Health and config status endpoint
  app.get('/api/status', (req, res) => {
    res.json({
      hasKey: !!process.env.GEMINI_API_KEY,
      nodeEnv: process.env.NODE_ENV || 'development',
    });
  });

  // 1. CHAT ENDPOINT (supports system directives, parameters)
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, history, systemInstruction, temperature } = req.body;
      const ai = getGeminiClient();

      // Normalize history to match content structures if provided
      const config: any = {};
      if (systemInstruction) {
        config.systemInstruction = systemInstruction;
      }
      if (typeof temperature === 'number') {
        config.temperature = temperature;
      }

      // If history is provided, use the chats API
      if (history && Array.isArray(history) && history.length > 0) {
        const chat = ai.chats.create({
          model: 'gemini-3.5-flash',
          config: config,
          history: history.map((h: any) => ({
            role: h.role === 'user' ? 'user' : 'model',
            parts: [{ text: h.parts?.[0]?.text || h.text || '' }]
          }))
        });

        const response = await chat.sendMessage({ message: message });
        res.json({ text: response.text });
      } else {
        // Simple single content generation
        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: message,
          config: config
        });
        res.json({ text: response.text });
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      res.status(500).json({ error: error.message || 'An error occurred during chat.' });
    }
  });

  // 2. PROMPT OPTIMIZER ENDPOINT
  app.post('/api/optimize-prompt', async (req, res) => {
    try {
      const { rawPrompt } = req.body;
      if (!rawPrompt || typeof rawPrompt !== 'string') {
        return res.status(400).json({ error: 'Input prompt is required' });
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are an expert prompt engineer. Your job is to take the following informal raw prompt and expand it into a high-performance, structured, clear, and comprehensive prompt that adheres to prompt engineering best practices (role, context, clear instructions, output format, examples, and constraints). Ensure that you write in a highly structured style.
        
Raw Prompt:
\"${rawPrompt}\"

Provide your output strictly in JSON format matching this schema:
{
  "optimizedPrompt": "the full highly structured optimized prompt text",
  "explanation": "brief description of what was improved (bullet points or paragraph)",
  "tips": ["tip 1", "tip 2"]
}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              optimizedPrompt: { type: Type.STRING },
              explanation: { type: Type.STRING },
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ['optimizedPrompt', 'explanation', 'tips']
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (error: any) {
      console.error('Optimization error:', error);
      res.status(500).json({ error: error.message || 'An error occurred during optimization.' });
    }
  });

  // 3. CODE HELPER ENDPOINT
  app.post('/api/code-generator', async (req, res) => {
    try {
      const { request, language, framework } = req.body;
      if (!request) {
        return res.status(400).json({ error: 'Requirement request is required' });
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Generate a production-ready, clean, well-commented code solution for this request:
Request: \"${request}\"
Programming Language: ${language || 'TypeScript'}
Framework/Libraries: ${framework || 'None/Vanilla'}

Adhere strictly to modern standards and write secure code.
Provide your response strictly in JSON format matching this schema:
{
  "title": "A short descriptive name for this solution",
  "filename": "suggested_filename_with_extension",
  "code": "the full clean source code block",
  "explanation": "concise explanation of technical choices, architecture and how to run it",
  "complexity": "Time & Space complexity analysis"
}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              filename: { type: Type.STRING },
              code: { type: Type.STRING },
              explanation: { type: Type.STRING },
              complexity: { type: Type.STRING }
            },
            required: ['title', 'filename', 'code', 'explanation', 'complexity']
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (error: any) {
      console.error('Code generation error:', error);
      res.status(500).json({ error: error.message || 'An error occurred during code generation.' });
    }
  });

  // 4. IMAGE ANALYSIS ENDPOINT
  app.post('/api/analyze-image', async (req, res) => {
    try {
      const { imageBase64, mimeType, analysisType } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: 'An image base64 encode payload is required' });
      }

      const ai = getGeminiClient();
      const imagePart = {
        inlineData: {
          mimeType: mimeType || 'image/jpeg',
          data: imageBase64,
        },
      };

      const systemPrompt = `Analyze the provided image in terms of design aesthetics, colors, layouts, and style. Keep the analysis strictly focused on user-interface design, visual design principles, color palettes and style attributes.
Provide the output strictly in a structured JSON schema:
{
  "themeName": "A descriptive name for the overall aesthetic theme of the image (e.g. Modern Retro Cyberpunk)",
  "palette": [
    {"name": "Color name or descriptor", "hex": "#HEXCODE", "usage": "e.g. Dominant primary background element"}
  ],
  "visualsDescription": "A paragraph explaining the layout, balance, visual rhythm, typography and mood of this image.",
  "extractedPatterns": ["Specific aesthetic detail/pattern 1", "Pattern 2", "Pattern 3"],
  "designRecommendations": ["UX/UI or layout action-oriented recommendation 1", "Recommendation 2"]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: { parts: [imagePart, { text: systemPrompt }] },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              themeName: { type: Type.STRING },
              palette: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    hex: { type: Type.STRING },
                    usage: { type: Type.STRING }
                  },
                  required: ['name', 'hex', 'usage']
                }
              },
              visualsDescription: { type: Type.STRING },
              extractedPatterns: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              designRecommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ['themeName', 'palette', 'visualsDescription', 'extractedPatterns', 'designRecommendations']
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (error: any) {
      console.error('Image analysis error:', error);
      res.status(500).json({ error: error.message || 'An error occurred during image analysis.' });
    }
  });

  // 5. IMAGEN GENERATION ENDPOINT (using gemini-2.5-flash-image or falling back to imagen-3.0-generate-002)
  app.post('/api/generate-image', async (req, res) => {
    try {
      const { prompt, aspectRatio, style } = req.body;
      const ai = getGeminiClient();

      let enrichedPrompt = prompt;
      if (style && style !== 'None' && style !== 'Photorealistic') {
        enrichedPrompt = `${prompt}, in details of ${style} style`;
      } else if (style === 'Photorealistic') {
        enrichedPrompt = `${prompt}, photorealistic, ultra-high definition, 8k`;
      }

      console.log('[IMAGE GENERATION] Calling gemini-2.5-flash-image with prompt:', enrichedPrompt);

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: enrichedPrompt,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio || '1:1',
          }
        },
      });

      let foundImageBase64: string | null = null;
      if (response && response.candidates && response.candidates[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData && part.inlineData.data) {
            foundImageBase64 = part.inlineData.data;
            break;
          }
        }
      }

      if (foundImageBase64) {
        const imageUrl = `data:image/png;base64,${foundImageBase64}`;
        return res.json({ imageUrl });
      }

      // If gemini-2.5-flash-image did not return an image part directly, try-catch fallback to generateImages
      console.log('[IMAGE GENERATION] Falling back to generateImages');
      const backupResponse = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: enrichedPrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: aspectRatio || '1:1',
        },
      });

      if (backupResponse.generatedImages && backupResponse.generatedImages[0]?.image?.imageBytes) {
        const base64Bytes = backupResponse.generatedImages[0].image.imageBytes;
        const imageUrl = `data:image/jpeg;base64,${base64Bytes}`;
        return res.json({ imageUrl });
      }

      throw new Error('Image generation failed to yield image parts');
    } catch (error: any) {
      console.error('Image generation error:', error);
      res.status(500).json({ error: error.message || 'An error occurred during image generation.' });
    }
  });

  // 6. VIDEO GENERATION START ENDPOINT (3-step pattern)
  app.post('/api/generate-video', async (req, res) => {
    try {
      const { prompt, resolution, aspectRatio } = req.body;
      const ai = getGeminiClient();

      console.log('[VIDEO GENERATION] Attempting veo-3.1-lite-generate-preview with prompt:', prompt);
      
      try {
        const operation = await ai.models.generateVideos({
          model: 'veo-3.1-lite-generate-preview',
          prompt: prompt || 'A cinematic aerial view',
          config: {
            numberOfVideos: 1,
            resolution: resolution || '720p',
            aspectRatio: aspectRatio || '16:9'
          }
        });

        return res.json({ 
          operationName: operation.name,
          mode: 'real'
        });
      } catch (veoError: any) {
        console.warn('[VIDEO GENERATION] Real Veo model unavailable or threw error (falling back to curated pexels):', veoError.message);
        
        // Pick custom hand-picked video clips based on keywords
        const p = (prompt || '').toLowerCase();
        let fallbackUrl = 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4';
        
        if (p.includes('waterfall') || p.includes('moss') || p.includes('nature') || p.includes('canyon') || p.includes('forest') || p.includes('mountain') || p.includes('scenic')) {
          fallbackUrl = 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-thick-green-forest-and-winding-river-42938-large.mp4';
        } else if (p.includes('city') || p.includes('cyberpunk') || p.includes('timelapse') || p.includes('traffic') || p.includes('neon') || p.includes('rain') || p.includes('street')) {
          fallbackUrl = 'https://assets.mixkit.co/videos/preview/mixkit-timelapse-of-a-futuristic-city-with-neon-lights-40092-large.mp4';
        } else if (p.includes('robot') || p.includes('glowing') || p.includes('synth') || p.includes('computer') || p.includes('chip') || p.includes('tech') || p.includes('neon') || p.includes('light')) {
          fallbackUrl = 'https://assets.mixkit.co/videos/preview/mixkit-rotating-technological-glowing-neon-sphere-40615-large.mp4';
        }

        // Return a mock operationName with fallbackUrl embedded or flagged
        return res.json({
          operationName: `fallback-operation-id-${Date.now()}`,
          mode: 'fallback',
          fallbackUrl: fallbackUrl
        });
      }
    } catch (error: any) {
      console.error('Core video start error:', error);
      res.status(500).json({ error: error.message || 'An error occurred during video creation start.' });
    }
  });

  // 7. VIDEO POLL ENDPOINT
  app.post('/api/video-status', async (req, res) => {
    try {
      const { operationName, mode } = req.body;
      if (mode === 'fallback' || (operationName && operationName.startsWith('fallback-operation'))) {
        return res.json({ done: true });
      }

      const ai = getGeminiClient();
      // Reconstruct dynamic operation class context safely
      const op: any = { name: operationName };
      const updated = await ai.operations.getVideosOperation({ operation: op });
      res.json({ done: updated.done });
    } catch (error: any) {
      console.error('Video status polling error:', error);
      res.status(500).json({ error: error.message || 'An error occurred checking video status.' });
    }
  });

  // 8. VIDEO DOWNLOAD STREAM ENDPOINT
  app.get('/api/video-download', async (req, res) => {
    try {
      const { operationName, mode, fallbackUrl } = req.query;
      
      if (mode === 'fallback' && fallbackUrl) {
        return res.redirect(fallbackUrl as string);
      }

      const ai = getGeminiClient();
      const apiKey = process.env.GEMINI_API_KEY;
      
      const op: any = { name: operationName };
      const updated = await ai.operations.getVideosOperation({ operation: op });
      const uri = updated.response?.generatedVideos?.[0]?.video?.uri;

      if (!uri) {
        throw new Error('Video URI not found on the generated operation block');
      }

      const videoRes = await fetch(uri, {
        headers: { 'x-goog-api-key': apiKey || '' },
      });

      res.setHeader('Content-Type', 'video/mp4');
      if (videoRes.body) {
        const nodeReadable = (videoRes.body as any);
        nodeReadable.pipe(res);
      } else {
        throw new Error('Video response streaming body is empty');
      }
    } catch (error: any) {
      console.error('Video download stream failure:', error);
      res.status(500).json({ error: error.message || 'An error occurred during video compilation streaming.' });
    }
  });

  // Client Routing integration: Vite as Middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files from production build directory
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`[FULLSTACK SERVER] Listening on port ${port}`);
  });
}

startServer().catch((err) => {
  console.error('[SERVER RUNTIME FAILURE]:', err);
});
