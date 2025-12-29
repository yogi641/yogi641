import { useState } from "react";
import {
  ArrowLeft,
  TrendingUp,
  BookOpen,
  TrendingUpIcon,
  MessageCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { AIAssistant } from "./AIAssistant";

export function PathDetails() {
  const navigate = useNavigate();
  const { selectedPath } = useAppContext();

  const [selectedNode, setSelectedNode] = useState<string>("role");
  const [showAssistant, setShowAssistant] = useState(false);

  // Redirect if no path selected
  if (!selectedPath) {
    navigate("/recommend");
    return null;
  }

  const handleNodeClick = (nodeId: string) => {
    setSelectedNode(nodeId);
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
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#4A9B8E]" />
            <span className="text-gray-900">MyCareerTree</span>
          </div>
          <button className="text-xs text-gray-600 hover:text-gray-900 flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none">
              <path
                d="M6 1.5L6 10.5M10.5 6L1.5 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <span>MyTree</span>
          </button>
        </div>
      </header>

      {/* Back Button */}
      <div className="max-w-[1200px] mx-auto px-8 pt-10 pb-6">
        <button
          onClick={handleBack}
          className="text-gray-700 hover:text-gray-900 flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Recommendations</span>
        </button>
      </div>

      {/* Main Content */}
      <main className="max-w-[1200px] mx-auto px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Career Details */}
          <div className="lg:col-span-2">
            {/* Title Section */}
            <div className="mb-10">
              <h1 className="text-[32px] text-gray-900 mb-3 font-semibold">
                {selectedPath.title}
              </h1>
              <p className="text-[15px] text-gray-600">
                {selectedPath.description}
              </p>
            </div>

            {/* Career Roadmap */}
            <div className="bg-white rounded-2xl border border-gray-200 p-8">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[#4A9B8E] rounded-full"></div>
                  <h2 className="text-[15px] text-gray-900">Career Roadmap</h2>
                </div>
                <button className="text-[11px] text-gray-500 border border-gray-300 px-3 py-1.5 rounded-full hover:bg-[#E8F5F3] hover:border-[#4A9B8E] hover:text-[#4A9B8E] transition-all">
                  Click nodes for details
                </button>
              </div>

              {/* Roadmap Tree */}
              <div className="flex flex-col items-center space-y-4 mb-8">
                {selectedPath.roadmap.map((node, index) => (
                  <div
                    key={node.id}
                    className="flex flex-col items-center w-full max-w-[280px]"
                  >
                    <button
                      onClick={() => handleNodeClick(node.id)}
                      className={`w-full px-5 py-4 rounded-xl transition-all duration-200 ${
                        selectedNode === node.id
                          ? "bg-[#1F4A45] text-white"
                          : "bg-white border border-gray-200 text-gray-900 hover:border-gray-300"
                      }`}
                    >
                      <div
                        className={`text-[10px] uppercase tracking-wide mb-1 ${
                          selectedNode === node.id
                            ? "text-[#4A9B8E]"
                            : "text-gray-500"
                        }`}
                      >
                        {node.label}
                      </div>
                      <div className="text-[15px] font-medium">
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

              {/* Selected Node Details - Below the tree */}
              {selectedNodeData && (
                <div className="pt-6 border-t border-gray-200">
                  <div className="bg-[#F8FAFB] rounded-xl p-5 border border-gray-200">
                    <div className="flex items-start gap-3">
                      <BookOpen className="w-4 h-4 text-[#1F4A45] mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="text-[13px] text-gray-900 font-semibold mb-2">
                          {selectedNodeData.title}
                        </h4>
                        <p className="text-[13px] text-gray-600 leading-relaxed">
                          {selectedNodeData.description}
                        </p>
                        <div className="mt-3">
                          <div className="text-[10px] uppercase tracking-wide text-gray-500">
                            {selectedNodeData.label}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Goal Button */}
            <div className="mt-8">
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
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sticky top-8">
              <h3 className="text-[15px] text-gray-900 font-semibold mb-6">
                Quick Facts
              </h3>

              <div className="space-y-6">
                {/* Prerequisites */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-[#E8F5F3] rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-4 h-4 text-[#4A9B8E]" />
                  </div>
                  <div>
                    <h4 className="text-[13px] text-gray-900 font-medium mb-1">
                      Prerequisites
                    </h4>
                    <p className="text-[13px] text-gray-600">
                      {selectedPath.prerequisites}
                    </p>
                  </div>
                </div>

                {/* Growth Potential */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-[#E8F5F3] rounded-lg flex items-center justify-center flex-shrink-0">
                    <TrendingUpIcon className="w-4 h-4 text-[#4A9B8E]" />
                  </div>
                  <div>
                    <h4 className="text-[13px] text-gray-900 font-medium mb-1">
                      Growth Potential
                    </h4>
                    <p className="text-[13px] text-gray-600">
                      {selectedPath.growthPotential}
                    </p>
                  </div>
                </div>

                {/* Skills */}
                <div>
                  <h4 className="text-[13px] text-gray-900 font-medium mb-3">
                    Skills You'll Need
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedPath.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1.5 bg-gray-100 text-gray-700 text-[12px] rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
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
        />
      )}

      {/* Footer */}
      <footer className="text-center py-8 text-[11px] text-gray-400">
        - developers -
      </footer>
    </div>
  );
}
