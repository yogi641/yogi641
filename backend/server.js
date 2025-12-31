const express = require('express');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// LM Studio API endpoint
app.post('/api/chat', async (req, res) => {
    try {
        const { message, careerPath, maxTokens, model } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // Career Guard Check - Allow any valid career path
        if (!careerPath || !careerPath.title) {
            throw new Error("Invalid career path detected");
        }

        console.log('Making AI request for:', careerPath.title);
        console.log('Message:', message);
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

        // System Context - let LM Studio handle Indian education system via its system prompt
        const systemContext = isSimpleRequest
            ? `You are a helpful career counselor. The student has chosen ${careerPath.title}. Please use your system prompt to provide accurate information about this career path according to the Indian education system context.

RESPONSE LENGTH RULES:
${responseLength === "short" ? "Give 3-4 complete sentences only. Be concise but complete." :
                responseLength === "medium" ? "Give 6-8 clear sentences with good explanation." :
                    "Give a detailed explanation with examples and depth."}

Always complete your answer. Never cut off mid-sentence.
Respond in plain text, no JSON.`
            : `You are an expert career counselor. The student has chosen ${careerPath.title}. Please use your system prompt to provide accurate information about this career path according to the Indian education system context.

CAREER GUIDANCE RULES:
- Provide accurate, relevant information about ${careerPath.title}
- Use your system prompt to interpret educational streams correctly (MPC, BiPC, etc.)
- Focus on practical advice, skills needed, education requirements, and career prospects
- Follow Indian education system context as defined in your system prompt

RESPONSE LENGTH RULES:
${responseLength === "short" ? "Give 3-4 complete sentences only. Be concise but complete." :
                responseLength === "medium" ? "Give 6-8 clear sentences with good explanation." :
                    "Give a detailed explanation with examples and depth."}

Always complete your answer. Never cut off mid-sentence.

IMPORTANT: Respond in plain text only. Do NOT use JSON format. Give a direct, conversational answer.
Use markdown formatting for better readability:
- Use **bold** for headings and important terms
- Use bullet points (•) for lists
- Use numbered lists (1., 2., 3.) for sequences
- Keep paragraphs short and clear`;

        // Set consistent high token limit to allow complete responses
        const autoMaxTokens = 500;

        let response;
        let aiResponse;

        if (isOnlineModel) {
            // Use OpenRouter API
            try {
                const openRouterResponse = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
                    model: selectedModel.replace('openrouter:', ''),
                    messages: [
                        { role: "system", content: systemContext },
                        { role: "user", content: message }
                    ],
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
                    messages: [
                        { role: "system", content: systemContext },
                        { role: "user", content: message }
                    ],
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

// Skills recommendation endpoint - now calls Python ML server
app.post('/api/skills', async (req, res) => {
    try {
        const { careerPath } = req.body;

        if (!careerPath || !careerPath.title) {
            return res.status(400).json({ error: 'Career path is required' });
        }

        console.log('Getting structured data for career path:', careerPath.title);

        // Call Python ML server
        const response = await axios.post('http://localhost:5001/api/recommend', {
            careerPath: careerPath
        }, {
            timeout: 10000 // 10 second timeout
        });

        if (!response.data) {
            throw new Error('No response from ML server');
        }

        console.log('Found structured data from Python ML:', response.data);

        res.json(response.data);

    } catch (error) {
        console.error('Error getting data from Python ML:', error.message);

        // Check if Python server is not running
        if (error.code === 'ECONNREFUSED') {
            console.log('Python ML server not running, using fallback data');
            res.json({
                mode: 'fallback',
                data: {
                    'Skill': ['Computer Basics', 'Web Design', 'Programming'],
                    'Education': ['Computer Science'],
                    'Subjects': ['Mathematics', 'Programming']
                }
            });
        } else {
            res.status(500).json({ error: 'Failed to get data from ML server' });
        }
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});