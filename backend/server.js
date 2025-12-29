const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// LM Studio API endpoint
app.post('/api/chat', async (req, res) => {
    try {
        const { message, careerPath } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        console.log('Making LM Studio AI request for:', careerPath?.title);
        console.log('Message:', message);
        console.log('CareerPath:', JSON.stringify(careerPath, null, 2));

        // Create context for the AI about the career path
        const startNode = careerPath.roadmap[0];
        const endNode = careerPath.roadmap[careerPath.roadmap.length - 1];

        const context = `${careerPath.title}. Start: ${startNode.title}. Goal: ${endNode.title}.`;

        console.log('Context:', context);

        const requestBody = {
            model: 'mistral-7b-instruct-v0.3',
            messages: [
                {
                    role: 'user',
                    content: `${context} ${message}`
                }
            ],
            max_tokens: 40, // Reduced to absolute minimum
            temperature: 0.7
        };

        console.log('Request body:', JSON.stringify(requestBody, null, 2));

        const response = await axios.post('http://localhost:1234/v1/chat/completions', requestBody, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('LM Studio response:', JSON.stringify(response.data, null, 2));
        const aiResponse = response.data.choices[0].message.content;
        console.log('LM Studio AI Response received successfully:', aiResponse);

        res.json({ response: aiResponse });
    } catch (error) {
        console.error('Error calling LM Studio API:', error.message);
        console.error('LM Studio Response:', error.response?.data);

        // Check if it's a token limit error
        if (error.response?.data?.error?.includes('token limit')) {
            console.log('Token limit exceeded, using fallback response');
            const fallbackResponse = `This career step focuses on developing essential skills for your ${careerPath?.title || 'chosen career path'}. ${careerPath?.description || ''}`;
            res.json({ response: fallbackResponse });
            return;
        }

        // Check if LM Studio is running
        if (error.code === 'ECONNREFUSED') {
            res.status(503).json({ error: 'LM Studio is not running. Please start LM Studio and load the Mistral model.' });
        } else {
            res.status(500).json({ error: 'Failed to get AI response from LM Studio', details: error.response?.data });
        }
    }
});

// LM Studio API endpoint for detailed descriptions
app.post('/api/detailed-chat', async (req, res) => {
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
    
    Provide helpful, accurate, and encouraging responses about this career path. Be specific and practical in your advice. Give comprehensive, detailed answers with examples and actionable insights.`;

        console.log('Detailed chat context:', context);

        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: 'meta-llama/llama-3.2-3b-instruct:free',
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
            max_tokens: 800,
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

// OpenRouter API endpoint for expanding roadmap
app.post('/api/expand-roadmap', async (req, res) => {
    try {
        const { careerPath, insertBetween } = req.body;

        if (!careerPath) {
            return res.status(400).json({ error: 'Career path is required' });
        }

        const apiKey = process.env.OPENROUTER_API_KEY;
        if (!apiKey || apiKey === 'your_openrouter_api_key_here') {
            return res.status(500).json({ error: 'OpenRouter API key not configured' });
        }

        // Create context for roadmap expansion
        const context = `You are a career guidance expert specializing in ${careerPath.title}. 
    Current Career: ${careerPath.title}
    Description: ${careerPath.description}
    Current Roadmap: ${careerPath.roadmap.map(node => `${node.title} (${node.type})`).join(' → ')}
    
    Career Details:
    - Prerequisites: ${careerPath.prerequisites}
    - Skills Required: ${careerPath.skills.join(', ')}
    - Growth Potential: ${careerPath.growthPotential}
    - Tools Used: ${careerPath.tools.join(', ')}
    
    Your task: Analyze the gap between "${insertBetween.from}" and "${insertBetween.to}" and suggest 1-2 highly relevant, career-specific intermediate steps that would genuinely help someone progress in this ${careerPath.title} career.
    
    Guidelines:
    1. Be specific to ${careerPath.title} - not generic career advice
    2. Consider the skills, tools, and prerequisites mentioned
    3. Suggest practical, actionable steps that build upon previous experience
    4. Each step should logically lead to the next career milestone
    5. Focus on skill-building, certifications, projects, or experience that matters for this specific role
    
    Return ONLY a JSON array with the new nodes, each with:
    - id: unique identifier (use "ai-" prefix + descriptive name)
    - title: brief, action-oriented step name (max 3-4 words)
    - description: detailed explanation of what this step involves and why it's important for ${careerPath.title} (2-3 sentences)
    - type: one of "degree", "domain", or "role"
    
    Example format:
    [{"id": "ai-react-certification", "title": "React Certification", "description": "Complete official React certification to validate frontend skills and demonstrate expertise to employers.", "type": "domain"}]`;

        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: 'nousresearch/hermes-3-llama-3.1-405b:free',
            messages: [
                {
                    role: 'system',
                    content: context
                },
                {
                    role: 'user',
                    content: `Suggest intermediate steps between ${insertBetween.from} and ${insertBetween.to}`
                }
            ],
            max_tokens: 300,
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

        try {
            const newNodes = JSON.parse(aiResponse);
            res.json({ newNodes });
        } catch (parseError) {
            // If JSON parsing fails, return the raw text
            res.json({ newNodes: [], suggestion: aiResponse });
        }
    } catch (error) {
        console.error('Error expanding roadmap:', error.response?.data || error.message);
        res.status(500).json({ error: 'Failed to expand roadmap' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});