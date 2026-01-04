import {
  GraduationCap,
  BookOpen,
  Briefcase,
  Award,
  TrendingUp,
  School,
  Building,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext, EducationLevel } from "../context/AppContext";
import afterTenth from "../json-data/afterTenth.json";
import afterIntermediate from "../json-data/afterIntermediate.json";
import afterDiploma from "../json-data/afterDiploma.json";
import afterDegree from "../json-data/afterDegree.json";
import afterBtech from "../json-data/afterBtech.json";
import afterMBA from "../json-data/afterMBA.json";
import "./LandingPage.css";
import leafIcon from "./icons/leaf-icon.svg";
import Title from "./icons/find-your-true-career-path.svg";

export function LandingPage() {
  const navigate = useNavigate();
  const { setEducationLevel } = useAppContext();
  const [selectedLevel, setSelectedLevel] = useState<EducationLevel | null>(
    null
  );

  const educationOptions = [
    { id: "afterTenth", title: afterTenth.title, icon: School },
    { id: "afterIntermediate", title: afterIntermediate.title, icon: BookOpen },
    { id: "afterDiploma", title: afterDiploma.title, icon: Award },
    { id: "afterBtech", title: afterBtech.title, icon: Briefcase },
    { id: "afterDegree", title: afterDegree.title, icon: GraduationCap },
    { id: "afterMBA", title: afterMBA.title, icon: Building },
  ];

  const handleOptionClick = (level: EducationLevel) => {
    setSelectedLevel(level);
  };

  const handleStartJourney = () => {
    if (selectedLevel) {
      setEducationLevel(selectedLevel);
      navigate("/questions");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={leafIcon} className="icon" />
            <span className="font-semibold text-gray-900 header-left-text">MyCareerTree</span>
          </div>
          <button className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
            <span>MyTree</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl mb-4">
            <img src={Title} className="title" />
            {/* <span className="text-gray-900">Find Your True</span>
            <br />
            <span className="text-[#4A9B8E]">Career Path</span> */}
          </h1>
          <p className="text-gray-500 text-sm">
            - free your mind and visualize your future -
          </p>
        </div>

        <div className="mb-12">
          <h2 className="text-center text-gray-900 mb-2">
            What have you <span className="font-semibold">COMPLETED</span> now?
          </h2>
          <p className="text-center text-sm text-gray-500 mb-8">
            Select your current education status to begin
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto mb-12">
            {educationOptions.map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  onClick={() => handleOptionClick(option.id as EducationLevel)}
                  className={`landing-page-box bg-white border-2 rounded-2xl p-6 hover:border-[#4A9B8E] hover:shadow-lg transition-all duration-200 text-left group ${
                    selectedLevel === option.id
                      ? "border-[#4A9B8E] shadow-lg"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex items-start gap-4 landing-page-box-icon">
                    <div
                      className={`p-3 rounded-xl transition-colors ${
                        selectedLevel === option.id
                          ? "bg-[#4A9B8E]"
                          : "bg-[#E8F5F3] group-hover:bg-[#4A9B8E]"
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 ${
                          selectedLevel === option.id
                            ? "text-white"
                            : "text-[#4A9B8E] group-hover:text-white"
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {option.title}
                      </h3>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="text-center">
            <button
              className="bg-[#4A9B8E] text-white px-8 py-3 rounded-full hover:bg-[#3d8275] transition-colors inline-flex items-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleStartJourney}
              disabled={!selectedLevel}
            >
              <span>Start My Journey</span>
              <span>→</span>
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
