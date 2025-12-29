import { useState, useEffect } from "react";
import { ArrowLeft, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { TreeNode, loadTreeData, getAllLeafNodes } from "../utils/treeUtils";

interface NavigationState {
  currentNode: TreeNode;
  pathHistory: string[];
  nodeHistory: TreeNode[];
}

export function QuestionFlow() {
  const navigate = useNavigate();
  const { educationLevel, setLeafNodes } = useAppContext();

  const [treeData, setTreeData] = useState<TreeNode | null>(null);
  const [navigationStack, setNavigationStack] = useState<NavigationState[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<TreeNode | null>(null);

  // Redirect if no education level selected
  if (!educationLevel) {
    navigate("/land");
    return null;
  }

  // Load tree data on mount
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      if (!educationLevel) return;

      const data = await loadTreeData(educationLevel);

      if (data) {
        setTreeData(data);
        setNavigationStack([
          {
            currentNode: data,
            pathHistory: [data.title],
            nodeHistory: [data],
          },
        ]);
      }
      setLoading(false);
    }

    loadData();
  }, [educationLevel]);

  if (loading || !treeData) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  const currentState = navigationStack[navigationStack.length - 1];
  const currentNode = currentState.currentNode;

  const progress =
    (navigationStack.length / (navigationStack.length + 2)) * 100;

  // ✅ OPTION CLICK — ONLY SELECT
  const handleOptionSelect = (option: TreeNode) => {
    setSelectedOption(option);
  };

  const handlePrevious = () => {
    if (navigationStack.length > 1) {
      setNavigationStack(navigationStack.slice(0, -1));
      setSelectedOption(null);
    } else {
      navigate("/land");
    }
  };

  const handleViewAllOptions = () => {
    const allLeaves = getAllLeafNodes(treeData);
    const pathNodes = allLeaves.map((node, index) => ({
      id: `leaf-${index}`,
      title: node.title,
      outcome: node.outcome,
      pathHistory: node.pathHistory,
    }));
    setLeafNodes(pathNodes);
    navigate("/recommend");
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#4A9B8E]" />
            <span className="font-semibold text-gray-900">MyCareerTree</span>
          </div>
          <button className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
            <span>MyTree</span>
          </button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500 uppercase tracking-wide">
              Level {navigationStack.length}
            </span>
            <span className="text-xs text-gray-500">
              {currentState.pathHistory.join(" → ")}
            </span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#4A9B8E] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question Content */}
      <main className="max-w-2xl mx-auto px-6 py-16">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="mb-8">
            <span className="inline-block px-3 py-1 bg-[#E8F5F3] text-[#4A9B8E] text-xs uppercase tracking-wide rounded-full mb-4">
              Choose Your Path
            </span>
            <h2 className="text-2xl text-gray-900">{currentNode.title}</h2>
            {currentNode.outcome && (
              <p className="text-sm text-gray-500 mt-2">
                {currentNode.outcome}
              </p>
            )}
          </div>

          {/* OPTIONS — LEAF NODES NEVER SHOWN */}
          <div className="space-y-3 mb-8">
            {currentNode.options?.map((option, index) => (
              <button
                key={index}
                onClick={() => handleOptionSelect(option)}
                className={`w-full text-left px-6 py-4 rounded-xl border-2 transition-all duration-200
                    ${
                      selectedOption?.title === option.title
                        ? "border-[#4A9B8E] bg-[#E8F5F3]"
                        : "border-gray-200 hover:border-[#4A9B8E] hover:bg-[#F4FFFC]"
                    }`}
              >
                <span className="text-gray-900">{option.title}</span>
              </button>
            ))}
          </div>

          {/* ACTIONS */}
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrevious}
              className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              disabled={!selectedOption}
              onClick={() => {
                if (!selectedOption) return;

                // ✅ STOP BEFORE LEAF LEVEL
                if (
                  selectedOption.options &&
                  selectedOption.options.every(
                    (child) => !child.options || child.options.length === 0
                  )
                ) {
                  const leafNodes = selectedOption.options.map((node) => ({
                    id: node.title,
                    title: node.title,
                    outcome: node.outcome,
                    pathHistory: [
                      ...currentState.pathHistory,
                      selectedOption.title,
                    ],
                  }));

                  setLeafNodes(leafNodes);
                  navigate("/recommend");
                  return;
                }

                const nextState: NavigationState = {
                  currentNode: selectedOption,
                  pathHistory: [
                    ...currentState.pathHistory,
                    selectedOption.title,
                  ],
                  nodeHistory: [...currentState.nodeHistory, selectedOption],
                };

                setNavigationStack([...navigationStack, nextState]);
                setSelectedOption(null);
              }}
              className="bg-[#4A9B8E] text-white px-6 py-2 rounded-full disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-gray-400">
        - developers -
      </footer>
    </div>
  );
}
