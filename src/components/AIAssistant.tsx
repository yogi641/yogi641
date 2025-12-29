import { useState, useRef, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import { CareerPath } from '../App';

interface AIAssistantProps {
  careerPath: CareerPath;
  onClose: () => void;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export function AIAssistant({ careerPath, onClose }: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hi! I'm your career guide for the ${careerPath.title} path. I can answer questions about the education requirements, skills needed, career progression, and anything else related to this career. How can I help you today?`
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const response = generateResponse(input, careerPath);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-8 right-8 w-96 h-[600px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col z-50">
      {/* Header */}
      <div className="bg-[#1F4A45] text-white px-6 py-4 rounded-t-2xl flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Career Guide</h3>
          <p className="text-xs text-gray-300">{careerPath.title}</p>
        </div>
        <button
          onClick={onClose}
          className="text-white hover:text-gray-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-[#4A9B8E] text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about this career..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-[#4A9B8E] text-sm"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="w-10 h-10 bg-[#4A9B8E] text-white rounded-full flex items-center justify-center hover:bg-[#3d8275] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function generateResponse(question: string, path: CareerPath): string {
  const lowerQuestion = question.toLowerCase();

  if (lowerQuestion.includes('skill') || lowerQuestion.includes('learn')) {
    return `For a ${path.title}, you'll need to develop these key skills: ${path.skills.join(', ')}. I recommend starting with the fundamentals and gradually building expertise through practice and real projects.`;
  }

  if (lowerQuestion.includes('education') || lowerQuestion.includes('degree') || lowerQuestion.includes('study')) {
    const degreeNode = path.roadmap.find(n => n.type === 'degree');
    return degreeNode
      ? `${degreeNode.description} ${path.prerequisites} is typically required to get started in this field.`
      : `The educational requirements are: ${path.prerequisites}. This foundation will prepare you for the career ahead.`;
  }

  if (lowerQuestion.includes('salary') || lowerQuestion.includes('pay') || lowerQuestion.includes('earn')) {
    return `${path.title} roles typically have strong earning potential, especially as you gain experience. Entry-level positions offer competitive salaries, and senior roles can command significantly higher compensation. The exact amount varies by location and company size.`;
  }

  if (lowerQuestion.includes('time') || lowerQuestion.includes('long') || lowerQuestion.includes('year')) {
    return `The typical journey to become a ${path.title} takes about 4-6 years, including your degree and initial experience. However, you can start working in entry-level positions even while completing your education. Career progression to senior roles usually takes 5-8 years of experience.`;
  }

  if (lowerQuestion.includes('job') || lowerQuestion.includes('opportunity') || lowerQuestion.includes('demand')) {
    return `${path.growthPotential}. The ${path.title} role is in demand across various industries. Many companies are actively hiring, and the trend shows continued growth in this field.`;
  }

  if (lowerQuestion.includes('tool') || lowerQuestion.includes('software') || lowerQuestion.includes('technology')) {
    return `You'll be working with these tools and technologies: ${path.tools.join(', ')}. It's important to gain hands-on experience with these as you progress in your career.`;
  }

  if (lowerQuestion.includes('start') || lowerQuestion.includes('begin') || lowerQuestion.includes('first step')) {
    const firstNode = path.roadmap[0];
    return `The first step is to ${firstNode.description}. This foundation is crucial for your career as a ${path.title}. Focus on building strong fundamentals during this phase.`;
  }

  // Default response
  return `That's a great question about ${path.title}! This career path involves ${path.description.toLowerCase()} You'll progress through ${path.roadmap.map(n => n.title).join(' → ')}. Is there anything specific you'd like to know more about?`;
}
