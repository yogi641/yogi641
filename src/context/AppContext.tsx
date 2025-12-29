import { createContext, useContext, useState, ReactNode } from "react";
import { PathNode } from "../utils/treeUtils";
// ...existing code...

export type EducationLevel =
  | "tenth"
  | "intermediate"
  | "diploma"
  | "btech"
  | "degree"
  | "mba";

// ...existing code...

export interface QuestionAnswer {
  questionId: string;
  answer: string | string[];
}

export interface CareerPath {
  id: string;
  title: string;
  description: string;
  educationLevel: string;
  isTopMatch?: boolean;
  roadmap: RoadmapNode[];
  prerequisites: string;
  growthPotential: string;
  skills: string[];
  tools: string[];
}

export interface RoadmapNode {
  id: string;
  label: string;
  title: string;
  description: string;
  type: "degree" | "domain" | "role";
  isAIGenerated?: boolean;
  insertAfter?: string;
}

interface AppContextType {
  educationLevel: EducationLevel | null;
  setEducationLevel: (level: EducationLevel) => void;
  answers: QuestionAnswer[];
  setAnswers: (answers: QuestionAnswer[]) => void;
  recommendedPaths: CareerPath[];
  setRecommendedPaths: (paths: CareerPath[]) => void;
  selectedPath: CareerPath | null;
  setSelectedPath: (path: CareerPath | null) => void;
  leafNodes: PathNode[];
  setLeafNodes: (nodes: PathNode[]) => void;
  resetApp: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [educationLevel, setEducationLevel] = useState<EducationLevel | null>(
    null
  );
  const [answers, setAnswers] = useState<QuestionAnswer[]>([]);
  const [recommendedPaths, setRecommendedPaths] = useState<CareerPath[]>([]);
  const [selectedPath, setSelectedPath] = useState<CareerPath | null>(null);
  const [leafNodes, setLeafNodes] = useState<PathNode[]>([]);

  const resetApp = () => {
    setEducationLevel(null);
    setAnswers([]);
    setRecommendedPaths([]);
    setSelectedPath(null);
    setLeafNodes([]);
  };

  return (
    <AppContext.Provider
      value={{
        educationLevel,
        setEducationLevel,
        answers,
        setAnswers,
        recommendedPaths,
        setRecommendedPaths,
        selectedPath,
        setSelectedPath,
        leafNodes,
        setLeafNodes,
        resetApp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
