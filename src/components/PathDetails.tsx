import { useState, useEffect } from "react";
import {
  ArrowLeft,
  TrendingUp,
  BookOpen,
  MessageCircle,
  Sparkles,
  Settings,
  X,
  Leaf,
  Wifi,
  Globe,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { AIAssistant } from "./AIAssistant";
import { ModelSelector } from "./ModelSelector";
import "./PathDetails.css";
import circles from "./icons/circles.svg";
// Import the MODELS array from ModelSelector
const MODELS = [
  // Offline LM Studio Models
  {
    id: "meta-llama-3-8b-instruct",
    name: "Meta: Llama 3 8B Instruct",
    provider: "LM Studio",
    context: "131K",
    type: "offline",
    description: "Fast and efficient 8B parameter model",
  },
  {
    id: "meta-llama-3.2-3b-instruct",
    name: "Meta: Llama 3.2 3B Instruct",
    provider: "LM Studio",
    context: "131K",
    type: "offline",
    description: "Lightweight 3B model, optimized for speed",
  },
  {
    id: "qwen2.5-vl-7b-instruct",
    name: "Qwen: Qwen2.5-VL 7B Instruct",
    provider: "LM Studio",
    context: "33K",
    type: "offline",
    description: "Multimodal model with vision capabilities",
  },
  {
    id: "hermes-3-405b-instruct",
    name: "Nous: Hermes 3 405B Instruct",
    provider: "LM Studio",
    context: "131K",
    type: "offline",
    description: "Industry-standard 7.3B parameter model",
  },
  // Online OpenRouter Models
  {
    id: "meta-llama/llama-3.1-405b:free",
    name: "Meta: Llama 3.1 405B Instruct",
    provider: "OpenRouter",
    context: "131K",
    type: "online",
    description: "Free tier, 2.2B tokens",
  },
  {
    id: "google/gemini-2.0-flash-exp:free",
    name: "Google: Gemini 2.0 Flash Exp",
    provider: "OpenRouter",
    context: "1M",
    type: "online",
    description: "Free tier, 1.43B tokens",
  },
  {
    id: "openai/gpt-oss-120b:free",
    name: "OpenAI: GPT-OSS 120B",
    provider: "OpenRouter",
    context: "131K",
    type: "online",
    description: "Free tier, 1.91B tokens",
  },
  {
    id: "nvidia/nemotron-nano-12b-v2:free",
    name: "NVIDIA: Nemotron Nano 12B V2",
    provider: "OpenRouter",
    context: "128K",
    type: "online",
    description: "Free tier, 5.88B tokens",
  },
  {
    id: "deepseek/deepseek-r1-0528:free",
    name: "DeepSeek: DeepSeek R1 0528",
    provider: "OpenRouter",
    context: "164K",
    type: "online",
    description: "Free tier, 3.29B tokens",
  },
  {
    id: "mistralai/devstral-2512:free",
    name: "Mistral: Devstral 2512",
    provider: "OpenRouter",
    context: "262K",
    type: "online",
    description: "Free tier, 119B tokens",
  },
  {
    id: "google/gemma-3-27b-it:free",
    name: "Google: Gemma 3 27B IT",
    provider: "OpenRouter",
    context: "131K",
    type: "online",
    description: "Free tier, 2.65B tokens",
  },
  {
    id: "qwen/qwen-2.5-vl-7b-instruct:free",
    name: "Qwen: Qwen2.5-VL 7B Instruct",
    provider: "OpenRouter",
    context: "33K",
    type: "online",
    description: "Free tier, multimodal",
  },
  {
    id: "nvidia/nemotron-3-nano-30b-a3b:free",
    name: "NVIDIA: Nemotron 3 Nano 30B A3B",
    provider: "OpenRouter",
    context: "256K",
    type: "online",
    description: "Free tier, 10.3B tokens",
  },
  {
    id: "mistralai/mistral-7b-instruct:free",
    name: "Mistral: Mistral 7B Instruct",
    provider: "OpenRouter",
    context: "33K",
    type: "online",
    description: "Free tier, 448M tokens",
  },
];

export function PathDetails() {
  const navigate = useNavigate();
  const { selectedPath } = useAppContext();

  const [selectedNode, setSelectedNode] = useState<string>("role");
  const [showAssistant, setShowAssistant] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [selectedModel, setSelectedModel] = useState<any>({
    id: "meta-llama-3-8b-instruct",
    name: "Meta: Llama 3 8B Instruct",
    provider: "LM Studio",
    type: "offline",
  });

  const [aiDescription, setAiDescription] = useState<string>("");
  const [isLoadingDescription, setIsLoadingDescription] = useState(false);
  const [descriptionLength, setDescriptionLength] = useState<"short" | "long">(
    "short"
  );
  const [quickFacts, setQuickFacts] = useState<string>("");
  const [isLoadingFacts, setIsLoadingFacts] = useState(false);
  const [structuredData, setStructuredData] = useState<any>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const DESCRIPTION_CONFIG = {
    short: { maxTokens: 150, label: "Short" },
    long: { maxTokens: 450, label: "Long" },
  };

  // Redirect if no path selected
  if (!selectedPath) {
    navigate("/recommend");
    return null;
  }

  // Fetch AI-generated quick facts when path is selected
  useEffect(() => {
    generateQuickFacts();
  }, [selectedPath]);

  const generateQuickFacts = async () => {
    setIsLoadingFacts(true);
    try {
      // First, fetch CSV data for the career path
      let csvData = {};
      try {
        const csvResponse = await fetch("http://localhost:5001/api/skills", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            careerPath: selectedPath,
          }),
        });

        if (csvResponse.ok) {
          csvData = await csvResponse.json();
          console.log("CSV data for quick facts:", csvData);
        }
      } catch (error) {
        console.log("Failed to fetch CSV data for quick facts:", error);
      }

      const response = await fetch("http://localhost:5001/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: `Generate exactly 3 quick facts about the ${selectedPath.title} career path.  
Each fact must be one line only, with a clear, meaningful one-word heading followed by a short explanation.

The facts should focus on:
- How this career opens future opportunities
- What advanced paths or roles it can lead to
- What long-term skills or knowledge the student gains from this path

Use only the provided career data.  
Keep it informative, future-oriented, and directly related to the ${selectedPath.title} career.`,
          careerPath: selectedPath,
          csvData: csvData, // Send real CSV data to AI
          maxTokens: 100,
          model:
            selectedModel.type === "online"
              ? `openrouter:${selectedModel.id}`
              : selectedModel.id,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (errorData.isLimitError) {
          setQuickFacts(
            errorData.message ||
              "This model has reached its usage limit. Please try another model or switch to offline mode."
          );
          setIsLoadingFacts(false);
          return;
        }

        throw new Error("Failed to get quick facts");
      }

      const data = (await response.json()) as { response: string };
      setQuickFacts(data.response);
    } catch (error) {
      console.error("Error fetching quick facts:", error);
      setQuickFacts("Quick facts unavailable");
    } finally {
      setIsLoadingFacts(false);
    }
  };

  // Fetch structured data when path is selected
  useEffect(() => {
    const fetchStructuredData = async () => {
      setIsLoadingData(true);
      try {
        const response = await fetch("http://localhost:5001/api/skills", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            careerPath: selectedPath,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to get structured data");
        }

        const data = await response.json();
        console.log("Frontend received structured data:", data);
        setStructuredData(data);
      } catch (error) {
        console.error("Error fetching structured data:", error);
        setStructuredData({
          mode: "fallback",
          data: {
            Skill: ["Computer Basics", "Web Design", "Programming"],
            Education: ["Computer Science"],
            Subjects: ["Mathematics", "Programming"],
          },
        });
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchStructuredData();
  }, [selectedPath]);

  const handleNodeClick = async (nodeId: string) => {
    setSelectedNode(nodeId);
    setIsLoadingDescription(true);

    const node = selectedPath.roadmap.find((n) => n.id === nodeId);
    if (!node) return;

    // Get roadmap context
    const nodeIndex = selectedPath.roadmap.findIndex((n) => n.id === nodeId);
    const previousNodes = selectedPath.roadmap.slice(0, nodeIndex);
    const nextNodes = selectedPath.roadmap.slice(nodeIndex + 1);
    const currentNode = selectedPath.roadmap[nodeIndex];

    // Build context string
    const roadmapContext = `
Career Journey for ${selectedPath.title}:
${
  previousNodes.length > 0
    ? `Previous Steps: ${previousNodes.map((n) => n.title).join(" → ")} → `
    : ""
}**Current Step: ${currentNode.title}**${
      nextNodes.length > 0
        ? ` → Next Steps: ${nextNodes.map((n) => n.title).join(" → ")}`
        : ""
    }

Position in Journey: Step ${nodeIndex + 1} of ${selectedPath.roadmap.length}
${
  nodeIndex === 0
    ? "This is the starting point of your career journey."
    : nodeIndex === selectedPath.roadmap.length - 1
    ? "This is the final step toward your career goal."
    : `This is an intermediate step in your career progression.`
}
`;

    // Use LM Studio for unlimited AI responses
    try {
      const response = await fetch("http://localhost:5001/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message:
            descriptionLength === "short"
              ? `${roadmapContext}

Describe this career step: "${node.title}" for becoming a ${selectedPath.title}. Write 1-2 medium-sized paragraphs only. Do NOT use any headings, steps, bullet points, or numbered lists. Just provide a simple, continuous paragraph description.`
              : `${roadmapContext}

Describe this career step: "${node.title}" for becoming a ${selectedPath.title}. Use markdown formatting with **bold headings** for key terms. Structure your response with clear headings like "**Step Position**: Where you are in the journey", "**Context**: How this step fits with previous/next steps", "**Skills Required**: List of skills", "**Career Impact**: How this step helps. Use bullet points with proper formatting: • Point text (no extra line breaks). Provide detailed, structured information.`,
          careerPath: selectedPath,
          maxTokens: DESCRIPTION_CONFIG[descriptionLength].maxTokens,
          model:
            selectedModel.type === "online"
              ? `openrouter:${selectedModel.id}`
              : selectedModel.id,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (errorData.isLimitError) {
          setAiDescription(
            errorData.message ||
              "This model has reached its usage limit. Please try another model or switch to offline mode."
          );
          setIsLoadingDescription(false);
          return;
        }

        throw new Error("Failed to get AI description");
      }

      const data = (await response.json()) as { response: string };
      setAiDescription(data.response);
    } catch (error) {
      console.error("AI request failed:", error);
      // Fallback description
      setAiDescription(
        `This is the "${node.title}" step in your journey to becoming a ${selectedPath.title}. ${node.description}`
      );
    }

    setIsLoadingDescription(false);
  };

  const handleBack = () => {
    navigate("/recommend");
  };

  const handleConfirmGoal = () => {
    navigate("/final");
  };

  const selectedNodeData = selectedPath.roadmap.find(
    (n) => n.id === selectedNode
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="title-icon-container">
              <Leaf className="title-icon" />
            </div>

            <span className="header-title font-semibold text-gray-900 header-left-text font-Outfit">
              MyCareerTree
            </span>
          </div>
          {/* <button className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
            <span>MyTree</span>
          </button> */}
        </div>
      </header>

      {/* Back Button */}
      <div className="max-w-[1200px] mx-auto px-8 pt-10 pb-6">
        <button
          onClick={handleBack}
          className="text-gray-700 hover:text-gray-900 flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="font-Inter">Back to Recommendations</span>
        </button>
      </div>

      {/* Main Content */}
      <main className="max-w-[1200px] mx-auto px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Career Details */}
          <div className="lg:col-span-2">
            {/* Title Section */}
            <div className="mb-6">
              <h1 className="font-Outfit text-[32px] text-gray-900 mb-3 font-semibold">
                {selectedPath.title}
              </h1>
              <p className="font-Inter text-[15px] text-gray-600">
                {selectedPath.description}
              </p>
            </div>

            {/* Career Roadmap */}
            <div className="roadmap-container bg-white rounded-2xl border border-gray-200">
              <div className="roadmap-top flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div>
                    <img src={circles} className="icon" />
                  </div>
                  <h2 className="text-[15px] career-roadmap-title font-Outfit">
                    Career Roadmap
                  </h2>
                </div>
                <button className="text-[11px] click-nodes transition-all">
                  Click nodes for details
                </button>
              </div>
              {/* Roadmap Tree */}
              <div className="roadmap-box flex flex-col items-center space-y-4">
                {selectedPath.roadmap.map((node, index) => (
                  <div
                    key={node.id}
                    className="flex flex-col items-center w-full max-w-[280px]"
                  >
                    <button
                      onClick={() => handleNodeClick(node.id)}
                      className={`node w-full px-5 py-4 rounded-xl transition-all duration-200 ${
                        selectedNode === node.id
                          ? "bg-[#1F4A45] text-white"
                          : "bg-white border border-gray-200 text-gray-900 hover:border-gray-300"
                      }`}
                    >
                      <div
                        className={`text-[10px] font-Inter uppercase tracking-wide mb-1 node-label${
                          selectedNode === node.id
                            ? "text-[#4A9B8E]"
                            : "text-gray-500"
                        }`}
                      >
                        {node.label}
                      </div>
                      <div className="text-[15px] font-Inter font-medium node-title">
                        {node.title}
                      </div>
                    </button>

                    {/* Connector Line */}
                    {index < selectedPath.roadmap.length - 1 && (
                      <div className="w-[1px] h-6 bg-gray-300 my-2"></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            {/* Selected Node Details - Below the tree */}
            {selectedNodeData && (
              <div className="pt-6 border-t border-gray-200 ">
                <div className="bg-[#F8FAFB] rounded-xl p-5 border border-gray-200 description-box">
                  <div className="flex items-start gap-3">
                    <BookOpen className="w-4 h-4 text-[#1F4A45] mt-0.5 flex-shrink-0" />
                    <div className="flex-1 font-Outfit">
                      <h4 className="text-[13px] text-gray-900 font-semibold mb-2">
                        {selectedNodeData.title}
                      </h4>

                      {/* Description Length Selector */}
                      <div className="mb-3 font-Inter">
                        <div className="flex gap-2">
                          {(["short", "long"] as const).map((length) => (
                            <button
                              key={length}
                              onClick={() => setDescriptionLength(length)}
                              className={`px-3 py-1 text-xs font-medium rounded-full transition-all ${
                                descriptionLength === length
                                  ? "bg-[#4A9B8E] text-white"
                                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                              }`}
                            >
                              {DESCRIPTION_CONFIG[length].label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* AI-Generated Description */}
                      {isLoadingDescription ? (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="w-4 h-4 border-2 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
                          <span>Generating AI description...</span>
                        </div>
                      ) : aiDescription ? (
                        <div className="text-sm text-gray-700 leading-relaxed space-y-2 description-box">
                          {/* Original Description */}
                          <div className="pb-2">
                            <p className="text-gray-600 leading-relaxed">
                              {selectedNodeData.description}
                            </p>
                          </div>

                          {/* AI Generated Content */}
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex items-center gap-1 px-2 py-1 bg-green-100 rounded-full">
                              <Sparkles className="w-3 h-3 text-green-700" />
                              <span className="text-xs font-medium text-green-700">
                                AI
                              </span>
                            </div>
                          </div>
                          <div
                            className="whitespace-pre-wrap text-gray-800"
                            dangerouslySetInnerHTML={{
                              __html: aiDescription
                                .replace(
                                  /\*\*([^*]+)\*\*/g,
                                  "<strong>$1</strong>"
                                )
                                .replace(
                                  /^•\s*(.+)$/gm,
                                  '<div class="ml-4">• $1</div>'
                                )
                                .replace(
                                  /^\*\s*(.+)$/gm,
                                  '<div class="ml-4">• $1</div>'
                                )
                                .replace(
                                  /^\d+\.\s*(.+)$/gm,
                                  '<div class="ml-4">$1</div>'
                                )
                                .replace(/\n\n/g, '</p><p class="mt-2">')
                                .replace(/\n/g, "<br>"),
                            }}
                          ></div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {selectedNodeData.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Confirm Goal Button */}
            <div className="mt-8 font-Outfit">
              <button
                onClick={handleConfirmGoal}
                className="w-full bg-[#4A9B8E] text-white py-4 rounded-xl hover:bg-[#3d8275] transition-colors flex items-center justify-center gap-2"
              >
                <span>Confirm This as My Goal</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Right Column - Quick Facts */}
          <div className="lg:col-span-1">
            <div className="right-section bg-white rounded-2xl border border-gray-200 p-6 sticky top-8 mb-8 ">
              {/* Model Selector Section - Top */}
              <div className="mb-6">
                <h3 className="text-[15px] text-gray-900 font-semibold mb-4 font-Outfit">
                  AI Model Selection
                </h3>
                <button
                  onClick={() => setShowModelSelector(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#4A9B8E] text-white rounded-lg hover:bg-[#3d8275] transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  <span className="text-sm font-medium">Choose AI Model</span>
                </button>

                {/* Current Model Display */}
                <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500">Current Model</p>
                      <p className="text-sm font-medium text-gray-900">
                        {selectedModel.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {selectedModel.provider}
                      </p>
                    </div>
                    <div
                      className={`px-2 py-1 text-xs rounded-full ${
                        selectedModel.type === "online"
                          ? "bg-green-100 text-green-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {selectedModel.type === "online" ? "Online" : "Offline"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Line Divider */}
              <div className="border-t border-gray-200 pt-6">
                {/* Quick Facts Section - Below */}
                <div className="space-y-6 mb-6">
                  <h3 className="text-[15px] text-gray-900 font-semibold mb-4 font-Outfit">
                    Quick Facts
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1 px-2 py-1 bg-green-100 rounded-full">
                        <Sparkles className="w-3 h-3 text-green-700" />
                        <span className="text-xs font-medium text-green-700 font-Inter">
                          AI Quick Facts
                        </span>
                      </div>
                      <button
                        onClick={() => generateQuickFacts()}
                        disabled={isLoadingFacts}
                        className="font-Outfit text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        title="Reload quick facts"
                      >
                        <RefreshCw
                          className={`w-4 h-4 ${
                            isLoadingFacts ? "animate-spin" : ""
                          }`}
                        />
                      </button>
                    </div>
                    {isLoadingFacts ? (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="font-Inter w-4 h-4 border-2 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
                        <span>Generating quick facts...</span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {quickFacts
                          .split("\n")
                          .filter((fact, index) => {
                            // Filter out empty lines and context lines
                            return (
                              fact.trim() &&
                              !fact.includes(". Start:") &&
                              !fact.includes(". Goal:") &&
                              !fact.includes("Quick Facts:") &&
                              index > 0
                            );
                          })
                          .map((fact, index) => (
                            <div key={index} className="flex items-start">
                              <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                              <div
                                className="text-[13px] text-gray-700 leading-relaxed"
                                dangerouslySetInnerHTML={{
                                  __html: fact
                                    .replace(/^[\s••·\-0-9.]+/, "")
                                    .trim()
                                    .replace(
                                      /(?<!\w)\*(\w[^*]+)\*(?!\w)/g,
                                      "<br><strong>$1</strong>"
                                    )
                                    .replace(
                                      /\*\*([^*]+)\*\*/g,
                                      "<br><strong>$1</strong>"
                                    )
                                    .replace(/\s*\*/g, "")
                                    .replace(/\*\s*/g, ""),
                                }}
                              />
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Line Divider */}
                <div className="border-t border-gray-200 pt-6 mb-4">
                  {/* Structured Data Section - Always Visible */}
                  {isLoadingData ? (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="font-Inter w-4 h-4 border-2 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
                      <span>Loading career information...</span>
                    </div>
                  ) : structuredData &&
                    Object.keys(structuredData).length > 0 ? (
                    <div className="space-y-6">
                      {/* Handle CSV data structure from search_by_keyword_match */}
                      {Object.entries(structuredData).map(
                        ([category, values]) => {
                          // Skip if values is not an object or is empty
                          if (
                            typeof values !== "object" ||
                            values === null ||
                            Array.isArray(values)
                          )
                            return null;

                          return Object.entries(values).map(
                            ([subCategory, subValues]) => (
                              <div
                                key={`${category}-${subCategory}`}
                                className="m-0"
                              >
                                <h4 className="text-[13px] text-gray-800 uppercase font-normal font-Inter">
                                  <strong>
                                    {subCategory.replace(/_/g, " ")}
                                  </strong>
                                </h4>
                                <div className="space-y-4 mb-3">
                                  <div className="bg-gray-50 rounded-lg p-3">
                                    <div className="flex flex-wrap gap-2">
                                      {(Array.isArray(subValues)
                                        ? subValues
                                        : [subValues]
                                      ).map((value: string, index: number) => (
                                        <span
                                          key={index}
                                          className="font-Outfit px-3 py-1.5 bg-blue-100 text-blue-700 text-[11px] rounded-full"
                                        >
                                          {value}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )
                          );
                        }
                      )}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-600">
                      No career information available
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* AI Assistant Button */}
      <button
        onClick={() => setShowAssistant(!showAssistant)}
        className="fixed bottom-8 right-8 w-14 h-14 bg-[#1F4A45] text-white rounded-full shadow-lg hover:bg-[#163832] transition-all duration-200 flex items-center justify-center z-50"
      >
        <MessageCircle className="w-5 h-5" />
      </button>

      {/* AI Assistant Panel */}
      {showAssistant && (
        <AIAssistant
          careerPath={selectedPath}
          onClose={() => setShowAssistant(false)}
          selectedModel={selectedModel}
        />
      )}

      {/* Model Selector Panel */}
      {showModelSelector && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.7)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              padding: "0px",
              borderRadius: "15px",
              border: "3px solid red",
              maxWidth: "500px",
              width: "90%",
              maxHeight: "80vh",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: "20px",
                borderBottom: "1px solid #e5e7eb",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h2 style={{ fontSize: "18px", fontWeight: "bold", margin: 0 }}>
                Choose AI Model
              </h2>
              <button
                onClick={() => setShowModelSelector(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "5px",
                  borderRadius: "5px",
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Current Model */}
            <div
              style={{
                padding: "15px 20px",
                backgroundColor: "#f8f9fa",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <p
                style={{
                  fontSize: "12px",
                  color: "#6b7280",
                  margin: "0 0 5px 0",
                }}
              >
                Current Model
              </p>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <p style={{ fontSize: "14px", fontWeight: "600", margin: 0 }}>
                    {selectedModel.name}
                  </p>
                  <p style={{ fontSize: "12px", color: "#6b7280", margin: 0 }}>
                    {selectedModel.provider}
                  </p>
                </div>
                <div
                  style={{
                    padding: "4px 8px",
                    fontSize: "10px",
                    borderRadius: "12px",
                    backgroundColor:
                      selectedModel.type === "online" ? "#d1fae5" : "#dbeafe",
                    color:
                      selectedModel.type === "online" ? "#065f46" : "#1e40af",
                  }}
                >
                  {selectedModel.type === "online" ? "Online" : "Offline"}
                </div>
              </div>
            </div>

            {/* Models List */}
            <div
              style={{ padding: "20px", maxHeight: "400px", overflowY: "auto" }}
            >
              {/* Offline Models */}
              <div style={{ marginBottom: "20px" }}>
                <h3
                  style={{
                    fontSize: "14px",
                    fontWeight: "600",
                    margin: "0 0 10px 0",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <Wifi size={16} style={{ color: "#4A9B8E" }} />
                  Offline Models
                </h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  {MODELS.filter((m) => m.type === "offline").map((model) => (
                    <div
                      key={model.id}
                      onClick={() => {
                        setSelectedModel(model);
                        setShowModelSelector(false);
                      }}
                      style={{
                        padding: "12px",
                        border: `2px solid ${
                          selectedModel.id === model.id ? "#4A9B8E" : "#e5e7eb"
                        }`,
                        borderRadius: "8px",
                        cursor: "pointer",
                        backgroundColor:
                          selectedModel.id === model.id ? "#f0fdf4" : "white",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.borderColor = "#4A9B8E")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.borderColor =
                          selectedModel.id === model.id ? "#4A9B8E" : "#e5e7eb")
                      }
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          marginBottom: "4px",
                        }}
                      >
                        <h4
                          style={{
                            fontSize: "13px",
                            fontWeight: "500",
                            margin: 0,
                            flex: 1,
                          }}
                        >
                          {model.name}
                        </h4>
                        <span
                          style={{
                            fontSize: "10px",
                            padding: "2px 6px",
                            borderRadius: "10px",
                            backgroundColor: "#dbeafe",
                            color: "#1e40af",
                            marginLeft: "8px",
                          }}
                        >
                          Offline
                        </span>
                      </div>
                      <p
                        style={{
                          fontSize: "11px",
                          color: "#6b7280",
                          margin: "0 0 8px 0",
                        }}
                      >
                        {model.description}
                      </p>
                      <div
                        style={{
                          display: "flex",
                          gap: "12px",
                          fontSize: "10px",
                          color: "#9ca3af",
                        }}
                      >
                        <span>LM Studio</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Online Models */}
              <div>
                <h3
                  style={{
                    fontSize: "14px",
                    fontWeight: "600",
                    margin: "0 0 10px 0",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <Globe size={16} style={{ color: "#2563eb" }} />
                  Online Models
                </h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  {MODELS.filter((m) => m.type === "online").map((model) => (
                    <div
                      key={model.id}
                      onClick={() => {
                        setSelectedModel(model);
                        setShowModelSelector(false);
                      }}
                      style={{
                        padding: "12px",
                        border: `2px solid ${
                          selectedModel.id === model.id ? "#2563eb" : "#e5e7eb"
                        }`,
                        borderRadius: "8px",
                        cursor: "pointer",
                        backgroundColor:
                          selectedModel.id === model.id ? "#eff6ff" : "white",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.borderColor = "#2563eb")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.borderColor =
                          selectedModel.id === model.id ? "#2563eb" : "#e5e7eb")
                      }
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          marginBottom: "4px",
                        }}
                      >
                        <h4
                          style={{
                            fontSize: "13px",
                            fontWeight: "500",
                            margin: 0,
                            flex: 1,
                          }}
                        >
                          {model.name}
                        </h4>
                        <span
                          style={{
                            fontSize: "10px",
                            padding: "2px 6px",
                            borderRadius: "10px",
                            backgroundColor: "#d1fae5",
                            color: "#065f46",
                            marginLeft: "8px",
                          }}
                        >
                          Online
                        </span>
                      </div>
                      <p
                        style={{
                          fontSize: "11px",
                          color: "#6b7280",
                          margin: "0 0 8px 0",
                        }}
                      >
                        {model.description}
                      </p>
                      <div
                        style={{
                          display: "flex",
                          gap: "12px",
                          fontSize: "10px",
                          color: "#9ca3af",
                        }}
                      >
                        <span>OpenRouter</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="text-center py-8 text-[11px] text-gray-400">
        - developers -
      </footer>
    </div>
  );
}
