import { useState } from "react";
import { X, Globe, Wifi } from "lucide-react";

interface Model {
  id: string;
  name: string;
  provider: string;
  context: string;
  type: "online" | "offline";
  description?: string;
}

interface ModelSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (model: Model) => void;
  currentModel?: Model;
}

const MODELS: Model[] = [
  // Offline LM Studio Models
  {
    id: "meta-llama-3-8b-instruct",
    name: "Meta: Llama 3 8B Instruct",
    provider: "LM Studio",
    context: "131K",
    type: "offline",
    description: "Fast and efficient 8B parameter model"
  },
  {
    id: "meta-llama-3.2-3b-instruct",
    name: "Meta: Llama 3.2 3B Instruct", 
    provider: "LM Studio",
    context: "131K",
    type: "offline",
    description: "Lightweight 3B model, optimized for speed"
  },
  {
    id: "qwen2.5-vl-7b-instruct",
    name: "Qwen: Qwen2.5-VL 7B Instruct",
    provider: "LM Studio", 
    context: "33K",
    type: "offline",
    description: "Multimodal model with vision capabilities"
  },
  {
    id: "hermes-3-405b-instruct",
    name: "Nous: Hermes 3 405B Instruct",
    provider: "LM Studio",
    context: "131K", 
    type: "offline",
    description: "Frontier-level 405B parameter model"
  },
  {
    id: "meta-llama-3.1-405b-instruct",
    name: "Meta: Llama 3.1 405B Instruct",
    provider: "LM Studio",
    context: "131K",
    type: "offline", 
    description: "Highly capable 405B parameter model"
  },
  {
    id: "mistral-7b-instruct",
    name: "Mistral: Mistral 7B Instruct",
    provider: "LM Studio",
    context: "33K",
    type: "offline",
    description: "Industry-standard 7.3B parameter model"
  },
  
  // Online OpenRouter Models
  {
    id: "meta-llama/llama-3.1-405b:free",
    name: "Meta: Llama 3.1 405B Instruct",
    provider: "OpenRouter",
    context: "131K", 
    type: "online",
    description: "Free tier, 2.2B tokens"
  },
  {
    id: "google/gemini-2.0-flash-exp:free",
    name: "Google: Gemini 2.0 Flash Exp",
    provider: "OpenRouter",
    context: "1M",
    type: "online",
    description: "Free tier, 1.43B tokens"
  },
  {
    id: "openai/gpt-oss-120b:free",
    name: "OpenAI: GPT-OSS 120B",
    provider: "OpenRouter",
    context: "131K",
    type: "online",
    description: "Free tier, 1.91B tokens"
  },
  {
    id: "nvidia/nemotron-nano-12b-v2:free",
    name: "NVIDIA: Nemotron Nano 12B V2",
    provider: "OpenRouter",
    context: "128K",
    type: "online",
    description: "Free tier, 5.88B tokens"
  },
  {
    id: "deepseek/deepseek-r1-0528:free",
    name: "DeepSeek: DeepSeek R1 0528",
    provider: "OpenRouter",
    context: "164K",
    type: "online",
    description: "Free tier, 3.29B tokens"
  },
  {
    id: "mistralai/devstral-2512:free",
    name: "Mistral: Devstral 2512",
    provider: "OpenRouter",
    context: "262K",
    type: "online",
    description: "Free tier, 119B tokens"
  },
  {
    id: "google/gemma-3-27b-it:free",
    name: "Google: Gemma 3 27B IT",
    provider: "OpenRouter",
    context: "131K",
    type: "online",
    description: "Free tier, 2.65B tokens"
  },
  {
    id: "qwen/qwen-2.5-vl-7b-instruct:free",
    name: "Qwen: Qwen2.5-VL 7B Instruct",
    provider: "OpenRouter",
    context: "33K",
    type: "online",
    description: "Free tier, multimodal"
  },
  {
    id: "nvidia/nemotron-3-nano-30b-a3b:free",
    name: "NVIDIA: Nemotron 3 Nano 30B A3B",
    provider: "OpenRouter",
    context: "256K",
    type: "online",
    description: "Free tier, 10.3B tokens"
  },
  {
    id: "mistralai/mistral-7b-instruct:free",
    name: "Mistral: Mistral 7B Instruct",
    provider: "OpenRouter",
    context: "33K",
    type: "online",
    description: "Free tier, 448M tokens"
  }
];

export function ModelSelector({ isOpen, onClose, onSelect, currentModel }: ModelSelectorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  
  console.log('ModelSelector rendering, isOpen:', isOpen);
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[70vh] overflow-hidden flex flex-col m-4">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Choose AI Model</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Test Content */}
        <div className="p-4">
          <div style={{padding: '20px', backgroundColor: 'yellow', textAlign: 'center', border: '2px solid red'}}>
            <p style={{fontSize: '18px', fontWeight: 'bold'}}>MODAL IS WORKING!</p>
            <p>Click any model below or X to close</p>
          </div>
        </div>

        {/* Simple Model List */}
        <div className="p-3 border-t">
          <div className="space-y-2">
            {MODELS.slice(0, 3).map((model) => (
              <div
                key={model.id}
                onClick={() => onSelect(model)}
                className="p-2 border rounded cursor-pointer hover:bg-gray-100"
              >
                <div className="text-sm font-medium">{model.name}</div>
                <div className="text-xs text-gray-500">{model.type}</div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Close Button */}
        <div className="p-3 border-t">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
