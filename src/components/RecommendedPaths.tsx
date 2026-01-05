import {
  Star,
  TrendingUp,
  Leaf,
  BookOpen,
  TrendingUpIcon,
  ArrowLeft,
  Lightbulb,
} from "lucide-react";
import { TbCircleDotted } from "react-icons/tb";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import {
  getCategoryFromPath,
  createDescriptionFromPath,
} from "../utils/treeUtils";
import { CareerPath, RoadmapNode } from "../context/AppContext";
import "./RecommendedPaths.css";
import "./LandingPage.css";
import { FaCanadianMapleLeaf } from "react-icons/fa6";
import { PiPlant } from "react-icons/pi";
export function RecommendedPaths() {
  const navigate = useNavigate();
  const { leafNodes, educationLevel, setSelectedPath } = useAppContext();

  // Redirect if no paths available
  if (!leafNodes || leafNodes.length === 0) {
    navigate("/questions");
    return null;
  }

  const handleBack = () => {
    navigate("/questions");
  };

  // Convert PathNode to CareerPath
  const convertToCareerPath = (node: (typeof leafNodes)[0]): CareerPath => {
    // Include the final leaf node in the path
    const fullPath = [...node.pathHistory, node.title];

    const roadmap: RoadmapNode[] = fullPath.map((step, index) => {
      let id: string;
      let label: string;
      let type: "degree" | "domain" | "role";

      if (index === 0) {
        id = "degree";
        label = "DEGREE";
        type = "degree";
      } else if (index === fullPath.length - 1) {
        id = "role";
        label = "GOAL";
        type = "role";
      } else {
        id = `domain-${index - 1}`;
        label = "DOMAIN";
        type = "domain";
      }

      return {
        id,
        label,
        title: step,
        description:
          index === fullPath.length - 1 && node.outcome
            ? node.outcome
            : `Step ${index + 1} in your career path`,
        type,
      };
    });

    return {
      id: node.id,
      title: node.title,
      description: createDescriptionFromPath(node.pathHistory, node.outcome),
      educationLevel: educationLevel || "tenth",
      roadmap,
      prerequisites: "Complete previous education level",
      growthPotential: "High potential for growth",
      skills: ["Communication", "Problem Solving", "Adaptability"],
      tools: ["Various tools based on field"],
    };
  };

  const handleCardClick = (node: (typeof leafNodes)[0]) => {
    const careerPath = convertToCareerPath(node);
    setSelectedPath(careerPath);
    navigate("/path");
  };

  // Group leaf nodes by category (first major category in path)
  const groupedNodes = leafNodes.reduce((acc, node) => {
    const category = getCategoryFromPath(node.pathHistory);
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(node);
    return acc;
  }, {} as Record<string, typeof leafNodes>);

  const categories = Object.keys(groupedNodes);

  return (
    <div className="main-container min-h-screen bg-[#F8F9FA]">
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
      <div className="px-6 pt-8 pb-4">
        <div className="max-w-7xl mx-auto ml-5">
          <div className="flex justify-start">
            <button
              onClick={handleBack}
              className="text-gray-700 hover:text-gray-900 flex items-center gap-2 text-sm"
            >
              <ArrowLeft className="w-4 h-4 " />
              <span>Back to Questions</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="content-area max-w-7xl mx-auto px-6 pb-8">
        <div className="text-center mb-12">
          <FaCanadianMapleLeaf className="w-8 h-8 text-white happy-icon" />

          <h1 className="text-4xl mb-3 recommended-paths">
            Your <span className="font-semibold">Recommended</span> Paths
          </h1>
          <p className="text-gray-500 font-Inter">
            Explore {leafNodes.length} career paths available after{" "}
            {educationLevel}
          </p>
        </div>

        {/* Categories */}
        <div className="space-y-12">
          {categories.map((category) => (
            <div key={category}>
              <h2 className="font-Outfit text-2xl text-gray-900 mb-6 flex items-center gap-2">
                <TbCircleDotted className="w-5 h-5 text-[#4A9B8E] circle-icon" />
                {category}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupedNodes[category].map((node, index) => (
                  <div
                    key={node.id}
                    onClick={() => handleCardClick(node)}
                    className="bg-white border-2 border-gray-200 rounded-xl p-5 hover:border-[#4A9B8E] hover:shadow-lg transition-all duration-200 group cursor-pointer"
                  >
                    {/* Icon */}
                    <div className="w-10 h-10 bg-[#E8F5F3] rounded-lg flex items-center justify-center mb-4 group-hover:bg-[#4A9B8E] transition-colors">
                      <PiPlant className="w-5 h-5 text-[#4A9B8E] group-hover:text-white transition-colors" />
                    </div>

                    {/* Title */}
                    <h3 className="text-lg text-gray-900 mb-2 font-medium font-Outfit">
                      {node.title}
                    </h3>

                    {/* Path or Outcome */}
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2 font-Inter">
                      Path: {node.pathHistory.join(" → ")}
                    </p>

                    {/* Breadcrumb Path */}
                    <div className="pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <BookOpen className="w-3 h-3" />
                        <span className="truncate">
                          {node.pathHistory.slice(0, -1).join(" → ")}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="mt-12 bg-gradient-to-br from-[#1F4A45] to-[#4A9B8E] rounded-2xl p-8 text-white">
          <h2 className="text-2xl mb-4 font-Outfit">What's Next?</h2>
          <p className="text-gray-100 mb-6 font-Inter">
            You have {leafNodes.length} potential career paths to explore. Each
            path offers unique opportunities for growth and success. Take your
            time to research and choose the one that aligns best with your
            interests, strengths, and goals.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="text-2xl mb-1 font-Outfit">
                {categories.length}
              </div>
              <div className="text-sm text-gray-200 font-Inter">
                Career Categories
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-4 ">
              <div className="text-2xl mb-1 font-Outfit">
                {leafNodes.length}
              </div>
              <div className="text-sm text-gray-200 font-Inter">
                Total Options
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="text-2xl mb-1 font-Outfit">∞</div>
              <div className="text-sm text-gray-200 font-Inter">
                Possibilities
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bottom-0 footer text-center py-6 text-xs text-gray-400">
        - developers -
      </footer>
    </div>
  );
}
