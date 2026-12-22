import axios from "axios";

export class AudioGeneratorService {
    private readonly maxCharsPerRequest = 450;
    private apiKey: string;
    private apiUrl = process.env.FONADA_TTS_URL || "https://api.fonada.ai/tts/generate-audio-large";
    private defaultVoice = process.env.FONADA_TTS_VOICE || "Dhruv";
    private defaultLanguage = process.env.FONADA_TTS_LANGUAGE || "English";

    constructor() {
        this.apiKey = process.env.FONADA_API_KEY || "";
        if (!this.apiKey) {
            console.warn("FONADA_API_KEY not set in environment variables");
        }
    }

    /**
     * Generate audio file using FonadaLabs TTS API
     */
    async generateAudio(text: string, slideId: string): Promise<string> {
        if (!this.apiKey) {
            throw new Error("FONADA_API_KEY is missing");
        }

        const normalizedText = text.trim();
        if (!normalizedText) {
            throw new Error("Narration text is empty");
        }

        try {
            console.log(`Generating audio for slide ${slideId} (Length: ${normalizedText.length} chars)`);

            const chunks = this.splitTextIntoChunks(normalizedText, this.maxCharsPerRequest);
            console.log(`Slide ${slideId} split into ${chunks.length} chunk(s)`);

            const buffers: Buffer[] = [];
            for (let i = 0; i < chunks.length; i++) {
                if (i > 0) {
                    await new Promise((resolve) => setTimeout(resolve, 350));
                }
                const chunkBuffer = await this.requestAudioChunk(chunks[i], slideId, i + 1, chunks.length);
                buffers.push(chunkBuffer);
            }

            // MP3 streams can be concatenated frame-wise and decoded as one stream in most players.
            const mergedBuffer = Buffer.concat(buffers);
            const base64Audio = mergedBuffer.toString("base64");
            const dataUri = `data:audio/mp3;base64,${base64Audio}`;

            return dataUri;
        } catch (error: unknown) {
            console.error("Error generating audio:", error);

            if (axios.isAxiosError(error)) {
                const status = error.response?.status;
                const data = typeof error.response?.data === "string"
                    ? error.response.data
                    : JSON.stringify(error.response?.data || {});
                throw new Error(`Failed to generate audio (status: ${status || "unknown"}) via ${this.apiUrl}. Response: ${data}`);
            }

            throw new Error("Failed to generate audio");
        }
    }

    private async requestAudioChunk(
        chunkText: string,
        slideId: string,
        chunkIndex: number,
        totalChunks: number
    ): Promise<Buffer> {
        const response = await axios.post(
            this.apiUrl,
            {
                input: chunkText,
                voice: this.defaultVoice,
                language: this.defaultLanguage,
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${this.apiKey}`,
                },
                responseType: "arraybuffer",
                timeout: 30000,
            }
        );

        console.log(
            `Chunk ${chunkIndex}/${totalChunks} for ${slideId} => status ${response.status}, bytes ${response.data.length}`
        );

        return Buffer.from(response.data);
    }

    private splitTextIntoChunks(text: string, maxChars: number): string[] {
        if (text.length <= maxChars) {
            return [text];
        }

        const sentenceChunks = this.splitBySentence(text, maxChars);
        return sentenceChunks.flatMap((chunk) => {
            if (chunk.length <= maxChars) {
                return [chunk];
            }
            return this.splitByWords(chunk, maxChars);
        });
    }

    private splitBySentence(text: string, maxChars: number): string[] {
        const sentences = text
            .split(/(?<=[.!?])\s+/)
            .map((s) => s.trim())
            .filter(Boolean);

        const chunks: string[] = [];
        let current = "";

        for (const sentence of sentences) {
            if (!current) {
                current = sentence;
                continue;
            }

            const next = `${current} ${sentence}`;
            if (next.length <= maxChars) {
                current = next;
            } else {
                chunks.push(current);
                current = sentence;
            }
        }

        if (current) {
            chunks.push(current);
        }

        return chunks;
    }

    private splitByWords(text: string, maxChars: number): string[] {
        const words = text.split(/\s+/).filter(Boolean);
        const chunks: string[] = [];
        let current = "";

        for (const word of words) {
            const next = current ? `${current} ${word}` : word;
            if (next.length <= maxChars) {
                current = next;
                continue;
            }

            if (current) {
                chunks.push(current);
                current = word;
                continue;
            }

            // Hard split for a single oversized token.
            let start = 0;
            while (start < word.length) {
                chunks.push(word.slice(start, start + maxChars));
                start += maxChars;
            }
            current = "";
        }

        if (current) {
            chunks.push(current);
        }

        return chunks;
    }

    /**
   * Generate audio for multiple slides sequentially with rate limiting
   */
    async generateAudioBatch(
        slides: Array<{ slideId: string; narration: string }>
    ): Promise<Map<string, string>> {
        const audioMap = new Map<string, string>();

        for (const slide of slides) {
            try {
                // Add artificial delay to prevent rate limiting (1 second)
                await new Promise(resolve => setTimeout(resolve, 1000));

                const audioPath = await this.generateAudio(
                    slide.narration,
                    slide.slideId
                );
                audioMap.set(slide.slideId, audioPath);
            } catch (error) {
                console.error(`Failed to generate audio for ${slide.slideId}:`, error);
                // Continue with other slides even if one fails
            }
        }

        return audioMap;
    }
}

// Export singleton instance
export const audioGenerator = new AudioGeneratorService();
