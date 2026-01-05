import { useState, useEffect } from "react";
import { ArrowLeft, ArrowRight, Leaf, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { TreeNode, loadTreeData, getAllLeafNodes } from "../utils/treeUtils";
import "./QuestionFlow.css";
import "./LandingPage.css";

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
    <div className="min-h-screen bg-[#F8F9FA] main-container">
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

      {/* Progress Bar */}

      <main className="question-box px-6 py-12">
        <div className="py-6 px-2">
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
              className="h-full transition-all duration-300 progress-bar"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Content */}
        <div className="question-container">
          <div className="mb-6">
            <span className="font-Inter mb-2 tag inline-block bg-[#E8F5F3] text-[#4A9B8E] text-xs uppercase tracking-wide rounded-full px-3 py-1">
              Choose Your Path
            </span>
            <h2 className="text-2xl text-gray-900 font-Outfit question-title">
              {currentNode.title}
            </h2>
            {currentNode.outcome && (
              <p className="text-sm text-gray-500 mt-2">
                {currentNode.outcome}
              </p>
            )}
          </div>

          {/* OPTIONS — LEAF NODES NEVER SHOWN */}
          <div className="space-y-3 font-Inter">
            {currentNode.options?.map((option, index) => (
              <button
                key={index}
                onClick={() => handleOptionSelect(option)}
                className="question-option"
              >
                <span className="text-gray-900 question-option-text">
                  {option.title}
                </span>
              </button>
            ))}
          </div>

          {/* ACTIONS */}
        </div>
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevious}
            className="text-gray-600 hover:text-gray-900 flex items-center gap-2 mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-Outfit">Previous</span>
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
            className="next-button bg-[#4A9B8E] text-white px-5 py-2 rounded-full disabled:opacity-40 font-Outfit"
          >
            Next Question
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-gray-400 footer">
        - developers -
      </footer>
    </div>
  );
}
