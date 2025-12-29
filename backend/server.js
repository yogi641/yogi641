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

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});