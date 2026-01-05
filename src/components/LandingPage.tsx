import {
  GraduationCap,
  BookOpen,
  Briefcase,
  Award,
  TrendingUp,
  School,
  Building,
  Leaf,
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
import Title from "./icons/find-your-true-career-path.svg";
import Mortarboard from "./icons/mortarboard.svg";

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

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl mb-4">
            <img src={Title} className="title" />
            {/* <span className="text-gray-900">Find Your True</span>
            <br />
            <span className="text-[#4A9B8E]">Career Path</span> */}
          </h1>
          <p className="text-gray-500 text-sm font-Inter">
            - free your mind and visualize your future -
          </p>
        </div>

        <div className="mb-12">
          <h2 className="text-center text-gray-900 mb-2 font-Outfit">
            What have you <span className="font-semibold">COMPLETED</span> now?
          </h2>
          <p className="text-center text-sm text-gray-500 mb-8 font-Inter">
            Select your current education status to begin
          </p>

          <div className="boxes-grid max-w-2xl mx-auto mb-12">
            {educationOptions.map((option) => {
              return (
                <button
                  key={option.id}
                  onClick={() => handleOptionClick(option.id as EducationLevel)}
                  className={`box-container bg-white border-2 rounded-2xl hover:border-[#4A9B8E] hover:shadow-lg transition-all duration-200 text-left group ${
                    selectedLevel === option.id
                      ? "border-[#4A9B8E] shadow-lg"
                      : "border-gray-200"
                  }`}
                >
                  <div className="box">
                    <img src={Mortarboard} className="mortarboard-icon" />
                    <div className="box-title-box">
                      <h3 className="box-title">{option.title}</h3>
                    </div>
                    <p className="text-xs text-gray-400 box-bottom-box">
                      Just starting your journey
                    </p>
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
      <footer className="text-center py-6 text-xs text-gray-400 footer">
        - developers -
      </footer>
    </div>
  );
}
