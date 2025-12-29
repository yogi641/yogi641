const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// OpenRouter API endpoint
app.post('/api/chat', async (req, res) => {
    try {
        const { message, careerPath } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        const apiKey = process.env.OPENROUTER_API_KEY;
        if (!apiKey || apiKey === 'your_openrouter_api_key_here') {
            return res.status(500).json({ error: 'OpenRouter API key not configured' });
        }

        // Create context for the AI about the career path
        const context = `You are a career guidance assistant specializing in ${careerPath.title}. 
    Career Description: ${careerPath.description}
    Prerequisites: ${careerPath.prerequisites}
    Skills needed: ${careerPath.skills.join(', ')}
    Growth potential: ${careerPath.growthPotential}
    Career roadmap: ${careerPath.roadmap.map(node => `${node.title}: ${node.description}`).join(' → ')}
    
    Provide helpful, accurate, and encouraging responses about this career path. Be specific and practical in your advice.`;

        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: 'nousresearch/hermes-3-llama-3.1-405b:free',
            messages: [
                {
                    role: 'system',
                    content: context
                },
                {
                    role: 'user',
                    content: message
                }
            ],
            max_tokens: 500,
            temperature: 0.7
        }, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'Career Path Assistant'
            }
        });

        const aiResponse = response.data.choices[0].message.content;

        res.json({ response: aiResponse });
    } catch (error) {
        console.error('Error calling OpenRouter API:', error.response?.data || error.message);
        if (error.response?.status === 429) {
            res.status(429).json({ error: 'Rate limit exceeded. Please try again in a moment.' });
        } else if (error.response?.status === 401) {
            res.status(401).json({ error: 'Invalid API key. Please check your OpenRouter API key.' });
        } else {
            res.status(500).json({ error: 'Failed to get AI response' });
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