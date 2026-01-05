import {
  TrendingUp,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle,
  Download,
  RotateCcw,
  Leaf,
  ArrowLeft,
  GraduationCap,
  Target,
  Rocket,
  Star,
  MapPin,
  Lightbulb,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import {
  useAppContext,
  EducationLevel,
  RoadmapNode,
} from "../context/AppContext";
import { useState, useEffect } from "react";
import "./FinalJourney.css";

export function FinalJourney() {
  const navigate = useNavigate();
  const { pathId } = useParams();
  const { selectedPath, educationLevel, resetApp, recommendedPaths } =
    useAppContext();

  // Redirect if missing data
  const currentPath =
    selectedPath ||
    (pathId ? recommendedPaths.find((p) => p.id === pathId) : null);
  if (!currentPath || !educationLevel) {
    navigate("/land");
    return null;
  }

  const [enhancedData, setEnhancedData] = useState<{
    careerCategory: string;
    detailedOverview: string;
    growthOpportunities: string;
    finalOutcome: string;
    stepDescriptions: { [key: string]: string };
    skills: string[];
    tools: string[];
  } | null>(null);
  const [csvData, setCsvData] = useState<any>(null);
  const [isLoadingEnhanced, setIsLoadingEnhanced] = useState(false);
  const [selectedModel, setSelectedModel] = useState<any>({
    id: "meta-llama-3-8b-instruct",
    name: "Meta: Llama 3 8B Instruct",
    provider: "LM Studio",
    type: "offline",
  });

  const getEducationLevelText = (level: EducationLevel): string => {
    const map = {
      tenth: "After 10th",
      intermediate: "After 12th",
      diploma: "After Diploma",
      btech: "After B.Tech",
      degree: "After Degree",
      mba: "After MBA",
    };
    return map[level as keyof typeof map];
  };

  const getCareerCategory = (): string => {
    const title = currentPath.title.toLowerCase();
    if (
      title.includes("engineer") ||
      title.includes("developer") ||
      title.includes("software")
    )
      return "Professional";
    if (
      title.includes("design") ||
      title.includes("animation") ||
      title.includes("creative")
    )
      return "Skill-Based";
    if (
      title.includes("research") ||
      title.includes("academic") ||
      title.includes("professor")
    )
      return "Academic";
    return "Professional";
  };

  const getPathType = (): string => {
    const roadmapDuration = currentPath.roadmap.length;
    if (roadmapDuration <= 2) return "Short-Term";
    if (roadmapDuration <= 4) return "Medium-Term";
    return "Long-Term";
  };

  // Fetch CSV data and enhanced content
  useEffect(() => {
    fetchCsvData();
  }, [currentPath]);

  useEffect(() => {
    if (csvData) {
      generateEnhancedContent();
    }
  }, [csvData]);

  const fetchCsvData = async () => {
    try {
      console.log("Fetching CSV data for career:", currentPath.title);
      const csvResponse = await fetch("http://localhost:5001/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ careerPath: currentPath }),
      });

      if (csvResponse.ok) {
        const data = await csvResponse.json();
        console.log("CSV data successfully fetched:", data);
        setCsvData(data);
      } else {
        console.error(
          "CSV API returned error:",
          csvResponse.status,
          csvResponse.statusText
        );
        setCsvData({});
      }
    } catch (error) {
      console.error("Failed to fetch CSV data:", error);
      console.log(
        "Make sure both Node.js backend (port 5001) and Python ML server (port 8000) are running"
      );
      // Set empty csv data to proceed with AI generation
      setCsvData({});
    }
  };

  const generateEnhancedContent = async () => {
    setIsLoadingEnhanced(true);
    try {
      console.log("Sending FinalJourney request with model:", selectedModel);
      const modelToSend =
        selectedModel.type === "online"
          ? `openrouter:${selectedModel.id}`
          : selectedModel.id;
      console.log("Model being sent to backend for FinalJourney:", modelToSend);

      const response = await fetch("http://localhost:5001/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `You are a career counselor creating an inspiring educational journey for a student aspiring to become a ${
            currentPath.title
          }.

Student's Current Level: ${getEducationLevelText(educationLevel)}
Dream Career: ${currentPath.title}
Career Description: ${currentPath.description}

Educational Journey:
${currentPath.roadmap
  .map((node, index) => `${index + 1}. ${node.title} - ${node.description}`)
  .join("\n")}

Career Context Data: ${JSON.stringify(csvData)}

Create an inspiring, future-focused educational journey. Write with passion and vision.

Return ONLY this JSON:
{
  "careerCategory": "${getCareerCategory()}",
  "detailedOverview": "2-3 inspiring lines about pursuing ${
    currentPath.title
  } through this educational path",
  "stepDescriptions": {
    ${currentPath.roadmap
      .map(
        (node, index) =>
          `"${node.id}": "${
            index === 0
              ? "Begin your journey"
              : index === currentPath.roadmap.length - 1
              ? "Final step"
              : "Continue building"
          } toward your ${currentPath.title} dream by mastering ${
            node.title
          }. This ${
            index === 0
              ? "foundational"
              : index === currentPath.roadmap.length - 1
              ? "culminating"
              : "essential"
          } stage opens doors to ${
            index === currentPath.roadmap.length - 1
              ? "exciting career opportunities"
              : "advanced learning"
          } and brings you closer to your goals."`
      )
      .join(",\n    ")}
  },
  "skills": ${JSON.stringify(currentPath.skills.slice(0, 8))},
  "tools": ${JSON.stringify(currentPath.tools?.slice(0, 6) || [])},
  "growthOpportunities": "This educational path in ${
    currentPath.title
  } opens doors to rewarding careers with growth potential and continuous learning opportunities",
  "finalOutcome": "You're now empowered to pursue your passion for ${
    currentPath.title
  } with confidence and expertise!"
}

Make it motivational and visionary. Focus on dreams, goals, and future success.`,
          careerPath: currentPath,
          educationLevel: educationLevel,
          csvData: csvData,
          maxTokens: 500,
          model: modelToSend,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Raw AI response:", data.response);

        try {
          // Try to extract JSON from the response
          const jsonMatch = data.response.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            console.log("Parsed AI response:", parsed);
            console.log("Skills from AI:", parsed.skills);
            console.log("Original currentPath.skills:", currentPath.skills);
            setEnhancedData(parsed);
          } else {
            throw new Error("No JSON found in response");
          }
        } catch (parseError) {
          console.error("Failed to parse AI response:", parseError);
          console.log("Response was:", data.response);

          // Try to generate better fallback content
          const fallbackStepDescriptions = currentPath.roadmap.reduce(
            (acc, node, index) => ({
              ...acc,
              [node.id]: `This ${node.type} step in ${node.title} builds essential knowledge and skills for your ${currentPath.title} career path.`,
            }),
            {}
          );

          const fallbackData = {
            careerCategory: getCareerCategory(),
            detailedOverview: `This educational path in ${currentPath.title} provides comprehensive learning and preparation for your future career.`,
            stepDescriptions: fallbackStepDescriptions,
            skills: currentPath.skills,
            tools: currentPath.tools || [],
            growthOpportunities: currentPath.growthPotential,
            finalOutcome: `You're now ready to pursue a successful career in ${currentPath.title} with strong educational foundation.`,
          };

          console.log("Using fallback data with skills:", fallbackData.skills);
          setEnhancedData(fallbackData);
        }
      } else {
        throw new Error("Failed to get AI response");
      }
    } catch (error) {
      console.error("Failed to generate enhanced content:", error);
      // Set fallback data
      setEnhancedData({
        careerCategory: getCareerCategory(),
        detailedOverview: currentPath.description,
        stepDescriptions: currentPath.roadmap.reduce(
          (acc, node) => ({
            ...acc,
            [node.id]: `This step helps you progress toward becoming a ${currentPath.title}.`,
          }),
          {}
        ),
        skills: currentPath.skills,
        tools: currentPath.tools || [],
        growthOpportunities: currentPath.growthPotential,
        finalOutcome: `You're now ready to build a successful career as a ${currentPath.title}.`,
      });
    }
    setIsLoadingEnhanced(false);
  };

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
        <div className="max-w-4xl mx-auto px-6 pt-8 pb-4 no-print">
          <button
            onClick={handleBack}
            className="text-gray-700 hover:text-gray-900 flex items-center gap-2 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Path Details</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8 no-print">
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

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-6 pb-16">
          {isLoadingEnhanced ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-gray-300 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">
                Generating your personalized career summary...
              </p>
            </div>
          ) : enhancedData ? (
            <>
              {/* Header Section */}
              <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 career-overview section-card">
                <div className="text-center mb-6">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2 font-Outfit">
                    {currentPath.title}
                  </h1>
                  <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-Inter">
                      {enhancedData.careerCategory}
                    </span>
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full">
                      {getPathType()}
                    </span>
                  </div>
                </div>

                {/* Career Overview */}
                <div className="mb-8">
                  <h2 className="text-xl font-semibold text-gray-900 mb-3 font-Outfit">
                    Career Overview
                  </h2>
                  <p className="text-gray-700 leading-relaxed font-Inter">
                    {enhancedData.detailedOverview}
                  </p>
                </div>

                {/* Starting Point */}
                <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 starting-point-section section-card">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6 ">
                    Starting Point
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-Inter">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                        Career Goal
                      </h3>
                      <p className="text-gray-900">{currentPath.title}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                        Eligibility / Prerequisites
                      </h3>
                      <p className="text-gray-900">
                        {currentPath.prerequisites}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Educational Journey */}
                <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 roadmap-section section-card">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6 font-Outfit">
                    Educational Journey
                  </h2>
                  <div className="space-y-4">
                    {currentPath.roadmap.map((node, index) => (
                      <div
                        key={node.id}
                        className="border border-gray-200 rounded-lg p-5 step-card"
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 w-10 h-10 bg-[#4A9B8E] rounded-full flex items-center justify-center text-white font-semibold">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                              {node.title}
                            </h3>
                            <p className="text-gray-600 text-sm mb-3">
                              {enhancedData?.stepDescriptions?.[node.id] ||
                                node.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dynamic CSV Data Display */}
                {csvData && Object.keys(csvData).length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 skills-section section-card">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6 font-Outfit">
                      Career Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {Object.entries(csvData).map(([category, values]) => {
                        // Skip if values is not an object or is empty
                        if (
                          typeof values !== "object" ||
                          values === null ||
                          Array.isArray(values)
                        )
                          return null;

                        return (
                          <div
                            key={category}
                            className="border-l-4 border-[#4A9B8E] pl-4"
                          >
                            <h3 className="text-lg font-semibold text-gray-900 mb-1 font-Outfit uppercase">
                              {category.replace(/_/g, " ")}
                            </h3>
                            <div className="space-y-2">
                              {Object.entries(values).map(([key, value]) => (
                                <div key={key} className="flex flex-col">
                                  <span className="text-sm font-medium text-gray-900 capitalize career-info-titles">
                                    {key.replace(/_/g, " ")}
                                  </span>
                                  <span className="text-gray-600 text-sm career-info-values">
                                    {Array.isArray(value)
                                      ? value.join(", ")
                                      : value}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Fallback Skills if no CSV data */}
                {(!csvData || Object.keys(csvData).length === 0) && (
                  <>
                    <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 skills-section section-card">
                      <h2 className="text-xl font-semibold text-gray-900 mb-4">
                        Key Skills Required
                      </h2>
                      <div className="flex flex-wrap gap-2">
                        {(enhancedData?.skills?.length > 0
                          ? enhancedData.skills
                          : currentPath.skills
                        ).map((skill) => (
                          <span
                            key={skill}
                            className="px-3 py-2 bg-gray-100 text-gray-700 text-sm rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                      {enhancedData?.skills?.length === 0 && (
                        <p className="text-sm text-gray-500 mt-2 font-Inter">
                          Loading skills from career data...
                        </p>
                      )}
                    </div>

                    {/* Tools & Technologies */}
                    {enhancedData?.tools && enhancedData.tools.length > 0 && (
                      <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 skills-section section-card">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                          Tools & Technologies
                        </h2>
                        <div className="flex flex-wrap gap-2">
                          {enhancedData.tools.map((tool) => (
                            <span
                              key={tool}
                              className="px-3 py-2 bg-gray-100 text-gray-700 text-sm rounded-full"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Growth & Opportunities */}
                <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-8 outcome-section section-card">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4 font-Outfit">
                    Growth & Opportunities
                  </h2>
                  <p className="text-gray-700 leading-relaxed font-Inter">
                    {enhancedData.growthOpportunities}
                  </p>
                </div>

                {/* Final Outcome */}
                <div className="bg-gradient-to-br from-[#1F4A45] to-[#4A9B8E] rounded-2xl p-8 text-white outcome-section">
                  <h2 className="text-2xl font-bold mb-4 font-Outfit">
                    Final Outcome
                  </h2>
                  <div className="mb-4">
                    <p className="text-lg font-medium mb-2">
                      Career Goal Selected: {currentPath.title}
                    </p>
                    <p className="text-gray-100 font-Inter">
                      {enhancedData.finalOutcome}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </main>
      </div>
    </>
  );
}
