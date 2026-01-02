const express = require('express');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Load custom system prompt from file
let customSystemPrompt = '';
try {
    const promptPath = path.join(__dirname, '..', 'prompt.txt');
    if (fs.existsSync(promptPath)) {
        customSystemPrompt = fs.readFileSync(promptPath, 'utf8').trim();
        console.log('Custom system prompt loaded from prompt.txt');
    } else {
        console.log('prompt.txt not found, using default system prompts');
    }
} catch (error) {
    console.log('Error loading prompt.txt:', error.message);
}

// LM Studio API endpoint
app.post('/api/chat', async (req, res) => {
    try {
        const { message, careerPath, maxTokens, model, csvData } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // Career Guard Check - Allow any valid career path
        if (!careerPath || !careerPath.title) {
            throw new Error("Invalid career path detected");
        }

        console.log('Making AI request for:', careerPath.title);
        console.log('Message:', message);
        console.log('CSV Data:', csvData ? 'Received' : 'Not received');
        console.log('Model:', model || 'meta-llama-3-8b-instruct');
        console.log('MaxTokens:', maxTokens || 500);

        // Determine if using online (OpenRouter) or offline (LM Studio)
        const isOnlineModel = model?.includes('openrouter') || false;
        const selectedModel = model || 'meta-llama-3-8b-instruct';

        // Get response length from request or default to medium
        const responseLength = maxTokens <= 150 ? "short" : maxTokens >= 450 ? "long" : "medium";

        // Check if this is a simple request (description/quick facts) or complex chat
        const isSimpleRequest = message.includes('quick facts') ||
            message.includes('Describe this career step');

        // Check if user is greeting (simple greetings only)
        const isGreeting = /^(hi|hello|hey)$/i.test(message.trim().toLowerCase());

        // Check if user is asking about career specifically
        const isCareerQuestion = /(career|job|profession|work|employment|skills|education|study|course|salary|future|path|goal|become)/i.test(message) ||
            message.includes(careerPath.title.toLowerCase());

        // System Context - use custom system prompt if loaded, otherwise use default
        const systemContext = customSystemPrompt
            ? customSystemPrompt
            : isGreeting
                ? `You are a friendly career counselor. The student has chosen ${careerPath.title}. 

RESPONSE RULES:
- Respond warmly to their greeting
- Ask them what they'd like to know about their chosen goal (${careerPath.title})
- OR suggest telling them about the skills needed for ${careerPath.title}
- Keep it conversational and engaging

RESPONSE LENGTH RULES:
${responseLength === "short" ? "Give 1-2 sentences only. Be concise but friendly." :
                    responseLength === "medium" ? "Give 3-4 sentences with good engagement." :
                        "Give 4-5 sentences with warm welcome and detailed questions."}

Always complete your answer. Never cut off mid-sentence.
Respond in plain text, no JSON.`
                : isSimpleRequest
                    ? `You are a helpful career counselor. The student has chosen ${careerPath.title}. Please use your system prompt to provide accurate information about this career path according to the Indian education system context.

${!isCareerQuestion ? "IMPORTANT: The user is NOT asking about career specifically. Give a normal, helpful reply without mentioning career details unless they explicitly ask about it." : "Focus on providing career-related information."}

RESPONSE LENGTH RULES:
${responseLength === "short" ? "Give 1 paragraph only for career topics, or 1 line for casual talk." :
                        responseLength === "medium" ? "Give clear bullet points or numbered lists for career topics, or 2-3 lines for casual talk." :
                            "Give 4-5 detailed paragraphs for career topics, or a detailed conversational reply for casual talk."}

Always complete your answer. Never cut off mid-sentence.
Respond in plain text, no JSON.`
                    : `You are an expert career counselor. The student has chosen ${careerPath.title}. Please use your system prompt to provide accurate information about this career path according to the Indian education system context.

${!isCareerQuestion ? "IMPORTANT: The user is NOT asking about career specifically. Give a normal, helpful reply without mentioning career details unless they explicitly ask about it." : "Focus on providing career-related information."}

CAREER GUIDANCE RULES:
${isCareerQuestion ? `- Provide accurate, relevant information about ${careerPath.title}
- Use your system prompt to interpret educational streams correctly (MPC, BiPC, etc.)
- Focus on practical advice, skills needed, education requirements, and career prospects
- Follow Indian education system context as defined in your system prompt` : `- Give a normal, conversational reply
- Do not force career advice unless specifically asked
- Be helpful and friendly`}

RESPONSE LENGTH RULES:
${responseLength === "short" ? "Give 1 paragraph only for career topics, or 1 line for casual talk." :
                        responseLength === "medium" ? "Give clear bullet points or numbered lists for career topics, or 2-3 lines for casual talk." :
                            "Give 4-5 detailed paragraphs for career topics, or a detailed conversational reply for casual talk."}

Always complete your answer. Never cut off mid-sentence.

IMPORTANT: Respond in plain text only. Do NOT use JSON format. Give a direct, conversational answer.
Use markdown formatting for better readability:
- Use **bold** for headings and important terms
- Use bullet points (•) for lists
- Use numbered lists (1., 2., 3.) for sequences
- Keep paragraphs short and clear`;

        // Build messages array
        const messages = [
            { role: "system", content: systemContext }
        ];

        // Add career context as separate message if using custom prompt
        if (customSystemPrompt) {
            // Format CSV data for AI
            let csvContext = "";
            if (csvData && Object.keys(csvData).length > 0) {
                csvContext = "\n\nREAL CAREER DATA FROM DATABASE:\n";
                for (const [category, data] of Object.entries(csvData)) {
                    csvContext += `\n${category.toUpperCase()}:\n`;
                    for (const [key, values] of Object.entries(data)) {
                        if (Array.isArray(values)) {
                            csvContext += `- ${key}: ${values.join(", ")}\n`;
                        }
                    }
                }
                csvContext += "\nIMPORTANT: Use this real data above instead of generic information. Be specific and accurate based on the actual data provided.";
            }

            messages.push({
                role: "system",
                content: `STUDENT CAREER INFORMATION:
- Selected Career: ${careerPath.title}
- Description: ${careerPath.description || 'No description available'}
- Education Level: ${careerPath.educationLevel || 'Not specified'}
- Prerequisites: ${careerPath.prerequisites || 'Not specified'}${csvContext}

The student has chosen "${careerPath.title}" as their career path. Reference this when responding.

RESPONSE LENGTH REQUIREMENT: ${responseLength === "short" ? "MUST be exactly 1 sentence only. No paragraphs, no bullet points, just one direct sentence answer." : responseLength === "medium" ? "MUST be 2-3 sentences for casual talk, bullet points for career topics. Moderate length." : "MUST be 4-5 detailed paragraphs for career topics, detailed conversational reply for casual talk. Long form."}

IMPORTANT: Strictly follow the response length requirement above regardless of other instructions.`
            });
        }

        messages.push({ role: "user", content: message });

        // Debug: Log the messages being sent
        console.log('Messages being sent to AI:', JSON.stringify(messages, null, 2));

        // Set token limit based on user's selection
        const autoMaxTokens = maxTokens || 500;

        let response;
        let aiResponse;

        if (isOnlineModel) {
            // Use OpenRouter API
            try {
                const openRouterResponse = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
                    model: selectedModel.replace('openrouter:', ''),
                    messages: messages,
                    max_tokens: autoMaxTokens,
                    temperature: 0.4
                }, {
                    headers: {
                        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                        'Content-Type': 'application/json'
                    }
                });
                response = openRouterResponse;
                aiResponse = response.data.choices[0].message.content;
            } catch (error) {
                console.error('OpenRouter API Error:', error.message);
                if (error.response?.status === 429) {
                    return res.status(429).json({
                        error: 'Model hit limit',
                        message: 'This model has reached its usage limit. Please try another model or switch to offline mode.',
                        isLimitError: true
                    });
                }
                throw error;
            }
        } else {
            // Use LM Studio API
            try {
                const lmStudioResponse = await axios.post('http://localhost:1234/v1/chat/completions', {
                    model: selectedModel,
                    messages: messages,
                    max_tokens: autoMaxTokens,
                    temperature: 0.4
                }, {
                    headers: { 'Content-Type': 'application/json' }
                });
                response = lmStudioResponse;
                aiResponse = response.data.choices[0].message.content;
            } catch (error) {
                console.error('LM Studio API Error:', error.message);
                if (error.code === 'ECONNREFUSED') {
                    return res.status(503).json({
                        error: 'LM Studio not running',
                        message: 'LM Studio is not running. Please start LM Studio and load the model.',
                        isConnectionError: true
                    });
                }
                throw error;
            }
        }

        console.log('AI Response received successfully:', aiResponse);

        // Send the response directly - AI is now instructed to respond in plain text only
        res.json({ response: aiResponse });

    } catch (error) {
        console.error('Error calling AI API:', error.message);

        // Check if it's a token limit error
        if (error.response?.data?.error && typeof error.response.data.error === 'string' && error.response.data.error.includes('token limit')) {
            console.log('Token limit exceeded, using fallback response');
            const fallbackResponse = `This career step focuses on developing essential skills for your ${careerPath?.title || 'chosen career path'}. ${careerPath?.description || ''}`;
            res.json({ response: fallbackResponse });
            return;
        }

        // Check if it's career guard error
        if (error.message === "Invalid career path detected") {
            res.status(400).json({ error: 'Invalid career path. Please select a valid career path.' });
            return;
        }

        res.status(500).json({ error: 'Failed to get AI response', details: error.response?.data });
    }
});

// Skills recommendation endpoint - call Python ML server
app.post('/api/skills', async (req, res) => {
    try {
        const { careerPath } = req.body;

        if (!careerPath || !careerPath.title) {
            return res.status(400).json({ error: 'Career path is required' });
        }

        console.log('Getting CSV data for career path:', careerPath.title);

        // Call Python ML server
        const response = await axios.post('http://localhost:8000/api/exact_match', {
            keyword: careerPath.title
        }, {
            timeout: 10000,
            headers: { 'Content-Type': 'application/json' }
        });

        console.log('Python server response:', response.data);
        res.json(response.data);

    } catch (error) {
        console.error('Error calling Python server:', error.message);
        res.status(500).json({ error: 'Failed to get career data' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
