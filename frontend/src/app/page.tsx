"use client";

import React, { useState, useEffect } from "react";
import { 
  Briefcase, GraduationCap, Award, CheckCircle2, ChevronRight, AlertTriangle, 
  Cpu, FileText, Download, Star, Rocket, RefreshCw, Layers, Compass, Zap, Flame, User, Globe
} from "lucide-react";
import confetti from "canvas-confetti";

interface ExtractedData {
  name: string;
  headline: string;
  current_company: string;
  current_role: string;
  location: string;
  about: string;
  experience: Array<{ role: string; company: string; duration: string; description?: string }>;
  education: Array<{ school: string; degree: string; duration: string }>;
  projects: Array<{ name: string; description: string }>;
  certifications: Array<{ name: string; authority: string }>;
  skills: string[];
  languages: string[];
  volunteer_work: Array<{ role: string; organization: string }>;
  achievements: string[];
  publications: string[];
  licenses: string[];
  recommendations: string[];
}

interface AIAnalysis {
  executiveSummary: string;
  careerLevel: string;
  estimatedYearsOfExperience: string;
  careerTimeline: string[];
  industriesWorkedIn: string[];
  technicalSkills: string[];
  softSkills: string[];
  leadershipExperience: string;
  topAchievements: string[];
  careerGrowth: string;
  strengths: string[];
  areasForImprovement: string[];
  missingInformation: string[];
  bestJobRoles: string[];
  recruiterRating: number;
  founderPotential: number;
  startupSuitability: string;
  elevatorPitch: string;
}

export default function Home() {
  const [linkedinUrl, setLinkedinUrl] = useState<string>("Loading config...");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{ raw: ExtractedData; analysis: AIAnalysis } | null>(null);

  // Fetch initial config URL on load
  useEffect(() => {
    fetch("http://localhost:8000/api/config")
      .then((res) => res.json())
      .then((data) => {
        if (data.url) {
          setLinkedinUrl(data.url);
        }
      })
      .catch((err) => {
        console.error("Failed to load config", err);
        setLinkedinUrl("https://linkedin.com/in/williamhgates");
      });
  }, []);

  const triggerGeneration = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:8000/api/generate", {
        method: "POST",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Unable to analyze this LinkedIn profile.");
      }
      const result = await res.json();
      setData(result);
      
      // Fun explosion confetti on success!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      setError(err.message || "Unable to analyze this LinkedIn profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadRaw = () => {
    window.open("http://localhost:8000/api/raw-json", "_blank");
  };

  const handleExportPDF = () => {
    // Print window triggers standard browser PDF export beautifully formatted
    window.print();
  };

  const formatList = (items: string[] | undefined) => {
    if (!items || items.length === 0 || (items.length === 1 && items[0] === "Not Mentioned")) {
      return <p className="text-zinc-500 italic text-sm">Not Mentioned</p>;
    }
    return (
      <ul className="space-y-1.5">
        {items.map((item, idx) => (
          <li key={idx} className="text-zinc-300 text-sm flex items-start gap-2">
            <span className="text-indigo-400 mt-1">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <main className="max-w-7xl mx-auto px-4 py-8 md:py-12 relative z-10 print:p-0 print:max-w-full">
      {/* Top Banner & Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-8 border-b border-zinc-800/80 print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Prototype Mode
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              DeepSeek-V4
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
            Profile Intelligence
          </h1>
          <p className="text-zinc-400 mt-1.5 text-sm">
            Leveraging AI NIM to generate elite-recruiter summaries & startup viability ratings.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="glass-panel px-4 py-2.5 rounded-xl border border-zinc-800 flex items-center gap-3 max-w-sm">
            <Globe className="text-zinc-400 shrink-0 w-4 h-4" />
            <div className="overflow-hidden">
              <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Target Profile</p>
              <p className="text-xs text-zinc-300 font-mono truncate">{linkedinUrl}</p>
            </div>
          </div>
          <button
            onClick={triggerGeneration}
            disabled={loading}
            className={`px-5 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all duration-300 ${
              loading 
                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700" 
                : "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/35 border border-indigo-500/30 active:scale-95"
            }`}
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Rocket className="w-4 h-4" />
                <span>Generate Summary</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Error state */}
      {error && (
        <div className="mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200 flex items-start gap-3 animate-fade-in print:hidden">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-sm">Extraction Failed</h4>
            <p className="text-xs text-red-300 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-24 glass-panel rounded-2xl border border-zinc-800/80 mb-12">
          <div className="relative mb-6">
            <div className="w-16 h-16 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Cpu className="w-6 h-6 text-indigo-400" />
            </div>
          </div>
          <h3 className="text-lg font-bold text-zinc-200">Processing Intelligence Pipeline</h3>
          <p className="text-zinc-500 text-xs mt-1.5 max-w-sm text-center">
            Parsing LinkedIn public schema, cleaning missing values, structuring JSON, and feeding to DeepSeek V4...
          </p>
        </div>
      )}

      {/* Loaded Content */}
      {data && !loading && (
        <div className="space-y-8">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 glass-panel px-6 py-4 rounded-2xl border border-zinc-800/60 print:hidden">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                <FileText className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-200 text-sm">Analysis Ready</h3>
                <p className="text-zinc-400 text-xs">Profile of {data.raw.name || "Target User"}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={handleDownloadRaw}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 transition-colors flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Raw Extracted JSON</span>
              </button>
              <button 
                onClick={handleExportPDF}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors flex items-center gap-2 shadow-lg shadow-indigo-600/10"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Export Report PDF</span>
              </button>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-panel p-5 rounded-2xl border border-zinc-800/60 flex flex-col justify-between">
              <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Recruiter Rating</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-indigo-400">{data.analysis.recruiterRating || "N/A"}</span>
                <span className="text-zinc-500 text-sm">/ 10</span>
              </div>
            </div>
            
            <div className="glass-panel p-5 rounded-2xl border border-zinc-800/60 flex flex-col justify-between">
              <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Founder Potential</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-amber-400">{data.analysis.founderPotential || "N/A"}</span>
                <span className="text-zinc-500 text-sm">/ 10</span>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-zinc-800/60 flex flex-col justify-between">
              <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Experience Level</span>
              <span className="text-lg font-bold text-zinc-200 mt-2 truncate">{data.analysis.careerLevel || "Not Mentioned"}</span>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-zinc-800/60 flex flex-col justify-between">
              <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Est. Experience</span>
              <span className="text-lg font-bold text-zinc-200 mt-2">{data.analysis.estimatedYearsOfExperience || "Not Mentioned"}</span>
            </div>
          </div>

          {/* 12-Card AI summary Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Card 1: Executive Summary */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 col-span-1 md:col-span-2 lg:col-span-3 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                <User className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-zinc-200">Executive Summary</h3>
              </div>
              <p className="text-zinc-300 text-sm leading-relaxed">
                {data.analysis.executiveSummary || "Not Mentioned"}
              </p>
            </div>

            {/* Card 2: Recruiter Rating Details */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 flex flex-col gap-3">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800/60">
                <div className="flex items-center gap-2.5">
                  <Star className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold text-zinc-200">Recruiter Evaluation</h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {data.analysis.recruiterRating}/10
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-zinc-400 text-xs uppercase tracking-wider font-bold">Strengths</p>
                {formatList(data.analysis.strengths)}
              </div>
            </div>

            {/* Card 3: Founder Score Details */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 flex flex-col gap-3">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800/60">
                <div className="flex items-center gap-2.5">
                  <Rocket className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-zinc-200">Founder Assessment</h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {data.analysis.founderPotential}/10
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-zinc-400 text-xs uppercase tracking-wider font-bold">Startup Suitability</p>
                <p className="text-zinc-300 text-sm leading-relaxed">
                  {data.analysis.startupSuitability || "Not Mentioned"}
                </p>
              </div>
            </div>

            {/* Card 4: Career Timeline */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                <Layers className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-zinc-200">Career Timeline</h3>
              </div>
              {formatList(data.analysis.careerTimeline)}
            </div>

            {/* Card 5: Technical Skills */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                <Cpu className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-zinc-200">Technical Skills</h3>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {data.analysis.technicalSkills && data.analysis.technicalSkills.length > 0 && data.analysis.technicalSkills[0] !== "Not Mentioned" ? (
                  data.analysis.technicalSkills.map((skill, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-md text-xs bg-zinc-900 border border-zinc-800 text-zinc-300 font-medium">
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-zinc-500 italic text-xs">Not Mentioned</span>
                )}
              </div>
            </div>

            {/* Card 6: Soft Skills */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                <Globe className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-zinc-200">Soft Skills</h3>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {data.analysis.softSkills && data.analysis.softSkills.length > 0 && data.analysis.softSkills[0] !== "Not Mentioned" ? (
                  data.analysis.softSkills.map((skill, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-md text-xs bg-zinc-900/60 border border-zinc-850 text-zinc-300 font-medium">
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-zinc-500 italic text-xs">Not Mentioned</span>
                )}
              </div>
            </div>

            {/* Card 7: Achievements */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                <Award className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-zinc-200">Key Achievements</h3>
              </div>
              {formatList(data.analysis.topAchievements)}
            </div>

            {/* Card 8: Leadership */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                <Flame className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-zinc-200">Leadership Experience</h3>
              </div>
              <p className="text-zinc-300 text-sm leading-relaxed">
                {data.analysis.leadershipExperience || "Not Mentioned"}
              </p>
            </div>

            {/* Card 9: Career Growth */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                <Compass className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-zinc-200">Career Growth</h3>
              </div>
              <p className="text-zinc-300 text-sm leading-relaxed">
                {data.analysis.careerGrowth || "Not Mentioned"}
              </p>
            </div>

            {/* Card 10: Recommended Roles */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-zinc-200">Recommended Roles</h3>
              </div>
              {formatList(data.analysis.bestJobRoles)}
            </div>

            {/* Card 11: Areas to Improve */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-zinc-200">Areas for Improvement</h3>
              </div>
              {formatList(data.analysis.areasForImprovement)}
            </div>

            {/* Card 12: Elevator Pitch */}
            <div className="glass-panel p-6 rounded-2xl border border-zinc-800/60 flex flex-col gap-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                <Zap className="w-5 h-5 text-violet-400" />
                <h3 className="font-bold text-zinc-200">Elevator Pitch</h3>
              </div>
              <p className="text-zinc-300 text-sm italic leading-relaxed">
                "{data.analysis.elevatorPitch || "Not Mentioned"}"
              </p>
            </div>

          </div>
        </div>
      )}

      {/* Initial Empty state */}
      {!data && !loading && (
        <div className="flex flex-col items-center justify-center py-20 glass-panel rounded-3xl border border-zinc-800/60">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6">
            <Cpu className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-xl font-bold text-zinc-200">Run Profile Intelligence</h3>
          <p className="text-zinc-400 text-sm mt-2 max-w-sm text-center">
            Click the "Generate Summary" button in the upper right to run analysis on the configured LinkedIn profile.
          </p>
        </div>
      )}
    </main>
  );
}
