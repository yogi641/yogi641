import { useState, useRef, useEffect } from "react";
import { X, Send } from "lucide-react";
import { CareerPath } from "../context/AppContext";

interface AIAssistantProps {
  careerPath: CareerPath;
  onClose: () => void;
  selectedModel?: any;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  structuredData?: any; // For JSON schema responses
}

type ResponseLength = "short" | "medium" | "long";

const RESPONSE_CONFIG = {
  short: { maxTokens: 150, loadingText: "", label: "Short" },
  medium: {
    maxTokens: 300,
    loadingText: "This may take a while...",
    label: "Medium",
  },
  long: {
    maxTokens: 600,
    loadingText: "This may take a long while...",
    label: "Long",
  },
};

export function AIAssistant({
  careerPath,
  onClose,
  selectedModel,
}: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: `Hello! I'm your career counselor for the ${careerPath.title} path. 

I can help you with:
• Career options and job opportunities  
• Education requirements and courses
• Skills needed for success
• Career progression and growth
• Entrance exams and preparation
• Salary expectations and industry insights

Please feel free to ask specific questions about your ${careerPath.title} career path.

How can I assist you today?`,
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [responseLength, setResponseLength] =
    useState<ResponseLength>("medium");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputMessage,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsTyping(true);

    try {
      console.log("Sending request with model:", selectedModel);
      const modelToSend =
        selectedModel?.type === "online"
          ? `openrouter:${selectedModel.id}`
          : selectedModel?.id || "meta-llama-3-8b-instruct";
      console.log("Model being sent to backend:", modelToSend);

      // First, fetch CSV data for the career path
      let csvData = {};
      try {
        const csvResponse = await fetch("http://localhost:5001/api/skills", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            careerPath: careerPath,
          }),
        });

        if (csvResponse.ok) {
          csvData = await csvResponse.json();
          console.log("CSV data fetched:", csvData);
        }
      } catch (error) {
        console.log("Failed to fetch CSV data, proceeding without it:", error);
      }

      const response = await fetch("http://localhost:5001/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: inputMessage,
          careerPath: careerPath,
          csvData: csvData, // 🎯 Send real CSV data to AI
          maxTokens: RESPONSE_CONFIG[responseLength].maxTokens,
          model: modelToSend,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (errorData.isLimitError) {
          const isSimpleRequest = inputMessage.length < 100;
          const systemContext = isSimpleRequest
            ? `You are a helpful career counselor. The student has chosen ${
                careerPath.title
              }.

Previous conversation context:
${messages
  .slice(1)
  .map((msg) => `${msg.role}: ${msg.content}`)
  .join("\n")}

RESPONSE LENGTH RULES:
${
  responseLength === "short"
    ? "Give 3-4 complete sentences only. Be concise but complete."
    : responseLength === "medium"
    ? "Give 6-8 clear sentences with good explanation."
    : "Give a detailed explanation with examples and depth."
}

Always complete your answer. Never cut off mid-sentence.
Respond in plain text, no JSON.`
            : `You are an expert career counselor. The student has chosen ${
                careerPath.title
              }.

Previous conversation context:
${messages
  .slice(1)
  .map((msg) => `${msg.role}: ${msg.content}`)
  .join("\n")}

CAREER GUIDANCE RULES:
- Provide accurate, relevant information about ${careerPath.title}
- If ${
                careerPath.title
              } is an educational stream (like MPC, BiPC, CEC, MEC, HEC), explain what it stands for and related career options
- If ${
                careerPath.title
              } is a specific career (like Software Engineer, Doctor, Designer), provide details about that career path
- Use appropriate educational context (Indian education system when applicable)
- Focus on practical advice, skills needed, education requirements, and career prospects

RESPONSE LENGTH RULES:
${
  responseLength === "short"
    ? "Give 3-4 complete sentences only. Be concise but complete."
    : responseLength === "medium"
    ? "Give 6-8 clear sentences with good explanation."
    : "Give a detailed explanation with examples and depth."
}

Always complete your answer. Never cut off mid-sentence.

IMPORTANT: Respond in plain text only. Do NOT use JSON format. Give a direct, conversational answer.`;
          const errorMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content:
              errorData.message ||
              "This model has reached its usage limit. Please try another model or switch to offline mode.",
            structuredData: { systemContext },
          };
          setMessages((prev) => [...prev, errorMessage]);
          return;
        }

        throw new Error("Failed to get AI response");
      }

      const data = await response.json();

      // Try to parse as JSON schema response
      let structuredData = null;
      let displayContent = data.response;

      try {
        const parsed = JSON.parse(data.response);
        if (parsed.response_type && parsed.main_response) {
          structuredData = parsed;
          displayContent = parsed.main_response; // Only show the main response, not the JSON
        }
      } catch (e) {
        // Not JSON, use as plain text
        displayContent = data.response;
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: displayContent,
        structuredData: structuredData,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error getting AI response:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "Sorry, I'm having trouble connecting to the AI service right now. Please try again in a moment.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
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
          <h3 className="font-semibold font-Outfit">Career Guide</h3>
          <p className="text-xs text-gray-300">{careerPath.title}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMessages([messages[0]])}
            className="text-white hover:text-gray-200 transition-colors text-xs bg-white/10 px-2 py-1 rounded"
            title="Clear chat"
          >
            Clear
          </button>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 font-Inter">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl ${
                message.role === "user"
                  ? "bg-[#4A9B8E] text-white"
                  : "bg-gray-50 text-gray-900 border border-gray-200"
              }`}
            >
              <div
                className="text-sm whitespace-pre-wrap p-3"
                dangerouslySetInnerHTML={{
                  __html: message.content
                    .replace(
                      /(?<!\w)\*(\w[^*]+)\*(?!\w)/g,
                      "<br><strong>$1</strong>"
                    )
                    .replace(/\*\*([^*]+)\*\*/g, "<br><strong>$1</strong>")
                    .replace(/\s*\*/g, "")
                    .replace(/\*\s*/g, "")
                    .replace(/\n/g, "<br>"),
                }}
              ></div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl px-4 py-3">
              <div className="flex flex-col gap-2">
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
                {RESPONSE_CONFIG[responseLength].loadingText && (
                  <span className="text-xs text-gray-500">
                    {RESPONSE_CONFIG[responseLength].loadingText}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200">
        {/* Response Length Selector */}
        <div className="mb-3">
          <div className="flex gap-2">
            {(["short", "medium", "long"] as ResponseLength[]).map((length) => (
              <button
                key={length}
                onClick={() => setResponseLength(length)}
                className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all ${
                  responseLength === length
                    ? "bg-[#4A9B8E] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {RESPONSE_CONFIG[length].label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={
              isTyping
                ? "AI is responding..."
                : `e.g., What careers can I pursue after ${careerPath.title}?`
            }
            className="font-Inter flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-[#4A9B8E] text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isTyping}
          />
          <button
            onClick={handleSend}
            disabled={!inputMessage.trim() || isTyping}
            className="w-10 h-10 bg-[#4A9B8E] text-white rounded-full flex items-center justify-center hover:bg-[#3d8275] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
