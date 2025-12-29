import {
  TrendingUp,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle,
  Download,
  RotateCcw,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppContext, EducationLevel } from "../context/AppContext";

export function FinalJourney() {
  const navigate = useNavigate();
  const { selectedPath, educationLevel, resetApp } = useAppContext();

  // Redirect if missing data
  if (!selectedPath || !educationLevel) {
    navigate("/land");
    return null;
  }

  const getEducationLevelText = (level: EducationLevel): string => {
    const map = {
      tenth: "Completed 10th Standard",
      intermediate: "Completed 12th Standard",
      diploma: "Completed Diploma/Polytechnic",
      btech: "Completed B.Tech/Engineering",
      degree: "Completed Degree",
      mba: "Completed MBA",
    };
    return map[level as keyof typeof map];
  };

  const journeySteps = [
    {
      id: "start",
      title: "Your Starting Point",
      description: getEducationLevelText(educationLevel),
      icon: BookOpen,
      color: "blue",
    },
    ...selectedPath.roadmap.map((node, index) => ({
      id: node.id,
      title: node.title,
      description: node.description,
      icon: index === 0 ? Award : index === 1 ? Briefcase : TrendingUp,
      color: "teal",
    })),
    {
      id: "success",
      title: "Career Success",
      description: `You've achieved your goal of becoming a ${selectedPath.title}. Continue learning and growing!`,
      icon: CheckCircle,
      color: "green",
    },
  ];

  const handleDownloadPDF = () => {
    window.print();
  };

  const handleStartOver = () => {
    resetApp();
    navigate("/land");
  };

  const handleBack = () => {
    navigate("/path");
  };

  return (
    <>
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 20mm;
          }
          
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          
          .no-print {
            display: none !important;
          }
          
          .print-header {
            display: block !important;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #4A9B8E;
          }
          
          .print-title {
            font-size: 28px;
            color: #1a1a1a;
            margin-bottom: 10px;
          }
          
          .print-subtitle {
            font-size: 14px;
            color: #666;
          }
          
          .journey-container {
            page-break-inside: avoid;
          }
          
          .step-container {
            page-break-inside: avoid;
            margin-bottom: 25px;
          }
          
          .skills-section {
            page-break-before: auto;
            margin-top: 30px;
          }
          
          .gradient-card {
            background: #f8f9fa !important;
            color: #1a1a1a !important;
            border: 1px solid #e0e0e0 !important;
          }
          
          .gradient-card h2 {
            color: #1a1a1a !important;
          }
          
          .gradient-card p {
            color: #666 !important;
          }
          
          .stat-card {
            background: white !important;
            border: 1px solid #e0e0e0 !important;
          }
          
          .stat-card-text {
            color: #1a1a1a !important;
          }
        }
        
        .print-header {
          display: none;
        }
      `}</style>

      <div className="min-h-screen bg-[#F8F9FA]">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 no-print">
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

        {/* Back Button */}
        <div className="max-w-4xl mx-auto px-6 pt-8 pb-4 no-print">
          <button
            onClick={handleBack}
            className="text-gray-700 hover:text-gray-900 flex items-center gap-2 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Path Details</span>
          </button>
        </div>

        {/* Print Header (only visible in PDF) */}
        <div className="print-header max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-8 h-8 text-[#4A9B8E]" />
            <h1 className="print-title">MyCareerTree - Career Journey Plan</h1>
          </div>
          <p className="print-subtitle">
            Generated on{" "}
            {new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-6 pb-16">
          {/* Success Header */}
          <div className="text-center mb-12 no-print">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#4A9B8E] rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl text-gray-900 mb-3">
              Your Complete Career Journey
            </h1>
            <p className="text-gray-600">
              Here's your roadmap from {getEducationLevelText(educationLevel)}{" "}
              to {selectedPath.title}
            </p>
          </div>

          {/* Action Buttons - Moved to Top for Better UX */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 no-print">
            <button
              onClick={handleDownloadPDF}
              className="px-8 py-3 bg-[#4A9B8E] text-white rounded-full hover:bg-[#3d8275] transition-colors flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download as PDF</span>
            </button>
            <button
              onClick={handleStartOver}
              className="px-8 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-full hover:border-gray-400 transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Start Over</span>
            </button>
          </div>

          {/* Career Overview for Print */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8">
            <h2 className="text-2xl text-gray-900 mb-4">
              Career Path Overview
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm text-gray-500 uppercase tracking-wide mb-2">
                  Career Goal
                </h3>
                <p className="text-lg text-gray-900 font-semibold">
                  {selectedPath.title}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {selectedPath.description}
                </p>
              </div>
              <div>
                <h3 className="text-sm text-gray-500 uppercase tracking-wide mb-2">
                  Starting Point
                </h3>
                <p className="text-lg text-gray-900 font-semibold">
                  {getEducationLevelText(educationLevel)}
                </p>
              </div>
              <div>
                <h3 className="text-sm text-gray-500 uppercase tracking-wide mb-2">
                  Prerequisites
                </h3>
                <p className="text-sm text-gray-700">
                  {selectedPath.prerequisites}
                </p>
              </div>
              <div>
                <h3 className="text-sm text-gray-500 uppercase tracking-wide mb-2">
                  Growth Potential
                </h3>
                <p className="text-sm text-gray-700">
                  {selectedPath.growthPotential}
                </p>
              </div>
            </div>
          </div>

          {/* Journey Timeline */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 journey-container">
            <h2 className="text-2xl text-gray-900 mb-6">Your Career Roadmap</h2>
            <div className="space-y-6">
              {journeySteps.map((step, index) => {
                const Icon = step.icon;
                const isLast = index === journeySteps.length - 1;

                return (
                  <div key={step.id} className="step-container">
                    <div className="flex gap-6">
                      {/* Timeline Line */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            step.color === "blue"
                              ? "bg-blue-100"
                              : step.color === "green"
                              ? "bg-green-100"
                              : "bg-[#E8F5F3]"
                          }`}
                        >
                          <Icon
                            className={`w-6 h-6 ${
                              step.color === "blue"
                                ? "text-blue-600"
                                : step.color === "green"
                                ? "text-green-600"
                                : "text-[#4A9B8E]"
                            }`}
                          />
                        </div>
                        {!isLast && (
                          <div className="w-0.5 h-16 bg-gray-300 my-2"></div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-4">
                        <h3 className="text-xl text-gray-900 mb-2">
                          {step.title}
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {step.description}
                        </p>

                        {/* Additional Info for roadmap nodes */}
                        {step.id !== "start" && step.id !== "success" && (
                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                                  Key Skills
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {selectedPath.skills
                                    .slice(0, 3)
                                    .map((skill) => (
                                      <span
                                        key={skill}
                                        className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                                      >
                                        {skill}
                                      </span>
                                    ))}
                                </div>
                              </div>
                              <div>
                                <h4 className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                                  Duration
                                </h4>
                                <p className="text-sm text-gray-700">
                                  {index === 1
                                    ? "4 years"
                                    : index === 2
                                    ? "2-3 years"
                                    : "3-5 years"}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Skills & Quick Facts Section */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 skills-section">
            <h2 className="text-2xl text-gray-900 mb-6">
              Skills & Requirements
            </h2>
            <div className="space-y-6">
              {/* All Skills */}
              <div>
                <h3 className="text-sm text-gray-500 uppercase tracking-wide mb-3">
                  Skills You'll Need
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedPath.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-2 bg-gray-100 text-gray-700 text-sm rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Tools */}
              <div>
                <h3 className="text-sm text-gray-500 uppercase tracking-wide mb-3">
                  Tools & Technologies
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedPath.tools.map((tool) => (
                    <span
                      key={tool}
                      className="px-3 py-2 bg-gray-100 text-gray-700 text-sm rounded-full"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Summary Card */}
          <div className="bg-gradient-to-br from-[#1F4A45] to-[#4A9B8E] rounded-2xl p-8 text-white mb-8 gradient-card">
            <h2 className="text-2xl mb-4">Journey Summary</h2>
            <p className="text-gray-100 mb-6">
              This path shows you exactly what to do next. Remember, every
              expert was once a beginner. Take it one step at a time, stay
              curious, and keep learning. Your future as a {selectedPath.title}{" "}
              starts today!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/10 backdrop-blur rounded-xl p-4 stat-card">
                <div className="text-2xl mb-1 stat-card-text">
                  {selectedPath.roadmap.length}
                </div>
                <div className="text-sm text-gray-200">Major Milestones</div>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl p-4 stat-card">
                <div className="text-2xl mb-1 stat-card-text">
                  {selectedPath.skills.length}+
                </div>
                <div className="text-sm text-gray-200">Skills to Master</div>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl p-4 stat-card">
                <div className="text-2xl mb-1 stat-card-text">8-10</div>
                <div className="text-sm text-gray-200">Years to Expert</div>
              </div>
            </div>
          </div>

          {/* Footer Note for PDF */}
          <div className="text-center text-sm text-gray-500 mt-8">
            <p>This career journey plan was created using MyCareerTree</p>
            <p className="text-xs mt-2">
              For more information and personalized guidance, visit MyCareerTree
            </p>
          </div>
        </main>

        {/* Footer */}
        <footer className="text-center py-6 text-xs text-gray-400 no-print">
          - developers -
        </footer>
      </div>
    </>
  );
}
