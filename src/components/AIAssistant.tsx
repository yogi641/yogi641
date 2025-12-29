import { useState, useRef, useEffect } from "react";
import { X, Send, Plus } from "lucide-react";
import { CareerPath } from "../context/AppContext";

interface AIAssistantProps {
  careerPath: CareerPath;
  onClose: () => void;
  onRoadmapUpdate?: (newNodes: any[]) => void;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export function AIAssistant({ careerPath, onClose, onRoadmapUpdate }: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: `Hi! I'm your career guide for the ${careerPath.title} path. I can answer questions about the education requirements, skills needed, career progression, and anything else related to this career. How can I help you today?`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input,
          careerPath: careerPath
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I\'m having trouble connecting to the AI service right now. Please try again in a moment.'
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const expandRoadmap = async () => {
    if (careerPath.roadmap.length < 2) return;

    // Pick a random gap between existing nodes
    const randomIndex = Math.floor(Math.random() * (careerPath.roadmap.length - 1));
    const fromNode = careerPath.roadmap[randomIndex];
    const toNode = careerPath.roadmap[randomIndex + 1];

    try {
      const response = await fetch('http://localhost:5000/api/expand-roadmap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          careerPath: careerPath,
          insertBetween: {
            from: fromNode.title,
            to: toNode.title
          }
        })
      });

      if (!response.ok) {
        throw new Error('Failed to expand roadmap');
      }

      const data = await response.json();
      
      if (data.newNodes && data.newNodes.length > 0) {
        const assistantMessage: Message = {
          id: (Date.now() + 2).toString(),
          role: 'assistant',
          content: `I've suggested ${data.newNodes.length} new step(s) to add between "${fromNode.title}" and "${toNode.title}":\n\n${data.newNodes.map((node: any) => `• **${node.title}**: ${node.description}`).join('\n\n')}\n\nWould you like me to add these to your roadmap?`
        };
        setMessages((prev) => [...prev, assistantMessage]);
        
        // Store the suggested nodes for potential addition
        if (onRoadmapUpdate) {
          onRoadmapUpdate(data.newNodes);
        }
      } else if (data.suggestion) {
        const assistantMessage: Message = {
          id: (Date.now() + 2).toString(),
          role: 'assistant',
          content: `Here's my suggestion for expanding your roadmap between "${fromNode.title}" and "${toNode.title}":\n\n${data.suggestion}`
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error('Error expanding roadmap:', error);
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        role: 'assistant',
        content: 'Sorry, I had trouble generating roadmap suggestions. Please try again.'
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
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
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.role === "user"
                  ? "bg-[#4A9B8E] text-white"
                  : "bg-gray-100 text-gray-900"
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
                <div
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                ></div>
                <div
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.4s" }}
                ></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200">
        {/* Expand Roadmap Button */}
        <button
          onClick={expandRoadmap}
          className="w-full mb-3 px-4 py-2 bg-[#E8F5F3] text-[#1F4A45] rounded-lg hover:bg-[#D0EAE5] transition-colors flex items-center justify-center gap-2 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>Suggest Roadmap Expansion</span>
        </button>
        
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

